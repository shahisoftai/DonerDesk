-- Phase 67: the typed facility registry. Additive; apply before the code ships.
ALTER TABLE "Organization" ADD COLUMN "facilityFieldsJson" JSONB NOT NULL DEFAULT '[]';
ALTER TABLE "Place" ADD COLUMN "attributesJson" JSONB;
