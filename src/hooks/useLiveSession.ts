import { useState, useCallback, useRef, useEffect } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality } from "@google/genai";
import { floatTo16BitPCM, arrayBufferToBase64, base64ToArrayBuffer } from '../lib/audio-utils';

export interface LiveSessionState {
  isConnected: boolean;
  isConnecting: boolean;
  error: string | null;
  transcription: string;
  userTranscription: string;
}

export function useLiveSession() {
  const [state, setState] = useState<LiveSessionState>({
    isConnected: false,
    isConnecting: false,
    error: null,
    transcription: '',
    userTranscription: '',
  });

  const sessionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const audioQueueRef = useRef<Float32Array[]>([]);
  const isPlayingRef = useRef(false);

  const stopSession = useCallback(() => {
    if (sessionRef.current) {
      sessionRef.current.close();
      sessionRef.current = null;
    }
    if (processorRef.current) {
      processorRef.current.disconnect();
      processorRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    setState(prev => ({ ...prev, isConnected: false, isConnecting: false }));
  }, []);

  const playNextInQueue = useCallback(async () => {
    if (audioQueueRef.current.length === 0 || isPlayingRef.current || !audioContextRef.current) {
      return;
    }

    isPlayingRef.current = true;
    const pcmData = audioQueueRef.current.shift()!;
    
    const buffer = audioContextRef.current.createBuffer(1, pcmData.length, 24000);
    buffer.getChannelData(0).set(pcmData);
    
    const source = audioContextRef.current.createBufferSource();
    source.buffer = buffer;
    source.connect(audioContextRef.current.destination);
    
    source.onended = () => {
      isPlayingRef.current = false;
      playNextInQueue();
    };
    
    source.start();
  }, []);

  const startSession = useCallback(async (language: string, scenario: string) => {
    setState(prev => ({ ...prev, isConnecting: true, error: null, transcription: '', userTranscription: '' }));

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      
      const sessionPromise = ai.live.connect({
        model: "gemini-2.5-flash-native-audio-preview-09-2025",
        callbacks: {
          onopen: () => {
            setState(prev => ({ ...prev, isConnected: true, isConnecting: false }));
            
            // Start microphone
            navigator.mediaDevices.getUserMedia({ audio: true })
              .then(stream => {
                streamRef.current = stream;
                audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
                const source = audioContextRef.current.createMediaStreamSource(stream);
                
                // ScriptProcessor is deprecated but easier for raw PCM manipulation in this context
                // For production, AudioWorklet is preferred.
                const processor = audioContextRef.current.createScriptProcessor(4096, 1, 1);
                processorRef.current = processor;
                
                processor.onaudioprocess = (e) => {
                  const inputData = e.inputBuffer.getChannelData(0);
                  const pcmBuffer = floatTo16BitPCM(inputData);
                  const base64Data = arrayBufferToBase64(pcmBuffer);
                  
                  sessionPromise.then(session => {
                    session.sendRealtimeInput({
                      media: { data: base64Data, mimeType: 'audio/pcm;rate=16000' }
                    });
                  });
                };
                
                source.connect(processor);
                processor.connect(audioContextRef.current.destination);
              })
              .catch(err => {
                console.error("Microphone error:", err);
                setState(prev => ({ ...prev, error: "Microphone access denied", isConnecting: false }));
                stopSession();
              });
          },
          onmessage: async (message: LiveServerMessage) => {
            // Handle audio output
            const base64Audio = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (base64Audio) {
              const arrayBuffer = base64ToArrayBuffer(base64Audio);
              const int16Array = new Int16Array(arrayBuffer);
              const float32Array = new Float32Array(int16Array.length);
              for (let i = 0; i < int16Array.length; i++) {
                float32Array[i] = int16Array[i] / 32768.0;
              }
              audioQueueRef.current.push(float32Array);
              playNextInQueue();
            }

            // Handle interruption
            if (message.serverContent?.interrupted) {
              audioQueueRef.current = [];
              isPlayingRef.current = false;
              // In a real app, we'd stop the current source node too
            }

            // Handle transcriptions
            const modelTranscription = message.serverContent?.modelTurn?.parts?.[0]?.text;
            if (modelTranscription) {
              setState(prev => ({ ...prev, transcription: prev.transcription + modelTranscription }));
            }

            // Note: inputAudioTranscription needs to be enabled in config
          },
          onerror: (err) => {
            console.error("Live API error:", err);
            setState(prev => ({ ...prev, error: "Connection error", isConnecting: false }));
            stopSession();
          },
          onclose: () => {
            stopSession();
          }
        },
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: "Zephyr" } },
          },
          systemInstruction: `You are a helpful language learning partner. 
          The user wants to practice ${language}. 
          The current scenario is: ${scenario}. 
          Speak naturally in ${language}, but keep your sentences relatively simple if the user seems to struggle. 
          Occasionally provide brief corrections or helpful tips in English if they make a mistake.
          Encourage the user to keep speaking.`,
        },
      });

      sessionRef.current = await sessionPromise;

    } catch (err) {
      console.error("Failed to connect:", err);
      setState(prev => ({ ...prev, error: "Failed to connect to AI", isConnecting: false }));
    }
  }, [stopSession, playNextInQueue]);

  return {
    state,
    startSession,
    stopSession
  };
}
