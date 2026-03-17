import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Mic, 
  StopCircle, 
  Globe, 
  BookOpen, 
  MessageSquare, 
  Settings, 
  ChevronRight,
  Languages,
  Sparkles,
  AlertCircle
} from 'lucide-react';
import { useLiveSession } from './hooks/useLiveSession';

const LANGUAGES = [
  { id: 'Spanish', name: 'Spanish', flag: '🇪🇸', code: 'es' },
  { id: 'French', name: 'French', flag: '🇫🇷', code: 'fr' },
  { id: 'German', name: 'German', flag: '🇩🇪', code: 'de' },
  { id: 'Japanese', name: 'Japanese', flag: '🇯🇵', code: 'ja' },
  { id: 'Italian', name: 'Italian', flag: '🇮🇹', code: 'it' },
  { id: 'Bangla', name: 'Bangla', flag: '🇧🇩', code: 'bn' },
];

const SCENARIOS = [
  { id: 'casual', name: 'Casual Chat', icon: MessageSquare, description: 'General conversation about your day and hobbies.' },
  { id: 'restaurant', name: 'At a Restaurant', icon: BookOpen, description: 'Practice ordering food and asking for recommendations.' },
  { id: 'travel', name: 'Travel & Directions', icon: Globe, description: 'Asking for directions and booking a hotel.' },
  { id: 'job', name: 'Job Interview', icon: Settings, description: 'Practice professional vocabulary and common interview questions.' },
];

