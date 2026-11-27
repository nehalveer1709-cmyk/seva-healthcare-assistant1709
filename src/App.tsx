import { useCallback, useEffect, useMemo, useState } from 'react';
import { Activity } from 'lucide-react';
import { t, type Lang } from '@/lib/i18n';
import { fetchDoctors, fetchHospitals, fetchTokens, todayDate } from '@/lib/data';
import type { Doctor, Hospital, QueueToken } from '@/lib/types';
import { Header, type Page } from '@/components/Header';
import { Home } from '@/pages/Home';
import { Queue } from '@/pages/Queue';
import { Doctors } from '@/pages/Doctors';
import { Patient } from '@/pages/Patient';
import { Admin } from '@/pages/Admin';
import { Booking } from '@/pages/Booking';
import { VoiceAssistant } from '@/components/VoiceAssistant';
import type { AssistantContext } from '@/lib/assistant';

function App() {
  const [lang, setLang] = useState<Lang>('en');
  const [page, setPage] = useState<Page>('home');
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [tokens, setTokens] = useState<QueueToken[]>([]);
  const [bookingPrefill, setBookingPrefill] = useState<{
    department?: string;
    hospitalName?: string;
  } | null>(null);
  const [lastBookedPhone, setLastBookedPhone] = useState<string | null>(null);
  const [highlightTokenId, setHighlightTokenId] = useState<string | null>(null);

  const tr = t(lang);

  useEffect(() => {
    fetchHospitals().then(setHospitals).catch(() => {});
    fetchDoctors().then(setDoctors).catch(() => {});
    fetchTokens().then(setTokens).catch(() => {});
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [page]);

  const navigate = useCallback((next: Page) => {
    setPage(next);
    if (next !== 'book') setBookingPrefill(null);
  }, []);

  const nowServing = useMemo(
    () => tokens.find((tk) => tk.token_date === todayDate() && tk.status === 'serving')?.token_number ?? null,
    [tokens]
  );

  const assistantContext: AssistantContext = useMemo(
    () => ({
      hospitals,
      doctors,
      nowServing,
      onNavigate: navigate,
      onPrefillBooking: (department, hospitalName) =>
        setBookingPrefill({ department, hospitalName }),
    }),
    [hospitals, doctors, nowServing, navigate]
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <Header
        lang={lang}
        tr={tr}
        page={page}
        onNavigate={navigate}
        onLanguageChange={setLang}
      />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        {page === 'home' && (
          <Home lang={lang} tr={tr} context={assistantContext} onNavigate={navigate} />
        )}
        {page === 'book' && (
          <Booking
            lang={lang}
            onNavigate={(p) => {
              if (p === 'queue' || p === 'patient') {
                const stored = window.sessionStorage.getItem('seva:last-booking');
                if (stored) {
                  const parsed = JSON.parse(stored) as {
                    token_id: string;
                    phone: string;
                  };
                  setHighlightTokenId(parsed.token_id);
                  setLastBookedPhone(parsed.phone);
                }
              }
              navigate(p);
            }}
            prefill={bookingPrefill}
          />
        )}
        {page === 'queue' && <Queue lang={lang} highlightTokenId={highlightTokenId} />}
        {page === 'doctors' && <Doctors lang={lang} />}
        {page === 'patient' && (
          <Patient lang={lang} onNavigate={navigate} bookedPhone={lastBookedPhone} />
        )}
        {page === 'admin' && <Admin lang={lang} />}
      </main>

      <footer className="border-t border-blue-100 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="flex items-center gap-2 text-sm font-bold text-blue-900">
            <Activity className="w-4 h-4 text-blue-600" />
            {tr.appName}
          </p>
          <p className="text-xs text-slate-500 text-center sm:text-right">{tr.misc.footer}</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
