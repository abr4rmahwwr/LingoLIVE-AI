# LingoLive AI 🌍🎙️

LingoLive AI is a real-time conversational language learning application that provides an AI partner for voice practice. Powered by the **Gemini 2.5 Live API**, it offers low-latency, natural conversations to help you improve your speaking and listening skills in multiple languages.

## ✨ Features

- **Real-Time Voice Chat**: Low-latency audio interaction using Gemini's native multimodal capabilities.
- **Multiple Languages**: Practice Spanish, French, German, Japanese, Italian, and Bangla.
- **Contextual Scenarios**: Choose from various scenarios like "Casual Chat," "At a Restaurant," or "Job Interview."
- **Live Transcription**: See what the AI is saying in real-time to aid comprehension.
- **Modern UI**: A clean, responsive interface built with React and Tailwind CSS.

## 🚀 Tech Stack

- **Frontend**: React 19, TypeScript, Vite
- **Styling**: Tailwind CSS 4
- **Animations**: Motion (formerly Framer Motion)
- **Icons**: Lucide React
- **AI Engine**: Google Gemini 2.5 Live API (`@google/genai`)

## 🛠️ Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher)
- A Google Gemini API Key. You can get one from [Google AI Studio](https://aistudio.google.com/).

### Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/your-username/lingolive-ai.git
   cd lingolive-ai
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up environment variables**:
   Create a `.env` file in the root directory and add your Gemini API key:
   ```env
   GEMINI_API_KEY=your_actual_api_key_here
   ```

### Running the App

Start the development server:
```bash
npm run dev
```

The app will be available at `http://localhost:3000`.

## 📖 How it Works

The app uses the **Gemini Live API** to stream 16kHz mono PCM audio from your microphone. The AI processes the audio and streams back a response in real-time. 

- **Audio Processing**: Custom utilities in `src/lib/audio-utils.ts` handle the conversion between browser-standard Float32 audio and the 16-bit PCM format required by the API.
- **Session Management**: The `useLiveSession` hook manages the WebSocket connection, audio queue, and transcription state.

## 📄 License

This project is licensed under the Apache-2.0 License.

---
Built with ❤️ using Google AI Studio Build.