export default function App() {
  const [selectedLanguage, setSelectedLanguage] = useState(LANGUAGES[0]);
  const [selectedScenario, setSelectedScenario] = useState(SCENARIOS[0]);
  const { state, startSession, stopSession } = useLiveSession();

  const handleStart = () => {
    startSession(selectedLanguage.name, selectedScenario.name);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4 md:p-8">
      <div className="w-full max-w-4xl bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-200 flex flex-col md:flex-row h-[80vh] md:h-[600px]">
        
        {/* Sidebar - Settings */}
        <div className="w-full md:w-80 bg-slate-100 p-6 border-r border-slate-200 flex flex-col gap-8 overflow-y-auto">
          <div>
            <h2 className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-4 flex items-center gap-2">
              <Languages className="w-4 h-4" />
              Target Language
            </h2>
            <div className="grid grid-cols-1 gap-2">
              {LANGUAGES.map((lang) => (
                <button
                  key={lang.id}
                  onClick={() => setSelectedLanguage(lang)}
                  disabled={state.isConnected || state.isConnecting}
                  className={`flex items-center justify-between p-3 rounded-xl transition-all ${
                    selectedLanguage.id === lang.id 
                      ? 'bg-indigo-600 text-white shadow-md' 
                      : 'bg-white hover:bg-slate-200 text-slate-700'
                  } disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                  <span className="flex items-center gap-3">
                    <span className="text-xl">{lang.flag}</span>
                    <span className="font-medium">{lang.name}</span>
                  </span>
                  {selectedLanguage.id === lang.id && <ChevronRight className="w-4 h-4" />}
                </button>
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-4 flex items-center gap-2">
              <Sparkles className="w-4 h-4" />
              Practice Scenario
            </h2>
            <div className="grid grid-cols-1 gap-2">
              {SCENARIOS.map((scenario) => (
                <button
                  key={scenario.id}
                  onClick={() => setSelectedScenario(scenario)}
                  disabled={state.isConnected || state.isConnecting}
                  className={`flex items-center gap-3 p-3 rounded-xl transition-all text-left ${
                    selectedScenario.id === scenario.id 
                      ? 'bg-indigo-600 text-white shadow-md' 
                      : 'bg-white hover:bg-slate-200 text-slate-700'
                  } disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                  <scenario.icon className="w-5 h-5 shrink-0" />
                  <div>
                    <div className="font-medium text-sm">{scenario.name}</div>
                    <div className={`text-[10px] ${selectedScenario.id === scenario.id ? 'text-indigo-100' : 'text-slate-400'}`}>
                      {scenario.description}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Main Area - Conversation */}
        <div className="flex-1 flex flex-col relative bg-white">
          <div className="flex-1 p-8 flex flex-col items-center justify-center text-center">
            <AnimatePresence mode="wait">
              {!state.isConnected && !state.isConnecting ? (
                <motion.div
                  key="idle"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="max-w-md"
                >
                  <div className="w-20 h-20 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Mic className="w-10 h-10" />
                  </div>
                  <h1 className="text-3xl font-bold text-slate-900 mb-4">Ready to practice?</h1>
                  <p className="text-slate-600 mb-8">
                    Your AI partner is ready to help you improve your {selectedLanguage.name} in the {selectedScenario.name.toLowerCase()} scenario.
                  </p>
                  <button
                    onClick={handleStart}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-4 rounded-2xl font-bold text-lg shadow-lg shadow-indigo-200 transition-all flex items-center gap-3 mx-auto"
                  >
                    <Mic className="w-6 h-6" />
                    Start Conversation
                  </button>
                </motion.div>
              ) : state.isConnecting ? (
                <motion.div
                  key="connecting"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center"
                >
                  <div className="relative w-24 h-24 mb-8">
                    <div className="pulse-ring text-indigo-400"></div>
                    <div className="absolute inset-0 bg-indigo-600 rounded-full flex items-center justify-center text-white">
                      <Sparkles className="w-10 h-10 animate-pulse" />
                    </div>
                  </div>
                  <h2 className="text-xl font-bold text-slate-900">Connecting to AI Partner...</h2>
                  <p className="text-slate-500">Setting up your {selectedLanguage.name} session</p>
                </motion.div>
              ) : (
                <motion.div
                  key="active"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="w-full h-full flex flex-col"
                >
                  <div className="flex-1 flex flex-col items-center justify-center">
                    <div className="relative w-32 h-32 mb-8">
                      <div className="pulse-ring text-indigo-400"></div>
                      <div className="pulse-ring text-indigo-300" style={{ animationDelay: '0.4s' }}></div>
                      <div className="absolute inset-0 bg-indigo-600 rounded-full flex items-center justify-center text-white shadow-2xl shadow-indigo-200">
                        <Mic className="w-12 h-12" />
                      </div>
                    </div>
                    <h2 className="text-2xl font-bold text-slate-900 mb-2">Speaking with AI Partner</h2>
                    <p className="text-indigo-600 font-medium flex items-center gap-2">
                      <span className="w-2 h-2 bg-indigo-600 rounded-full animate-ping"></span>
                      Real-time {selectedLanguage.name} Practice
                    </p>
                  </div>

                  {/* Transcription Area */}
                  <div className="bg-slate-50 rounded-2xl p-4 text-left max-h-40 overflow-y-auto border border-slate-200">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">AI Transcription</p>
                    <p className="text-slate-700 leading-relaxed italic">
                      {state.transcription || "Listening..."}
                    </p>
                  </div>

                  <div className="mt-8 flex justify-center">
                    <button
                      onClick={stopSession}
                      className="bg-red-50 hover:bg-red-100 text-red-600 px-6 py-3 rounded-xl font-bold transition-all flex items-center gap-2 border border-red-200"
                    >
                      <StopCircle className="w-5 h-5" />
                      End Session
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Error Toast */}
          <AnimatePresence>
            {state.error && (
              <motion.div
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 50 }}
                className="absolute bottom-8 left-8 right-8 bg-red-600 text-white p-4 rounded-xl shadow-xl flex items-center gap-3"
              >
                <AlertCircle className="w-6 h-6 shrink-0" />
                <p className="font-medium">{state.error}</p>
                <button 
                  onClick={() => stopSession()}
                  className="ml-auto text-xs font-bold uppercase tracking-widest bg-white/20 px-3 py-1 rounded-lg"
                >
                  Dismiss
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <p className="mt-8 text-slate-400 text-sm flex items-center gap-2">
        Powered by Gemini 2.5 Live API • Practice anytime, anywhere
      </p>
    </div>
  );
}

