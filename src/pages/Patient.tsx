import { useState } from 'react';
import { Search, CalendarCheck } from 'lucide-react';
import { t, type Lang } from '@/lib/i18n';
import { fetchAppointments, fetchHospitals, fetchTokens, todayDate } from '@/lib/data';
import type { Appointment, Hospital, QueueToken } from '@/lib/types';
import type { Page } from '@/components/Header';

interface PatientProps {
  lang: Lang;
  onNavigate: (page: Page) => void;
  bookedPhone?: string | null;
}

export function Patient({ lang, onNavigate, bookedPhone }: PatientProps) {
  const tr = t(lang);
  const [phone, setPhone] = useState(bookedPhone ?? '');
  const [searched, setSearched] = useState(false);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [tokens, setTokens] = useState<QueueToken[]>([]);
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [loading, setLoading] = useState(false);

  const lookup = async (num: string) => {
    if (!num.trim()) return;
    setLoading(true);
    try {
      const [appts, tks, hs] = await Promise.all([
        fetchAppointments(),
        fetchTokens(),
        fetchHospitals(),
      ]);
      setAppointments(appts.filter((a) => a.patient_phone === num.trim()));
      setTokens(tks);
      setHospitals(hs);
      setSearched(true);
    } finally {
      setLoading(false);
    }
  };

  const today = todayDate();
  const upcoming = appointments.filter((a) => a.slot_date >= today && a.status !== 'completed');
  const past = appointments.filter((a) => a.slot_date < today || a.status === 'completed');
  const hospitalById = new Map(hospitals.map((h) => [h.id, h]));
  const tokenByAppointment = new Map(tokens.map((tk) => [tk.appointment_id, tk]));

  const AppointmentCard = ({ a, highlight }: { a: Appointment; highlight?: boolean }) => {
    const token = tokenByAppointment.get(a.id);
    return (
      <div
        className={`rounded-2xl bg-white border-2 p-6 shadow-sm ${
          highlight ? 'border-emerald-300 shadow-emerald-100' : 'border-blue-100'
        }`}
      >
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div>
            <p className="font-bold text-lg text-slate-900">{a.department}</p>
            <p className="text-sm text-slate-600">{hospitalById.get(a.hospital_id)?.name}</p>
          </div>
          {token && (
            <div className="text-center rounded-xl bg-blue-600 text-white px-5 py-2.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-blue-200">
                {tr.queue.token}
              </p>
              <p className="text-2xl font-extrabold leading-none">{token.token_number}</p>
            </div>
          )}
        </div>
        <dl className="mt-4 grid grid-cols-3 gap-3 text-sm">
          <div>
            <dt className="text-xs font-semibold uppercase text-slate-400">{tr.patient.date}</dt>
            <dd className="font-semibold text-slate-800">{a.slot_date}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase text-slate-400">{tr.patient.time}</dt>
            <dd className="font-semibold text-slate-800">{a.slot_time}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase text-slate-400">{tr.patient.status}</dt>
            <dd
              className={`font-semibold ${
                a.status === 'completed' ? 'text-emerald-600' : 'text-blue-700'
              }`}
            >
              {a.status === 'completed' ? tr.patient.completed : tr.patient.confirmed}
            </dd>
          </div>
        </dl>
      </div>
    );
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div className="text-center">
        <span className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-blue-50 text-blue-600">
          <CalendarCheck className="w-7 h-7" />
        </span>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900">
          {tr.patient.title}
        </h1>
        <p className="mt-2 text-slate-600">{tr.patient.subtitle}</p>
      </div>

      <div className="bg-white rounded-2xl border border-blue-100 shadow-sm p-6">
        <label htmlFor="phone-lookup" className="block text-sm font-bold text-slate-700 mb-2">
          {tr.patient.lookup}
        </label>
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            id="phone-lookup"
            type="tel"
            inputMode="numeric"
            value={phone}
            onChange={(e) => setPhone(e.target.value.replace(/[^\d]/g, '').slice(0, 10))}
            onKeyDown={(e) => e.key === 'Enter' && lookup(phone)}
            placeholder="9876543210"
            className="flex-1 rounded-xl border-2 border-blue-100 px-4 py-3 text-base focus:border-blue-500 focus:outline-none"
          />
          <button
            onClick={() => lookup(phone)}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-bold text-white hover:bg-blue-700 transition-colors focus:outline-none focus:ring-4 focus:ring-blue-300 disabled:opacity-60"
          >
            <Search className="w-5 h-5" />
            {tr.patient.lookupBtn}
          </button>
        </div>
        <p className="mt-2 text-xs text-slate-500">{tr.patient.lookupHint}</p>
      </div>

      {searched && appointments.length === 0 && (
        <div className="text-center bg-white rounded-2xl border border-blue-100 p-10">
          <p className="text-slate-600">{tr.patient.notFound}</p>
          <button
            onClick={() => onNavigate('book')}
            className="mt-4 rounded-xl bg-blue-600 px-6 py-3 font-bold text-white hover:bg-blue-700 transition-colors"
          >
            {tr.patient.bookNow}
          </button>
        </div>
      )}

      {upcoming.length > 0 && (
        <section>
          <h2 className="text-lg font-bold text-slate-900 mb-3">{tr.patient.upcoming}</h2>
          <div className="space-y-4">
            {upcoming.map((a) => (
              <AppointmentCard key={a.id} a={a} highlight={!!bookedPhone && a.patient_phone === bookedPhone} />
            ))}
          </div>
        </section>
      )}

      {past.length > 0 && (
        <section>
          <h2 className="text-lg font-bold text-slate-900 mb-3">{tr.patient.past}</h2>
          <div className="space-y-4 opacity-80">
            {past.map((a) => (
              <AppointmentCard key={a.id} a={a} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
