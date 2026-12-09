-- TutorBridge / TB-326. Number V23 assigned by Đính (09/12/2026, #326): the next free one on dev after V22.
-- Owned by the materials module (materials/source, TX07). Compatible with code on V22: no code before
-- V23 writes or reads material_versions (TX07 is built in #330), so the table is empty wherever V22 runs
-- and the NOT NULL columns below need no backfill.
SET search_path = tutorbridge, public;

-- What createMaterialUpload receives (UploadInput) and what uploadMaterialContent checks: the ticket's
-- expiry, the file name the tutor chose and the tutor's stated basis for sharing the file (UC10).
-- expires_at is at most 60 s after created_at (F04 TX07); uploadMaterialContent checks it when the PUT
-- arrives, not when the bytes are stored (Đính, 09/12/2026, #326). The app writes created_at and expires_at
-- together from its own Clock. created_at has no DEFAULT on purpose: a missing value fails NOT NULL at once
-- instead of mixing the database time with the app clock and breaking the 60 s check (review on #350).
ALTER TABLE material_versions
 ADD COLUMN created_at timestamptz NOT NULL,
 ADD COLUMN expires_at timestamptz NOT NULL,
 ADD COLUMN filename varchar(200) NOT NULL,
 ADD COLUMN permission_basis varchar(500) NOT NULL;

ALTER TABLE material_versions
 ADD CONSTRAINT material_versions_ticket_at_most_60s
  CHECK(expires_at > created_at AND expires_at <= created_at + interval '60 seconds'),
 ADD CONSTRAINT material_versions_filename_not_blank CHECK(length(trim(filename)) > 0),
 ADD CONSTRAINT material_versions_permission_basis_not_blank CHECK(length(trim(permission_basis)) > 0);
