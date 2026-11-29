import React, { useState, useRef, useEffect } from 'react';
import { Mic, MicOff, Volume2, Sparkles, Send, Radio, AlertCircle, CheckCircle2, Play, Activity } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface LiveVoiceWidgetProps {
  isConnected: boolean;
  isConnecting: boolean;
  isListening: boolean;
  isSpeaking: boolean;
  volumeLevel: number;
  transcript: { sender: 'user' | 'assistant'; text: string; timestamp: string }[];
  lastAction: string | null;
  error: string | null;
  onToggleVoice: () => void;
  onToggleMute: () => void;
  onSendMessage: (text: string) => void;
}

const suggestedVoicePrompts = [
  'Add 1 Oat Flat White and 1 Croissant for Emma',
  'What is the dial-in recipe for Ethiopia Yirgacheffe?',
  'Check our Oatly oat milk and whole milk inventory levels',
  'What were our top 3 best-selling drinks this morning?',
  'Calculate profit margin on a 16oz Iced Matcha with oat milk',
  'Our espresso shot is running fast at 18 seconds, what should I adjust?',
];

export const LiveVoiceWidget: React.FC<LiveVoiceWidgetProps> = ({
  isConnected,
  isConnecting,
  isListening,
  isSpeaking,
  volumeLevel,
  transcript,
  lastAction,
  error,
  onToggleVoice,
  onToggleMute,
  onSendMessage,
}) => {
  const [inputText, setInputText] = useState('');
  const transcriptEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [transcript]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    onSendMessage(inputText);
    setInputText('');
  };

  const handlePromptClick = (prompt: string) => {
    onSendMessage(prompt);
  };

  // Generate visualizer bars
  const barCount = 18;
  const bars = Array.from({ length: barCount }).map((_, i) => {
    const baseHeight = isListening ? Math.max(8, (volumeLevel * (Math.sin(i + 1) + 1.2)) / 3) : isSpeaking ? Math.sin(Date.now() / 150 + i) * 20 + 25 : 6;
    return Math.min(60, Math.max(4, baseHeight));
  });

  return (
    <div className="bg-stone-900 border border-stone-800 rounded-2xl p-5 shadow-xl text-stone-100 flex flex-col h-full max-h-[800px]">
      {/* Header banner */}
      <div className="flex items-center justify-between border-b border-stone-800 pb-4 mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-600/20 border border-amber-500/40 flex items-center justify-center">
            <Radio className={`w-5 h-5 ${isConnected ? 'text-amber-400 animate-pulse' : 'text-stone-400'}`} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-amber-50">Live Voice Barista Copilot</h2>
              <span className="px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider rounded bg-amber-950 text-amber-300 border border-amber-800/60">
                gemini-3.1-flash-live-preview
              </span>
            </div>
            <p className="text-xs text-stone-400">
              Hands-free real-time voice for coffee baristas & shop management
            </p>
          </div>
        </div>

        {/* Live Status indicator */}
        <div className="flex items-center gap-2">
          {isConnected ? (
            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/80 border border-emerald-700/60 text-xs font-medium text-emerald-300">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span>{isSpeaking ? 'Barista Copilot Speaking' : isListening ? 'Listening to Mic' : 'Connected'}</span>
            </div>
          ) : isConnecting ? (
            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-amber-950/80 border border-amber-700/60 text-xs font-medium text-amber-300">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-spin" />
              <span>Initializing Live Session...</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-stone-800 border border-stone-700 text-xs text-stone-400">
              <span className="w-2 h-2 rounded-full bg-stone-500" />
              <span>Standby</span>
            </div>
          )}
        </div>
      </div>

      {/* Main Voice Visualizer Card */}
      <div className="relative bg-gradient-to-b from-stone-950 to-stone-900 border border-stone-800 rounded-xl p-6 mb-4 flex flex-col items-center justify-center text-center overflow-hidden">
        {/* Ambient glow background */}
        <div
          className={`absolute inset-0 transition-opacity duration-700 pointer-events-none ${
            isSpeaking
              ? 'bg-amber-600/10'
              : isListening && volumeLevel > 10
              ? 'bg-emerald-600/10'
              : 'opacity-0'
          }`}
        />

        {/* Dynamic Waveform Visualizer */}
        <div className="flex items-center justify-center gap-1.5 h-16 w-full max-w-sm mb-4">
          {bars.map((height, idx) => (
            <div
              key={idx}
              className={`w-2 rounded-full transition-all duration-100 ${
                isSpeaking
                  ? 'bg-gradient-to-t from-amber-600 to-amber-300'
                  : isListening
                  ? volumeLevel > 15
                    ? 'bg-gradient-to-t from-emerald-600 to-emerald-300'
                    : 'bg-stone-700'
                  : 'bg-stone-800'
              }`}
              style={{ height: `${height}px` }}
            />
          ))}
        </div>

        {/* Main Microphone Button */}
        <div className="flex items-center gap-4 z-10">
          <button
            id="main-voice-toggle-btn"
            onClick={onToggleVoice}
            disabled={isConnecting}
            className={`relative flex items-center justify-center w-16 h-16 rounded-full transition-all duration-300 shadow-lg ${
              isConnected
                ? 'bg-amber-500 hover:bg-amber-400 text-stone-950 ring-4 ring-amber-500/30'
                : 'bg-stone-800 hover:bg-amber-600 text-stone-200 hover:text-white border border-stone-700 hover:border-amber-400'
            }`}
          >
            {isConnecting ? (
              <span className="w-6 h-6 border-3 border-stone-400 border-t-amber-300 rounded-full animate-spin" />
            ) : isConnected ? (
              <Mic className="w-7 h-7" />
            ) : (
              <Mic className="w-7 h-7" />
            )}
          </button>

          {isConnected && (
            <button
              id="voice-mic-mute-btn"
              onClick={onToggleMute}
              className={`p-3 rounded-full border transition-all ${
                isListening
                  ? 'bg-stone-800 hover:bg-stone-700 text-emerald-400 border-stone-700'
                  : 'bg-red-950/80 text-red-300 border-red-800 hover:bg-red-900'
              }`}
              title={isListening ? 'Mute Microphone' : 'Unmute Microphone'}
            >
              {isListening ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
            </button>
          )}
        </div>

        <p className="text-xs text-stone-400 mt-3 z-10">
          {isConnected
            ? isListening
              ? '🎤 Speak naturally — say orders, ask for recipes, check beans, or request inventory numbers'
              : 'Microphone muted. Click un-mute to speak'
            : 'Click the button above to start continuous hands-free voice conversation'}
        </p>

        {error && (
          <div className="mt-3 flex items-center gap-1.5 text-xs text-red-400 bg-red-950/60 border border-red-900/80 px-3 py-1.5 rounded-lg">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {lastAction && (
          <div className="mt-3 flex items-center gap-1.5 text-xs text-emerald-400 bg-emerald-950/60 border border-emerald-800/80 px-3 py-1 rounded-lg animate-fade-in">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{lastAction}</span>
          </div>
        )}
      </div>

      {/* Suggested Spoken Prompts */}
      <div className="mb-3">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-400 mb-2 flex items-center gap-1.5">
          <Sparkles className="w-3 h-3 text-amber-400" />
          <span>Quick Voice Prompts for Baristas & Owners</span>
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
          {suggestedVoicePrompts.slice(0, 4).map((prompt, i) => (
            <button
              key={i}
              id={`quick-prompt-${i}`}
              onClick={() => handlePromptClick(prompt)}
              className="text-left text-xs bg-stone-800/80 hover:bg-stone-800 hover:border-amber-500/40 border border-stone-700/60 rounded-lg p-2 text-stone-300 hover:text-amber-200 transition-all flex items-center justify-between group"
            >
              <span className="truncate pr-2">{prompt}</span>
              <Play className="w-3 h-3 text-stone-500 group-hover:text-amber-400 flex-shrink-0" />
            </button>
          ))}
        </div>
      </div>

      {/* Live Conversation Transcript Feed */}
      <div className="flex-1 flex flex-col min-h-0 bg-stone-950/80 border border-stone-800/80 rounded-xl p-3.5 mb-3 overflow-hidden">
        <div className="flex items-center justify-between text-xs text-stone-400 border-b border-stone-800/60 pb-2 mb-2">
          <span className="font-semibold text-stone-300">Live Audio & Speech Transcript</span>
          <span className="text-[11px] text-stone-500">{transcript.length} turns recorded</span>
        </div>

        <div className="flex-1 overflow-y-auto space-y-3 pr-1 text-xs no-scrollbar">
          {transcript.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center text-stone-500 py-6">
              <Activity className="w-6 h-6 text-stone-600 mb-2" />
              <p>No conversation yet.</p>
              <p className="text-[11px] text-stone-600 mt-0.5">
                Start the voice copilot or pick a prompt to begin!
              </p>
            </div>
          ) : (
            transcript.map((item, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex flex-col ${
                  item.sender === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div className="flex items-center gap-1.5 mb-0.5 text-[10px] text-stone-500">
                  <span className="font-medium">
                    {item.sender === 'user' ? 'You (Barista/Owner)' : 'Barista Copilot AI'}
                  </span>
                  <span>•</span>
                  <span>{item.timestamp}</span>
                </div>
                <div
                  className={`px-3 py-2 rounded-xl max-w-[88%] leading-relaxed ${
                    item.sender === 'user'
                      ? 'bg-amber-700 text-amber-50 rounded-tr-none'
                      : 'bg-stone-800 text-stone-200 border border-stone-700/70 rounded-tl-none'
                  }`}
                >
                  {item.text}
                </div>
              </motion.div>
            ))
          )}
          <div ref={transcriptEndRef} />
        </div>
      </div>

      {/* Text fallback input */}
      <form onSubmit={handleSend} className="flex gap-2">
        <input
          id="voice-widget-text-input"
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Or type a question / barista voice order..."
          className="flex-1 bg-stone-950 border border-stone-700 rounded-xl px-3.5 py-2 text-xs text-stone-100 placeholder-stone-500 focus:outline-none focus:border-amber-500"
        />
        <button
          id="voice-widget-send-btn"
          type="submit"
          disabled={!inputText.trim()}
          className="px-4 py-2 bg-amber-600 hover:bg-amber-500 disabled:opacity-50 disabled:hover:bg-amber-600 text-stone-950 font-semibold rounded-xl text-xs flex items-center gap-1.5 transition-all shadow-sm"
        >
          <Send className="w-3.5 h-3.5" />
          <span>Send</span>
        </button>
      </form>
    </div>
  );
};
