import { useState } from 'react';
import { Send, Volume2 } from 'lucide-react';
import { t, type Lang, type Translations } from '@/lib/i18n';
import { useSpeech } from '@/lib/useSpeech';
import { getAssistantReply, type AssistantContext } from '@/lib/assistant';
import { MicButton } from './MicButton';

interface VoiceAssistantProps {
  lang: Lang;
  context: AssistantContext;
}

export function VoiceAssistant({ lang, context }: VoiceAssistantProps) {
  const tr = t(lang);
  const { listening, voiceSupported, startListening, stopListening, speak } = useSpeech(lang);
  const [reply, setReply] = useState<string | null>(null);
  const [textInput, setTextInput] = useState('');
  const [thinking, setThinking] = useState(false);

  const handleInput = (text: string) => {
    setThinking(true);
    setReply(null);
    window.setTimeout(() => {
      const answer = getAssistantReply(text, lang, context);
      setReply(answer);
      setThinking(false);
      speak(answer);
    }, 600);
  };

  const handleMic = () => {
    if (listening) {
      stopListening();
      return;
    }
    setReply(null);
    startListening((transcript) => handleInput(transcript));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = textInput.trim();
    if (!text) return;
    setTextInput('');
    handleInput(text);
  };

  return (
    <section
      className="bg-gradient-to-br from-blue-600 to-blue-800 rounded-3xl p-6 sm:p-10 text-white shadow-xl shadow-blue-200"
      aria-label={tr.assistant.title}
    >
      <div className="flex flex-col items-center text-center gap-1">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">{tr.assistant.title}</h2>
        <p className="text-blue-100 text-sm sm:text-base max-w-md">
          {voiceSupported
            ? tr.hero.subtitle
            : tr.assistant.notSupported}
        </p>
      </div>

      <div className="mt-8 flex flex-col items-center gap-4">
        <MicButton
          listening={listening}
          onClick={handleMic}
          label={listening ? tr.assistant.stopped : tr.assistant.tapToSpeak}
        />
        <p className="text-sm font-medium text-blue-100 h-5" aria-live="polite">
          {listening
            ? tr.assistant.listening
            : thinking
              ? tr.assistant.thinking
              : tr.assistant.tapToSpeak}
        </p>
      </div>

      {reply && (
        <div
          className="mt-6 w-full max-w-xl mx-auto bg-white/10 backdrop-blur border border-white/20 rounded-2xl p-5"
          aria-live="polite"
        >
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-200">
              {tr.assistant.reply}
            </span>
            <Volume2 className="w-4 h-4 animate-pulse text-blue-200" />
          </div>
          <p className="text-base leading-relaxed text-white">{reply}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-8 max-w-xl mx-auto w-full">
        <label htmlFor="assistant-text" className="block text-xs font-semibold text-blue-200 mb-2">
          {tr.assistant.typeFallback}
        </label>
        <div className="flex gap-2">
          <input
            id="assistant-text"
            type="text"
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder={tr.assistant.placeholder}
            className="flex-1 min-w-0 rounded-xl px-4 py-3 text-base text-slate-900 placeholder-slate-400 bg-white border-2 border-transparent focus:border-blue-300 focus:outline-none"
          />
          <button
            type="submit"
            className="shrink-0 inline-flex items-center gap-2 rounded-xl bg-blue-500 hover:bg-blue-400 px-5 py-3 font-bold transition-colors focus:outline-none focus:ring-4 focus:ring-blue-300"
          >
            <Send className="w-5 h-5" />
            <span className="hidden sm:inline">{tr.assistant.ask}</span>
          </button>
        </div>
      </form>
    </section>
  );
}
