-- Add external-feed fields to Job (e.g. Greenhouse board ingestion)
ALTER TABLE "Job" ADD COLUMN "externalId" TEXT;
ALTER TABLE "Job" ADD COLUMN "boardToken" TEXT;
CREATE UNIQUE INDEX "Job_externalId_key" ON "Job"("externalId");
