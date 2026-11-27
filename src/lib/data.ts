import { supabase } from './supabase';
import type { Appointment, Doctor, Hospital, QueueToken } from './types';

export async function fetchHospitals(): Promise<Hospital[]> {
  const { data, error } = await supabase.from('hospitals').select('*').order('name');
  if (error) throw error;
  return data ?? [];
}

export async function fetchDoctors(): Promise<Doctor[]> {
  const { data, error } = await supabase.from('doctors').select('*').order('name');
  if (error) throw error;
  return data ?? [];
}

export async function fetchAppointments(): Promise<Appointment[]> {
  const { data, error } = await supabase
    .from('appointments')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function fetchTokens(): Promise<QueueToken[]> {
  const { data, error } = await supabase
    .from('queue_tokens')
    .select('*')
    .order('token_number', { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export function todayDate(): string {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
}

export interface BookAppointmentInput {
  hospital_id: string;
  doctor_id: string | null;
  department: string;
  patient_name: string;
  patient_age: number | null;
  patient_phone: string;
  slot_time: string;
}

export interface BookAppointmentResult {
  appointment: Appointment;
  token: QueueToken;
}

export async function bookAppointment(
  input: BookAppointmentInput
): Promise<BookAppointmentResult> {
  const { data: appointment, error: apptError } = await supabase
    .from('appointments')
    .insert({ ...input, slot_date: todayDate(), status: 'confirmed' })
    .select()
    .single();
  if (apptError) throw apptError;

  const { data: maxRow, error: maxError } = await supabase
    .from('queue_tokens')
    .select('token_number')
    .eq('hospital_id', input.hospital_id)
    .eq('department', input.department)
    .eq('token_date', todayDate())
    .order('token_number', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (maxError) throw maxError;

  const nextToken = (maxRow?.token_number ?? 0) + 1;

  const { data: token, error: tokenError } = await supabase
    .from('queue_tokens')
    .insert({
      appointment_id: appointment.id,
      hospital_id: input.hospital_id,
      department: input.department,
      token_number: nextToken,
      token_date: todayDate(),
      status: 'waiting',
    })
    .select()
    .single();
  if (tokenError) throw tokenError;

  return { appointment, token };
}

export async function callNextToken(
  hospital_id: string,
  department: string
): Promise<QueueToken | null> {
  const today = todayDate();
  const { data: tokens, error } = await supabase
    .from('queue_tokens')
    .select('*')
    .eq('hospital_id', hospital_id)
    .eq('department', department)
    .eq('token_date', today)
    .order('token_number', { ascending: true });
  if (error) throw error;

  const rows = tokens ?? [];
  const current = rows.find((tk) => tk.status === 'serving');
  if (current) {
    const { error: doneError } = await supabase
      .from('queue_tokens')
      .update({ status: 'done' })
      .eq('id', current.id);
    if (doneError) throw doneError;
  }

  const next = rows.find((tk) => tk.status === 'waiting');
  if (!next) return null;

  const { data: updated, error: updateError } = await supabase
    .from('queue_tokens')
    .update({ status: 'serving' })
    .eq('id', next.id)
    .select()
    .single();
  if (updateError) throw updateError;
  return updated;
}

export async function completeToken(id: string): Promise<void> {
  const { error } = await supabase.from('queue_tokens').update({ status: 'done' }).eq('id', id);
  if (error) throw error;
}

export function slotTimesFor(shift: string): string[] {
  if (shift.includes('8:00')) {
    return ['08:00 AM', '08:20 AM', '08:40 AM', '09:00 AM', '09:20 AM', '09:40 AM', '10:00 AM'];
  }
  if (shift.includes('11:00')) {
    return ['11:00 AM', '11:20 AM', '11:40 AM', '12:00 PM', '12:20 PM', '12:40 PM', '01:00 PM'];
  }
  return ['09:00 AM', '09:20 AM', '09:40 AM', '10:00 AM', '10:20 AM', '10:40 AM', '11:00 AM'];
}
