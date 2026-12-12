-- CreateEnum
CREATE TYPE "StudyLevel" AS ENUM ('UNDERGRADUATE', 'GRADUATE', 'PHD', 'UNDECIDED');

-- CreateEnum
CREATE TYPE "StudyField" AS ENUM ('ENGINEERING', 'MEDICAL', 'COMPUTER_SCIENCE', 'BUSINESS', 'AGRICULTURE', 'OTHER');

-- CreateEnum
CREATE TYPE "MentorshipStatus" AS ENUM ('NEW', 'REVIEWING', 'CALL_BOOKED', 'MET', 'CLOSED');

-- CreateTable
CREATE TABLE "MentorshipRequest" (
    "id" TEXT NOT NULL,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "gpa" TEXT NOT NULL,
    "level" "StudyLevel" NOT NULL,
    "field" "StudyField" NOT NULL,
    "fieldOther" TEXT,
    "goals" TEXT,
    "status" "MentorshipStatus" NOT NULL DEFAULT 'NEW',
    "notes" TEXT,
    "forwardedAt" TIMESTAMP(3),
    "forwardError" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MentorshipRequest_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "MentorshipRequest_status_createdAt_idx" ON "MentorshipRequest"("status", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "MentorshipRequest_email_idx" ON "MentorshipRequest"("email");

-- Contact details and academic records. Same reasoning as the earlier RLS
-- migrations: close Supabase's Data API so the anon key can't read it.
ALTER TABLE "MentorshipRequest" ENABLE ROW LEVEL SECURITY;
