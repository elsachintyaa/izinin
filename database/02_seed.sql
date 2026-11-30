-- IZININ · data demo (impor setelah 01_schema.sql). Akun login dibuat lewat `npm run db:hr` dan undangan.
SET NAMES utf8mb4;
SET time_zone = '+00:00';

INSERT INTO companies (id, name, company_code, settings)
VALUES ('11111111-1111-1111-1111-111111111111', 'PT Demo IZININ', 'demo-izinin', JSON_OBJECT('count_weekends', false));

INSERT INTO departments (id, company_id, name) VALUES
  (UUID(), '11111111-1111-1111-1111-111111111111', 'Sistem Digital'),
  (UUID(), '11111111-1111-1111-1111-111111111111', 'Desain'),
  (UUID(), '11111111-1111-1111-1111-111111111111', 'Operasional');

INSERT INTO leave_types (id, company_id, name, description, requires_document) VALUES
  (UUID(), '11111111-1111-1111-1111-111111111111', 'Cuti', 'Izin cuti', 0),
  (UUID(), '11111111-1111-1111-1111-111111111111', 'Sakit', 'Izin sakit (dokumen dokter opsional)', 0),
  (UUID(), '11111111-1111-1111-1111-111111111111', 'Keperluan Lainnya', 'Izin untuk keperluan lain', 0);

INSERT INTO company_holidays (id, company_id, holiday_date, name) VALUES
  (UUID(), '11111111-1111-1111-1111-111111111111', '2026-12-25', 'Hari Raya Natal'),
  (UUID(), '11111111-1111-1111-1111-111111111111', '2027-01-01', 'Tahun Baru');
