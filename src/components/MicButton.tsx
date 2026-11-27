import { Mic, Volume2 } from 'lucide-react';

interface MicButtonProps {
  listening: boolean;
  onClick: () => void;
  label: string;
  size?: 'lg' | 'sm';
}

export function MicButton({ listening, onClick, label, size = 'lg' }: MicButtonProps) {
  const dim = size === 'lg' ? 'w-24 h-24' : 'w-16 h-16';
  return (
    <button
      onClick={onClick}
      aria-label={label}
      className={`relative ${dim} rounded-full flex items-center justify-center transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-blue-300 ${
        listening
          ? 'bg-red-500 hover:bg-red-600 shadow-lg shadow-red-200'
          : 'bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-300 hover:scale-105'
      }`}
    >
      {listening && (
        <span className="absolute inset-0 rounded-full bg-red-400 animate-ping opacity-40" />
      )}
      <Mic className={size === 'lg' ? 'w-10 h-10 text-white' : 'w-7 h-7 text-white'} />
    </button>
  );
}

export function SpeakingIndicator({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center gap-2 text-blue-700">
      <Volume2 className="w-4 h-4 animate-pulse" />
      <span className="text-sm font-medium">{label}</span>
    </span>
  );
}
