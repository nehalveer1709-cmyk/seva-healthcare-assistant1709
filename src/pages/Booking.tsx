import { useEffect, useMemo, useState } from 'react';
import { CalendarCheck, CheckCircle2, Ticket } from 'lucide-react';
import { t, type Lang } from '@/lib/i18n';
import {
  bookAppointment,
  fetchDoctors,
  fetchHospitals,
  slotTimesFor,
  type BookAppointmentResult,
} from '@/lib/data';
import type { Doctor, Hospital } from '@/lib/types';
import type { Page } from '@/components/Header';

interface BookingProps {
  lang: Lang;
  onNavigate: (page: Page) => void;
  prefill?: { department?: string; hospitalName?: string } | null;
}

const fieldClass =
  'w-full rounded-xl border-2 border-blue-100 bg-white px-4 py-3 text-base text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:outline-none transition-colors';

export function Booking({ lang, onNavigate, prefill }: BookingProps) {
  const tr = t(lang);
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [hospitalId, setHospitalId] = useState('');
  const [department, setDepartment] = useState('');
  const [doctorId, setDoctorId] = useState('');
  const [patientName, setPatientName] = useState('');
  const [patientAge, setPatientAge] = useState('');
  const [patientPhone, setPatientPhone] = useState('');
  const [slotTime, setSlotTime] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<BookAppointmentResult | null>(null);

  useEffect(() => {
    fetchHospitals().then(setHospitals).catch(() => setError(tr.booking.fillAll));
    fetchDoctors().then(setDoctors).catch(() => {});
  }, [tr]);

  useEffect(() => {
    if (!prefill) return;
    if (prefill.hospitalName) {
      const h = hospitals.find((x) => x.name === prefill.hospitalName);
      if (h) setHospitalId(h.id);
    }
    if (prefill.department) setDepartment(prefill.department);
  }, [prefill, hospitals]);

  const selectedHospital = hospitals.find((h) => h.id === hospitalId);
  const departments = useMemo(
    () => [...new Set(doctors.filter((d) => d.hospital_id === hospitalId).map((d) => d.department))],
    [doctors, hospitalId]
  );
  const deptDoctors = useMemo(
    () =>
      doctors.filter(
        (d) => d.hospital_id === hospitalId && d.department === department && d.available
      ),
    [doctors, hospitalId, department]
  );
  const selectedDoctor = deptDoctors.find((d) => d.id === doctorId) ?? deptDoctors[0];
  const slots = slotTimesFor(selectedDoctor?.shift ?? '9:00 AM - 1:00 PM');

  const handleBook = async () => {
    if (!hospitalId || !department || !patientName.trim() || !patientPhone.trim() || !slotTime) {
      setError(tr.booking.fillAll);
      return;
    }
    setError(null);
    setBusy(true);
    try {
      const res = await bookAppointment({
        hospital_id: hospitalId,
        doctor_id: selectedDoctor?.id ?? null,
        department,
        patient_name: patientName.trim(),
        patient_age: patientAge ? Number(patientAge) : null,
        patient_phone: patientPhone.trim(),
        slot_time: slotTime,
      });
      window.sessionStorage.setItem(
        'seva:last-booking',
        JSON.stringify({ token_id: res.token.id, phone: res.appointment.patient_phone })
      );
      setResult(res);
    } catch {
      setError(tr.booking.fillAll);
    } finally {
      setBusy(false);
    }
  };

  if (result) {
    return (
      <div className="max-w-lg mx-auto text-center bg-white rounded-3xl border border-blue-100 shadow-lg p-10">
        <span className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-emerald-50 text-emerald-600">
          <CheckCircle2 className="w-11 h-11" />
        </span>
        <h2 className="mt-6 text-2xl font-bold text-slate-900">{tr.booking.success}</h2>
        <p className="mt-2 text-slate-600">
          {result.appointment.department} · {result.appointment.slot_time}
        </p>
        <div className="mt-6 rounded-2xl bg-blue-600 text-white py-6 px-4 shadow-lg shadow-blue-200">
          <p className="text-sm font-semibold text-blue-100 uppercase tracking-wider">
            {tr.booking.tokenNumber}
          </p>
          <p className="text-6xl font-extrabold mt-1">{result.token.token_number}</p>
        </div>
        <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={() => onNavigate('queue')}
            className="rounded-xl bg-blue-600 px-6 py-3.5 font-bold text-white hover:bg-blue-700 transition-colors focus:outline-none focus:ring-4 focus:ring-blue-300"
          >
            {tr.booking.viewQueue}
          </button>
          <button
            onClick={() => {
              setResult(null);
              setPatientName('');
              setPatientAge('');
              setPatientPhone('');
              setSlotTime('');
            }}
            className="rounded-xl border-2 border-blue-200 px-6 py-3.5 font-bold text-blue-700 hover:bg-blue-50 transition-colors"
          >
            {tr.booking.bookAnother}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-center mb-8">
        <span className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-blue-50 text-blue-600">
          <CalendarCheck className="w-7 h-7" />
        </span>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900">
          {tr.booking.title}
        </h1>
        <p className="mt-2 text-slate-600">{tr.booking.subtitle}</p>
      </div>

      <div className="bg-white rounded-3xl border border-blue-100 shadow-sm p-6 sm:p-8 space-y-6">
        <div>
          <label htmlFor="hospital" className="block text-sm font-bold text-slate-700 mb-2">
            {tr.booking.hospital}
          </label>
          <select
            id="hospital"
            value={hospitalId}
            onChange={(e) => {
              setHospitalId(e.target.value);
              setDepartment('');
              setDoctorId('');
            }}
            className={fieldClass}
          >
            <option value="">{tr.booking.selectHospital}</option>
            {hospitals.map((h) => (
              <option key={h.id} value={h.id}>
                {h.name} — {h.city}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="department" className="block text-sm font-bold text-slate-700 mb-2">
            {tr.booking.department}
          </label>
          <select
            id="department"
            value={department}
            onChange={(e) => {
              setDepartment(e.target.value);
              setDoctorId('');
            }}
            disabled={!hospitalId}
            className={`${fieldClass} disabled:bg-slate-50 disabled:text-slate-400`}
          >
            <option value="">{tr.booking.selectDepartment}</option>
            {departments.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="doctor" className="block text-sm font-bold text-slate-700 mb-2">
            {tr.booking.doctor}
          </label>
          <select
            id="doctor"
            value={doctorId}
            onChange={(e) => setDoctorId(e.target.value)}
            disabled={!department}
            className={`${fieldClass} disabled:bg-slate-50 disabled:text-slate-400`}
          >
            <option value="">{tr.booking.selectDoctor}</option>
            {deptDoctors.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name} — {d.shift}
              </option>
            ))}
          </select>
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <div className="sm:col-span-2">
            <label htmlFor="pname" className="block text-sm font-bold text-slate-700 mb-2">
              {tr.booking.patientName}
            </label>
            <input
              id="pname"
              type="text"
              value={patientName}
              onChange={(e) => setPatientName(e.target.value)}
              className={fieldClass}
              placeholder="Ravi Kumar"
            />
          </div>
          <div>
            <label htmlFor="page" className="block text-sm font-bold text-slate-700 mb-2">
              {tr.booking.patientAge}
            </label>
            <input
              id="page"
              type="number"
              min={0}
              max={120}
              value={patientAge}
              onChange={(e) => setPatientAge(e.target.value)}
              className={fieldClass}
              placeholder="34"
            />
          </div>
        </div>

        <div>
          <label htmlFor="pphone" className="block text-sm font-bold text-slate-700 mb-2">
            {tr.booking.patientPhone}
          </label>
          <input
            id="pphone"
            type="tel"
            inputMode="numeric"
            value={patientPhone}
            onChange={(e) => setPatientPhone(e.target.value.replace(/[^\d]/g, '').slice(0, 10))}
            className={fieldClass}
            placeholder="9876543210"
          />
        </div>

        <div>
          <span className="block text-sm font-bold text-slate-700 mb-2">{tr.booking.slot}</span>
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
            {slots.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSlotTime(s)}
                className={`rounded-xl px-2 py-3 text-sm font-bold border-2 transition-colors focus:outline-none focus:ring-4 focus:ring-blue-200 ${
                  slotTime === s
                    ? 'bg-blue-600 border-blue-600 text-white'
                    : 'bg-white border-blue-100 text-blue-700 hover:border-blue-400'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <p className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm font-semibold text-red-700">
            {error}
          </p>
        )}

        <button
          onClick={handleBook}
          disabled={busy}
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-4 text-lg font-bold text-white shadow-lg shadow-blue-200 hover:bg-blue-700 transition-colors focus:outline-none focus:ring-4 focus:ring-blue-300 disabled:opacity-60"
        >
          <Ticket className="w-5 h-5" />
          {busy ? tr.booking.booking : tr.booking.confirm}
        </button>
      </div>
    </div>
  );
}
