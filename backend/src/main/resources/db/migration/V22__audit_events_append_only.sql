-- TutorBridge / TB-248. Đính decided on 26/11/2026 (#248, answering Huy on #23), to land after the M7
-- acceptance: the runtime account may add audit rows but never change or remove them, so the database
-- itself keeps the record whatever the code does. Number V22: the next free one on dev (01/12/2026); the
-- reviewer confirms it.
-- Compatible with code on V21: nothing in the app updates or deletes audit_events (AuditEvents only
-- inserts; RetentionCleanup removes receipts and outbox events, and V6 dropped the foreign keys to
-- receipts, so that cleanup never touches an audit row).
SET search_path = tutorbridge, public;

REVOKE UPDATE, DELETE ON audit_events FROM tutorbridge_app;
