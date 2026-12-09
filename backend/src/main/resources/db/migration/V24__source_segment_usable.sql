-- TutorBridge / TB-352. Number V24 assigned by Đính (09/12/2026, #352): the next free one after V23 (#326).
-- Owned by the materials module (materials/source, TX08). AC-UC10-02: the owning tutor marks a wrongly
-- extracted segment as not used. Compatible with code on V23: no code writes source_segments yet (extraction
-- is built in #331), and a constant default adds the column without rewriting the table; existing segments
-- stay usable.
SET search_path = tutorbridge, public;

ALTER TABLE source_segments ADD COLUMN usable boolean NOT NULL DEFAULT true;
