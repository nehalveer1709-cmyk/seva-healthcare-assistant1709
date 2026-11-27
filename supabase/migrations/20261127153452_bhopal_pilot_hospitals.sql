/*
# Align sample hospitals with Bhopal pilot

1. Modified Tables (data only, no schema changes)
- `hospitals`: renames the three sample hospitals to government hospitals in Bhopal, Madhya Pradesh, and sets every city to 'Bhopal' to match the pilot phase scope.
  - 'District General Hospital' (New Delhi) -> 'Hamidia Hospital' (Bhopal)
  - 'Civil Hospital' (Pune) -> 'Sultania Zanana Hospital' (Bhopal)
  - 'Govt. Medical College Hospital' (Lucknow) -> 'Gandhi Medical College Hospital' (Bhopal)
2. Notes
- Existing appointments and queue tokens reference hospitals by id, so renaming causes no data loss.
- All data remains fictional sample data for the demonstration app.
*/

UPDATE hospitals
SET name = 'Hamidia Hospital', city = 'Bhopal', opd_timings = 'Mon-Sat, 9:00 AM - 2:00 PM'
WHERE name = 'District General Hospital';

UPDATE hospitals
SET name = 'Sultania Zanana Hospital', city = 'Bhopal', opd_timings = 'Mon-Sat, 8:00 AM - 1:00 PM'
WHERE name = 'Civil Hospital';

UPDATE hospitals
SET name = 'Gandhi Medical College Hospital', city = 'Bhopal', opd_timings = 'Mon-Sat, 9:00 AM - 3:00 PM'
WHERE name = 'Govt. Medical College Hospital';

UPDATE hospitals SET city = 'Bhopal' WHERE city <> 'Bhopal';
