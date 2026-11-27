import { CalendarCheck, Users, Stethoscope, ShieldCheck, Languages, MessageCircle, MapPin, UserRound, Building2 } from 'lucide-react';
import type { Translations } from '@/lib/i18n';
import type { Page } from '@/components/Header';
import { VoiceAssistant } from '@/components/VoiceAssistant';
import type { AssistantContext } from '@/lib/assistant';

interface HomeProps {
  lang: 'en' | 'hi';
  tr: Translations;
  context: AssistantContext;
  onNavigate: (page: Page) => void;
}

export function Home({ lang, tr, context, onNavigate }: HomeProps) {
  return (
    <div className="space-y-12">
      <section className="grid lg:grid-cols-2 gap-8 items-start">
        <div className="flex flex-col justify-center h-full pt-4">
          <span className="inline-flex w-fit items-center gap-2 rounded-full bg-emerald-50 border border-emerald-200 px-4 py-1.5 text-sm font-semibold text-emerald-700">
            <MapPin className="w-4 h-4" />
            Bhopal · मध्य प्रदेश
          </span>
          <h1 className="mt-5 text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.15]">
            {tr.hero.title}
          </h1>
          <p className="mt-5 text-lg text-slate-600 leading-relaxed max-w-xl">
            {tr.hero.subtitle}
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <button
              onClick={() => onNavigate('book')}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-7 py-4 text-lg font-bold text-white shadow-lg shadow-blue-200 hover:bg-blue-700 hover:scale-[1.02] transition-all focus:outline-none focus:ring-4 focus:ring-blue-300"
            >
              <CalendarCheck className="w-5 h-5" />
              {tr.hero.cta}
            </button>
            <button
              onClick={() => onNavigate('queue')}
              className="inline-flex items-center gap-2 rounded-xl border-2 border-blue-200 bg-white px-7 py-4 text-lg font-bold text-blue-700 hover:bg-blue-50 transition-colors focus:outline-none focus:ring-4 focus:ring-blue-200"
            >
              <MessageCircle className="w-5 h-5" />
              {tr.nav.queue}
            </button>
          </div>
          <p className="mt-6 flex items-start gap-2 text-sm text-slate-500 max-w-lg">
            <Languages className="w-4 h-4 mt-0.5 shrink-0 text-blue-500" />
            {tr.hero.demoNote}
          </p>
        </div>

        <VoiceAssistant lang={lang} context={context} />
      </section>

      <section className="grid sm:grid-cols-3 gap-5">
        {[
          {
            icon: UserRound,
            title: lang === 'hi' ? 'मरीज़ों के लिए' : 'For patients',
            desc:
              lang === 'hi'
                ? 'भीड़भाड़ से बचें — घर बैठे अपॉइंटमेंट बुक करें, टोकन पाएँ और अपनी बारी का इंतज़ार देखें।'
                : 'Skip the crowds — book from home, get a token and watch your turn approach.',
          },
          {
            icon: Languages,
            title: lang === 'hi' ? 'आवाज़ पहले' : 'Voice first',
            desc:
              lang === 'hi'
                ? 'हिंदी या अंग्रेज़ी में बोलकर सेवाएँ पाएँ — डिजिटल ऐप चलाना आने वालों के लिए भी आसान।'
                : 'Speak in Hindi or English to use every service — no app skills needed.',
          },
          {
            icon: Building2,
            title: lang === 'hi' ? 'अस्पताल स्टाफ के लिए' : 'For hospital staff',
            desc:
              lang === 'hi'
                ? 'क्यू को व्यवस्थित रूप से प्रबंधित करें — अगला टोकन बुलाएँ और भीड़ कम करें।'
                : 'Manage queues systematically — call the next token and reduce overcrowding.',
          },
        ].map((f) => (
          <div key={f.title} className="rounded-2xl border border-blue-100 bg-white p-6 shadow-sm">
            <span className="flex items-center justify-center w-12 h-12 rounded-xl bg-blue-50 text-blue-600">
              <f.icon className="w-6 h-6" />
            </span>
            <h3 className="mt-4 text-lg font-bold text-slate-900">{f.title}</h3>
            <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">{f.desc}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
