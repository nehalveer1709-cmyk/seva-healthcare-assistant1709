export interface Hospital {
  id: string;
  name: string;
  city: string;
  opd_timings: string;
}

export interface Doctor {
  id: string;
  name: string;
  hospital_id: string;
  department: string;
  room: string;
  days: string;
  shift: string;
  available: boolean;
}

export interface Appointment {
  id: string;
  hospital_id: string;
  doctor_id: string | null;
  department: string;
  patient_name: string;
  patient_age: number | null;
  patient_phone: string | null;
  slot_date: string;
  slot_time: string;
  status: string;
  created_at: string;
}

export interface QueueToken {
  id: string;
  appointment_id: string;
  hospital_id: string;
  department: string;
  token_number: number;
  token_date: string;
  status: 'waiting' | 'serving' | 'done';
  created_at: string;
}
