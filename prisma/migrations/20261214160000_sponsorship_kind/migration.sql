-- CreateEnum
CREATE TYPE "SponsorshipKind" AS ENUM ('EPISODE', 'SERIES', 'MENTION', 'UNDECIDED', 'OTHER');

-- AlterTable. Both nullable: enquiries taken before this field existed have
-- no answer to give, and backfilling one would invent an intention the
-- sender never stated.
ALTER TABLE "SponsorEnquiry" ADD COLUMN "kind" "SponsorshipKind";
ALTER TABLE "SponsorEnquiry" ADD COLUMN "kindOther" TEXT;
