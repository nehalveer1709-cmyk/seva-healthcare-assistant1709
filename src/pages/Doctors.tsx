import { useEffect, useMemo, useState } from 'react';
import { Stethoscope, MapPin, Clock } from 'lucide-react';
import { t, type Lang } from '@/lib/i18n';
import { fetchDoctors, fetchHospitals } from '@/lib/data';
import type { Doctor, Hospital } from '@/lib/types';

export function Doctors({ lang }: { lang: Lang }) {
  const tr = t(lang);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [hospitalFilter, setHospitalFilter] = useState('all');

  useEffect(() => {
    fetchDoctors().then(setDoctors).catch(() => {});
    fetchHospitals().then(setHospitals).catch(() => {});
  }, []);

  const visible = useMemo(
    () =>
      (hospitalFilter === 'all'
        ? doctors
        : doctors.filter((d) => d.hospital_id === hospitalFilter)
      ).sort((a, b) => Number(b.available) - Number(a.available) || a.name.localeCompare(b.name)),
    [doctors, hospitalFilter]
  );

  const hospitalById = useMemo(() => {
    const map = new Map<string, Hospital>();
    hospitals.forEach((h) => map.set(h.id, h));
    return map;
  }, [hospitals]);

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="text-center">
        <span className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-blue-50 text-blue-600">
          <Stethoscope className="w-7 h-7" />
        </span>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900">
          {tr.doctors.title}
        </h1>
        <p className="mt-2 text-slate-600">{tr.doctors.subtitle}</p>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        {hospitals.map((h) => (
          <div key={h.id} className="rounded-2xl bg-white border border-blue-100 p-5 shadow-sm">
            <p className="flex items-center gap-2 font-bold text-slate-900">
              <MapPin className="w-4 h-4 text-blue-600 shrink-0" />
              {h.name}
            </p>
            <p className="mt-1 text-sm text-slate-600">{h.city}</p>
            <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-blue-700">
              <Clock className="w-4 h-4 shrink-0" />
              {tr.doctors.opdTimings}: {h.opd_timings}
            </p>
          </div>
        ))}
      </div>

      <select
        value={hospitalFilter}
        onChange={(e) => setHospitalFilter(e.target.value)}
        aria-label={tr.doctors.allHospitals}
        className="rounded-xl border-2 border-blue-100 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 focus:border-blue-500 focus:outline-none"
      >
        <option value="all">{tr.doctors.allHospitals}</option>
        {hospitals.map((h) => (
          <option key={h.id} value={h.id}>
            {h.name}
          </option>
        ))}
      </select>

      <div className="grid sm:grid-cols-2 gap-5">
        {visible.map((d) => (
          <div
            key={d.id}
            className={`rounded-2xl bg-white border p-6 shadow-sm ${
              d.available ? 'border-blue-100' : 'border-slate-200 opacity-75'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900">{d.name}</h3>
                <p className="text-sm font-semibold text-blue-700">{d.department}</p>
              </div>
              <span
                className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${
                  d.available
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-slate-100 text-slate-500 border border-slate-200'
                }`}
              >
                {d.available ? tr.doctors.available : tr.doctors.unavailable}
              </span>
            </div>
            <dl className="mt-4 grid grid-cols-3 gap-3 text-sm">
              <div>
                <dt className="text-xs font-semibold uppercase text-slate-400">{tr.doctors.room}</dt>
                <dd className="font-semibold text-slate-800">{d.room}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase text-slate-400">{tr.doctors.days}</dt>
                <dd className="font-semibold text-slate-800">{d.days}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase text-slate-400">{tr.doctors.shift}</dt>
                <dd className="font-semibold text-slate-800">{d.shift}</dd>
              </div>
            </dl>
            <p className="mt-3 text-xs text-slate-500">
              {hospitalById.get(d.hospital_id)?.name}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
