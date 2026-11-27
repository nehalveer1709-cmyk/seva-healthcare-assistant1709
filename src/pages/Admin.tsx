import { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  ClipboardList,
  Hourglass,
  BellRing,
  Timer,
  RefreshCw,
  Megaphone,
  CheckCheck,
  ShieldCheck,
} from 'lucide-react';
import { t, type Lang } from '@/lib/i18n';
import {
  callNextToken,
  completeToken,
  fetchAppointments,
  fetchHospitals,
  fetchTokens,
  todayDate,
} from '@/lib/data';
import type { Appointment, Hospital, QueueToken } from '@/lib/types';

interface DeptQueue {
  department: string;
  serving: QueueToken | null;
  waiting: QueueToken[];
  done: number;
}

export function Admin({ lang }: { lang: Lang }) {
  const tr = t(lang);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [tokens, setTokens] = useState<QueueToken[]>([]);
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyDept, setBusyDept] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const [appts, tks, hs] = await Promise.all([
        fetchAppointments(),
        fetchTokens(),
        fetchHospitals(),
      ]);
      setAppointments(appts);
      setTokens(tks);
      setHospitals(hs);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    const interval = window.setInterval(load, 20000);
    return () => window.clearInterval(interval);
  }, []);

  const today = todayDate();
  const todayAppointments = appointments.filter((a) => a.slot_date === today);
  const todayTokens = tokens.filter((tk) => tk.token_date === today);
  const waitingCount = todayTokens.filter((tk) => tk.status === 'waiting').length;
  const anyServing = todayTokens.find((tk) => tk.status === 'serving');
  const avgWait = todayTokens.length ? waitingCount * 4 : 0;

  const deptQueues: DeptQueue[] = useMemo(() => {
    const departments = [...new Set(todayTokens.map((tk) => tk.department))].sort();
    return departments.map((department) => {
      const rows = todayTokens
        .filter((tk) => tk.department === department)
        .sort((a, b) => a.token_number - b.token_number);
      return {
        department,
        serving: rows.find((tk) => tk.status === 'serving') ?? null,
        waiting: rows.filter((tk) => tk.status === 'waiting'),
        done: rows.filter((tk) => tk.status === 'done').length,
      };
    });
  }, [todayTokens]);

  const byDepartment = useMemo(() => {
    const counts = new Map<string, number>();
    todayAppointments.forEach((a) => counts.set(a.department, (counts.get(a.department) ?? 0) + 1));
    return [...counts.entries()].sort((a, b) => b[1] - a[1]);
  }, [todayAppointments]);

  const maxCount = Math.max(1, ...byDepartment.map(([, c]) => c));
  const hospitalById = new Map(hospitals.map((h) => [h.id, h]));
  const apptById = new Map(appointments.map((a) => [a.id, a]));

  const handleCallNext = async (hospitalId: string, department: string) => {
    setBusyDept(department);
    try {
      await callNextToken(hospitalId, department);
      await load();
    } finally {
      setBusyDept(null);
    }
  };

  const handleMarkDone = async (tokenId: string) => {
    setBusyDept(tokenId);
    try {
      await completeToken(tokenId);
      await load();
    } finally {
      setBusyDept(null);
    }
  };

  const stats = [
    { icon: ClipboardList, label: tr.admin.totalAppointments, value: String(todayAppointments.length) },
    { icon: Hourglass, label: tr.admin.totalWaiting, value: String(waitingCount) },
    { icon: BellRing, label: tr.admin.nowServing, value: anyServing ? String(anyServing.token_number) : '—' },
    { icon: Timer, label: tr.admin.avgWait, value: `${avgWait} ${tr.admin.minutes}` },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">{tr.admin.title}</h1>
          <p className="mt-1 text-slate-600">{tr.admin.subtitle}</p>
        </div>
        <button
          onClick={load}
          className="inline-flex items-center gap-2 rounded-xl border-2 border-blue-200 px-4 py-2.5 text-sm font-bold text-blue-700 hover:bg-blue-50 transition-colors focus:outline-none focus:ring-4 focus:ring-blue-200"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          {tr.admin.refresh}
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl bg-white border border-blue-100 p-5 shadow-sm">
            <span className="flex items-center justify-center w-10 h-10 rounded-xl bg-blue-50 text-blue-600">
              <s.icon className="w-5 h-5" />
            </span>
            <p className="mt-3 text-3xl font-extrabold text-slate-900">{s.value}</p>
            <p className="text-xs font-semibold text-slate-500 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="rounded-3xl bg-gradient-to-br from-blue-700 to-blue-900 p-6 sm:p-8 text-white shadow-lg shadow-blue-200">
        <h2 className="flex items-center gap-2 text-lg font-bold">
          <ShieldCheck className="w-5 h-5" />
          {tr.admin.staffControls}
        </h2>
        <p className="mt-1 text-sm text-blue-200">{tr.admin.staffHint}</p>
        <div className="mt-5 grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {deptQueues.length === 0 && (
            <p className="text-blue-200 text-sm col-span-full">{tr.admin.noData}</p>
          )}
          {deptQueues.map((dq) => {
            const hospitalId = todayTokens.find((tk) => tk.department === dq.department)?.hospital_id;
            const noMoreWaiting = dq.waiting.length === 0;
            return (
              <div key={dq.department} className="rounded-2xl bg-white/10 border border-white/20 p-5">
                <p className="font-bold text-white">{dq.department}</p>
                <p className="mt-1 text-sm text-blue-200">
                  {tr.queue.nowServing}:{' '}
                  <span className="font-extrabold text-white text-lg">
                    {dq.serving ? dq.serving.token_number : '—'}
                  </span>
                </p>
                <p className="text-xs text-blue-200 mt-0.5">
                  {dq.waiting.length} {tr.queue.waiting.toLowerCase()} · {dq.done} {tr.queue.served.toLowerCase()}
                </p>
                <div className="mt-4 flex flex-col gap-2">
                  <button
                    onClick={() => hospitalId && handleCallNext(hospitalId, dq.department)}
                    disabled={busyDept === dq.department || !hospitalId}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-white text-blue-800 px-4 py-2.5 text-sm font-bold hover:bg-blue-50 transition-colors disabled:opacity-50 focus:outline-none focus:ring-4 focus:ring-blue-300"
                  >
                    <Megaphone className="w-4 h-4" />
                    {tr.admin.callNext}
                  </button>
                  {dq.serving && (
                    <button
                      onClick={() => handleMarkDone(dq.serving!.id)}
                      disabled={busyDept === dq.serving!.id}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-white/15 border border-white/30 px-4 py-2.5 text-sm font-bold text-white hover:bg-white/25 transition-colors disabled:opacity-50 focus:outline-none focus:ring-4 focus:ring-blue-300"
                    >
                      <CheckCheck className="w-4 h-4" />
                      {tr.admin.markDone}
                    </button>
                  )}
                  {noMoreWaiting && (
                    <p className="text-xs font-semibold text-emerald-300">{tr.admin.allDone}</p>
                  )}
                </div>
              </div>
            );
          })}
          {deptQueues.every((dq) => dq.waiting.length === 0) && deptQueues.length > 0 && (
            <p className="text-sm text-blue-200 col-span-full">{tr.admin.noWaiting}</p>
          )}
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="rounded-3xl bg-white border border-blue-100 shadow-sm p-6">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
            <BarChart3 className="w-5 h-5 text-blue-600" />
            {tr.admin.byDepartment}
          </h2>
          {byDepartment.length === 0 ? (
            <p className="mt-6 text-slate-500 text-sm">{tr.admin.noData}</p>
          ) : (
            <ul className="mt-5 space-y-3">
              {byDepartment.map(([dept, count]) => (
                <li key={dept}>
                  <div className="flex justify-between text-sm font-semibold text-slate-700 mb-1">
                    <span>{dept}</span>
                    <span>{count}</span>
                  </div>
                  <div className="h-3 rounded-full bg-blue-50 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-blue-600 transition-all duration-500"
                      style={{ width: `${(count / maxCount) * 100}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-3xl bg-white border border-blue-100 shadow-sm overflow-hidden">
          <h2 className="px-6 pt-6 text-lg font-bold text-slate-900">{tr.admin.latestAppointments}</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-blue-50 text-xs uppercase tracking-wider text-blue-700">
                  <th className="px-6 py-3 font-bold">{tr.queue.patient}</th>
                  <th className="px-6 py-3 font-bold">{tr.patient.department}</th>
                  <th className="px-6 py-3 font-bold">{tr.patient.time}</th>
                </tr>
              </thead>
              <tbody>
                {todayAppointments.slice(0, 8).map((a) => (
                  <tr key={a.id} className="border-t border-blue-50">
                    <td className="px-6 py-3">
                      <span className="font-semibold text-slate-800">{a.patient_name}</span>
                      <span className="block text-xs text-slate-500">
                        {hospitalById.get(a.hospital_id)?.name}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-sm font-medium text-slate-700">{a.department}</td>
                    <td className="px-6 py-3 text-sm font-medium text-slate-700">{a.slot_time}</td>
                  </tr>
                ))}
                {todayAppointments.length === 0 && (
                  <tr>
                    <td colSpan={3} className="px-6 py-8 text-center text-slate-500">
                      {tr.admin.noData}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="rounded-3xl bg-white border border-blue-100 shadow-sm overflow-hidden">
        <h2 className="px-6 pt-6 text-lg font-bold text-slate-900">{tr.admin.queueTable}</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-blue-50 text-xs uppercase tracking-wider text-blue-700">
                <th className="px-6 py-3 font-bold">{tr.queue.token}</th>
                <th className="px-6 py-3 font-bold">{tr.queue.patient}</th>
                <th className="px-6 py-3 font-bold">{tr.patient.department}</th>
                <th className="px-6 py-3 font-bold">{tr.queue.status}</th>
              </tr>
            </thead>
            <tbody>
              {todayTokens
                .sort((a, b) => a.token_number - b.token_number)
                .map((tk) => (
                  <tr key={tk.id} className="border-t border-blue-50">
                    <td className="px-6 py-3 font-extrabold text-slate-900">{tk.token_number}</td>
                    <td className="px-6 py-3 font-medium text-slate-700">
                      {apptById.get(tk.appointment_id)?.patient_name ?? '—'}
                    </td>
                    <td className="px-6 py-3 text-sm text-slate-600">{tk.department}</td>
                    <td className="px-6 py-3">
                      <span
                        className={`inline-block rounded-full px-3 py-1 text-xs font-bold capitalize ${
                          tk.status === 'serving'
                            ? 'bg-blue-600 text-white'
                            : tk.status === 'waiting'
                              ? 'bg-blue-50 text-blue-700 border border-blue-200'
                              : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {tk.status}
                      </span>
                    </td>
                  </tr>
                ))}
              {todayTokens.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-slate-500">
                    {tr.admin.noData}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
