-- CreateEnum
CREATE TYPE "SuggestionStatus" AS ENUM ('NEW', 'REVIEWING', 'CONTACTED', 'BOOKED', 'DECLINED');

-- CreateTable
CREATE TABLE "GuestSuggestion" (
    "id" TEXT NOT NULL,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "email" TEXT,
    "phone" TEXT,
    "linkedin" TEXT,
    "otherSocial" TEXT,
    "about" TEXT NOT NULL,
    "status" "SuggestionStatus" NOT NULL DEFAULT 'NEW',
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GuestSuggestion_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "GuestSuggestion_status_createdAt_idx" ON "GuestSuggestion"("status", "createdAt" DESC);

-- This table holds a third party's contact details. Same reasoning as the
-- earlier RLS migration: close Supabase's Data API so the anon key can't read
-- it. Prisma connects as the table owner and bypasses RLS.
ALTER TABLE "GuestSuggestion" ENABLE ROW LEVEL SECURITY;
