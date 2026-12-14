-- Phase 74.8: an API key may stop working after some days unused (null = never).
ALTER TABLE "ApiKey" ADD COLUMN "idleDays" INTEGER;
