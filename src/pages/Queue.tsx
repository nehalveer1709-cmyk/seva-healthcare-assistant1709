import { useEffect, useMemo, useState } from 'react';
import { Users, RefreshCw } from 'lucide-react';
import { t, type Lang } from '@/lib/i18n';
import { fetchAppointments, fetchTokens, todayDate } from '@/lib/data';
import type { Appointment, QueueToken } from '@/lib/types';

interface QueueProps {
  lang: Lang;
  highlightTokenId?: string | null;
}

const statusStyles: Record<string, string> = {
  serving: 'bg-blue-600 text-white',
  waiting: 'bg-blue-50 text-blue-700 border border-blue-200',
  done: 'bg-slate-100 text-slate-500',
};

export function Queue({ lang, highlightTokenId }: QueueProps) {
  const tr = t(lang);
  const [tokens, setTokens] = useState<QueueToken[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [department, setDepartment] = useState('all');
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const [tks, appts] = await Promise.all([fetchTokens(), fetchAppointments()]);
      setTokens(tks);
      setAppointments(appts);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    const interval = window.setInterval(load, 15000);
    return () => window.clearInterval(interval);
  }, []);

  const today = todayDate();
  const todayTokens = tokens.filter((tk) => tk.token_date === today);

  const departments = useMemo(
    () => [...new Set(todayTokens.map((tk) => tk.department))].sort(),
    [todayTokens]
  );

  const visible = useMemo(
    () =>
      (department === 'all' ? todayTokens : todayTokens.filter((tk) => tk.department === department)).sort(
        (a, b) => a.token_number - b.token_number
      ),
    [todayTokens, department]
  );

  const serving = visible.find((tk) => tk.status === 'serving');
  const apptById = useMemo(() => {
    const map = new Map<string, Appointment>();
    appointments.forEach((a) => map.set(a.id, a));
    return map;
  }, [appointments]);

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="text-center">
        <span className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-blue-50 text-blue-600">
          <Users className="w-7 h-7" />
        </span>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900">{tr.queue.title}</h1>
        <p className="mt-2 text-slate-600">{tr.queue.subtitle}</p>
      </div>

      <div className="grid sm:grid-cols-2 gap-5">
        <div className="rounded-3xl bg-gradient-to-br from-blue-600 to-blue-800 text-white p-8 shadow-lg shadow-blue-200">
          <p className="text-sm font-bold uppercase tracking-wider text-blue-200">{tr.queue.nowServing}</p>
          <p className="text-7xl font-extrabold mt-2" aria-live="polite">
            {serving ? serving.token_number : '—'}
          </p>
          {serving && (
            <p className="mt-1 text-blue-100 font-medium">
              {apptById.get(serving.appointment_id)?.patient_name} · {serving.department}
            </p>
          )}
        </div>

        {highlightTokenId && tokens.find((tk) => tk.id === highlightTokenId) ? (
          (() => {
            const mine = tokens.find((tk) => tk.id === highlightTokenId)!;
            const ahead = visible.filter(
              (tk) => tk.department === mine.department && tk.token_number < mine.token_number && tk.status !== 'done'
            ).length;
            return (
              <div className="rounded-3xl bg-white border-2 border-emerald-300 p-8 shadow-lg shadow-emerald-100">
                <p className="text-sm font-bold uppercase tracking-wider text-emerald-600">
                  {tr.queue.yourToken}
                </p>
                <p className="text-7xl font-extrabold mt-2 text-slate-900">{mine.token_number}</p>
                <p className="mt-1 text-slate-600 font-medium">
                  {mine.department} · {ahead} {tr.queue.peopleAhead}
                </p>
              </div>
            );
          })()
        ) : (
          <div className="rounded-3xl bg-white border border-blue-100 p-8 shadow-sm flex flex-col justify-center">
            <p className="text-sm font-bold uppercase tracking-wider text-slate-400">
              {tr.queue.yourToken}
            </p>
            <p className="mt-2 text-slate-500">{tr.patient.lookupHint}</p>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <select
          value={department}
          onChange={(e) => setDepartment(e.target.value)}
          aria-label={tr.queue.selectDept}
          className="rounded-xl border-2 border-blue-100 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 focus:border-blue-500 focus:outline-none"
        >
          <option value="all">{tr.queue.allDepartments}</option>
          {departments.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
        <button
          onClick={load}
          className="inline-flex items-center gap-2 rounded-xl border-2 border-blue-200 px-4 py-2.5 text-sm font-bold text-blue-700 hover:bg-blue-50 transition-colors focus:outline-none focus:ring-4 focus:ring-blue-200"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          {tr.admin.refresh}
        </button>
      </div>

      <div className="bg-white rounded-3xl border border-blue-100 shadow-sm overflow-hidden">
        {visible.length === 0 ? (
          <p className="p-10 text-center text-slate-500">{tr.queue.noQueue}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-blue-50 text-xs uppercase tracking-wider text-blue-700">
                  <th className="px-6 py-4 font-bold">{tr.queue.token}</th>
                  <th className="px-6 py-4 font-bold">{tr.queue.patient}</th>
                  <th className="px-6 py-4 font-bold">{tr.queue.status}</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((tk) => (
                  <tr
                    key={tk.id}
                    className={`border-t border-blue-50 ${
                      tk.id === highlightTokenId ? 'bg-emerald-50' : ''
                    }`}
                  >
                    <td className="px-6 py-4 font-extrabold text-xl text-slate-900">
                      {tk.token_number}
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-semibold text-slate-800">
                        {apptById.get(tk.appointment_id)?.patient_name ?? '—'}
                      </span>
                      <span className="block text-xs text-slate-500">{tk.department}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-block rounded-full px-3 py-1 text-xs font-bold capitalize ${statusStyles[tk.status]}`}
                      >
                        {tk.status === 'serving'
                          ? tr.queue.serving
                          : tk.status === 'waiting'
                            ? tr.queue.waiting
                            : tr.queue.served}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <p className="text-center text-xs text-slate-400">{tr.queue.lastUpdated}</p>
    </div>
  );
}
