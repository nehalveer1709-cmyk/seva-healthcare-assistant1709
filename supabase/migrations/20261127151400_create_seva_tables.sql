/*
# Create SEVA healthcare demo tables

1. New Tables
- `doctors` — sample doctor directory: name, hospital, department, room, days available, shift timings.
- `hospitals` — sample government hospital list with city and OPD timings.
- `appointments` — booked appointments: hospital, department, doctor, date, time slot, patient name/age/phone (demo data only), linked token.
- `queue_tokens` — tokens per hospital+department+date: token number, status (waiting/serving/done), linked appointment.
2. Security
- Enable RLS on all tables.
- Grant SELECT/INSERT/UPDATE to `anon` and `authenticated` — this is a no-sign-in demo app with intentionally shared, non-real sample data.
- Policies allow public read and insert/update of appointments and tokens; doctors/hospitals are read-only reference data.
3. Notes
- All patient data is fictional sample data for demonstration. No real patient information.
*/

CREATE TABLE IF NOT EXISTS hospitals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  city text NOT NULL,
  opd_timings text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS doctors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  hospital_id uuid NOT NULL REFERENCES hospitals(id) ON DELETE CASCADE,
  department text NOT NULL,
  room text NOT NULL,
  days text NOT NULL,
  shift text NOT NULL,
  available boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS appointments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  hospital_id uuid NOT NULL REFERENCES hospitals(id) ON DELETE CASCADE,
  doctor_id uuid REFERENCES doctors(id) ON DELETE SET NULL,
  department text NOT NULL,
  patient_name text NOT NULL,
  patient_age integer,
  patient_phone text,
  slot_date date NOT NULL DEFAULT CURRENT_DATE,
  slot_time text NOT NULL,
  status text NOT NULL DEFAULT 'confirmed',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS queue_tokens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  appointment_id uuid NOT NULL REFERENCES appointments(id) ON DELETE CASCADE,
  hospital_id uuid NOT NULL REFERENCES hospitals(id) ON DELETE CASCADE,
  department text NOT NULL,
  token_number integer NOT NULL,
  token_date date NOT NULL DEFAULT CURRENT_DATE,
  status text NOT NULL DEFAULT 'waiting',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE hospitals ENABLE ROW LEVEL SECURITY;
ALTER TABLE doctors ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE queue_tokens ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON hospitals, doctors TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON appointments, queue_tokens TO anon, authenticated;

DROP POLICY IF EXISTS "Public read hospitals" ON hospitals;
CREATE POLICY "Public read hospitals" ON hospitals FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public read doctors" ON doctors;
CREATE POLICY "Public read doctors" ON doctors FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public read appointments" ON appointments;
CREATE POLICY "Public read appointments" ON appointments FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public insert appointments" ON appointments;
CREATE POLICY "Public insert appointments" ON appointments FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Public update appointments" ON appointments;
CREATE POLICY "Public update appointments" ON appointments FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public read tokens" ON queue_tokens;
CREATE POLICY "Public read tokens" ON queue_tokens FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public insert tokens" ON queue_tokens;
CREATE POLICY "Public insert tokens" ON queue_tokens FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Public update tokens" ON queue_tokens;
CREATE POLICY "Public update tokens" ON queue_tokens FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
