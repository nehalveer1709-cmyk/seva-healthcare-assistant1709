import { Activity } from 'lucide-react';
import type { Lang, Translations } from '@/lib/i18n';

export type Page = 'home' | 'book' | 'queue' | 'doctors' | 'patient' | 'admin';

interface HeaderProps {
  lang: Lang;
  tr: Translations;
  page: Page;
  onNavigate: (page: Page) => void;
  onLanguageChange: (lang: Lang) => void;
}

export function Header({ lang, tr, page, onNavigate, onLanguageChange }: HeaderProps) {
  const links: { page: Page; label: string }[] = [
    { page: 'home', label: tr.nav.home },
    { page: 'book', label: tr.nav.book },
    { page: 'queue', label: tr.nav.queue },
    { page: 'doctors', label: tr.nav.doctors },
    { page: 'patient', label: tr.nav.patient },
    { page: 'admin', label: tr.nav.admin },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-blue-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          <button
            onClick={() => onNavigate('home')}
            className="flex items-center gap-2.5 focus:outline-none"
            aria-label="SEVA Home"
          >
            <span className="flex items-center justify-center w-10 h-10 rounded-xl bg-blue-600 text-white shadow-md shadow-blue-200">
              <Activity className="w-6 h-6" strokeWidth={2.5} />
            </span>
            <span className="text-left">
              <span className="block text-xl font-bold tracking-tight text-blue-900 leading-none">
                {tr.appName}
              </span>
              <span className="hidden sm:block text-[11px] text-blue-600 font-medium leading-tight">
                {tr.tagline}
              </span>
            </span>
          </button>

          <nav className="hidden lg:flex items-center gap-1">
            {links.map((l) => (
              <button
                key={l.page}
                onClick={() => onNavigate(l.page)}
                className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors ${
                  page === l.page
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-600 hover:bg-blue-50 hover:text-blue-700'
                }`}
              >
                {l.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <div className="flex rounded-lg border border-blue-200 overflow-hidden" role="group" aria-label={tr.misc.language}>
              <button
                onClick={() => onLanguageChange('en')}
                className={`px-3 py-1.5 text-sm font-bold transition-colors ${
                  lang === 'en' ? 'bg-blue-600 text-white' : 'bg-white text-blue-700 hover:bg-blue-50'
                }`}
              >
                EN
              </button>
              <button
                onClick={() => onLanguageChange('hi')}
                className={`px-3 py-1.5 text-sm font-bold transition-colors ${
                  lang === 'hi' ? 'bg-blue-600 text-white' : 'bg-white text-blue-700 hover:bg-blue-50'
                }`}
              >
                हिं
              </button>
            </div>
          </div>
        </div>

        <nav className="lg:hidden flex gap-1 overflow-x-auto pb-2 -mt-1" aria-label="Main navigation">
          {links.map((l) => (
            <button
              key={l.page}
              onClick={() => onNavigate(l.page)}
              className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                page === l.page
                  ? 'bg-blue-600 text-white'
                  : 'bg-blue-50 text-blue-700'
              }`}
            >
              {l.label}
            </button>
          ))}
        </nav>
      </div>
    </header>
  );
}
