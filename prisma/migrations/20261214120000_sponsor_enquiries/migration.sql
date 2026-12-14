-- CreateEnum
CREATE TYPE "SponsorStatus" AS ENUM ('NEW', 'REVIEWING', 'IN_TALKS', 'AGREED', 'DECLINED');

-- CreateTable
CREATE TABLE "SponsorEnquiry" (
    "id" TEXT NOT NULL,
    "firstName" TEXT,
    "lastName" TEXT,
    "company" TEXT,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "social" TEXT,
    "remarks" TEXT,
    "status" "SponsorStatus" NOT NULL DEFAULT 'NEW',
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SponsorEnquiry_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "SponsorEnquiry_status_createdAt_idx" ON "SponsorEnquiry"("status", "createdAt" DESC);

-- Holds the sender's contact details. Same reasoning as the earlier RLS
-- migrations: close Supabase's Data API so the anon key can't read it.
-- Prisma connects as the table owner and bypasses RLS.
ALTER TABLE "SponsorEnquiry" ENABLE ROW LEVEL SECURITY;
