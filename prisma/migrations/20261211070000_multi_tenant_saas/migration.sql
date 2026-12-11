-- CreateTable School & RateLimitBucket
CREATE TABLE "public"."School" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "subdomain" TEXT NOT NULL,
    "customDomain" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "planExpiresAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "School_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "public"."RateLimitBucket" (
    "key" TEXT NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 1,
    "resetAt" TIMESTAMP(3) NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RateLimitBucket_pkey" PRIMARY KEY ("key")
);

CREATE UNIQUE INDEX "School_slug_key" ON "public"."School"("slug");
CREATE UNIQUE INDEX "School_subdomain_key" ON "public"."School"("subdomain");
CREATE UNIQUE INDEX "School_customDomain_key" ON "public"."School"("customDomain");
CREATE INDEX "RateLimitBucket_resetAt_idx" ON "public"."RateLimitBucket"("resetAt");

-- Seed default tenant for any pre-existing single-tenant rows
INSERT INTO "public"."School" ("id", "name", "slug", "subdomain", "isActive", "createdAt", "updatedAt")
SELECT
    'demo_school_default',
    COALESCE((SELECT "schoolName" FROM "public"."SchoolSettings" LIMIT 1), 'Nandagiri Vidya Niketan (Demo School)'),
    'demo',
    'demo',
    true,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
WHERE EXISTS (SELECT 1 FROM "public"."SchoolSettings")
   OR EXISTS (SELECT 1 FROM "public"."AdminUser")
   OR EXISTS (SELECT 1 FROM "public"."Notice")
ON CONFLICT ("slug") DO NOTHING;

-- DropIndex
DROP INDEX "public"."AdminUser_email_key";
DROP INDEX "public"."AdminUser_mobile_key";
DROP INDEX "public"."AdmissionEnquiry_classApplying_idx";
DROP INDEX "public"."AdmissionEnquiry_createdAt_idx";
DROP INDEX "public"."AdmissionEnquiry_status_idx";
DROP INDEX "public"."BoardResult_academicYear_idx";
DROP INDEX "public"."DisclosureDocument_section_idx";
DROP INDEX "public"."GalleryPhoto_albumId_idx";
DROP INDEX "public"."Notice_isPublished_category_noticeDate_idx";
DROP INDEX "public"."TransferCertificate_studentName_idx";
DROP INDEX "public"."TransferCertificate_tcNumber_key";

-- AlterTable: add schoolId backfilling existing rows to 'demo_school_default', then drop default
ALTER TABLE "public"."AdminUser" ADD COLUMN "schoolId" TEXT NOT NULL DEFAULT 'demo_school_default';
ALTER TABLE "public"."AdminUser" ALTER COLUMN "schoolId" DROP DEFAULT;

ALTER TABLE "public"."AdmissionEnquiry" ADD COLUMN "schoolId" TEXT NOT NULL DEFAULT 'demo_school_default';
ALTER TABLE "public"."AdmissionEnquiry" ALTER COLUMN "schoolId" DROP DEFAULT;

ALTER TABLE "public"."BoardResult" ADD COLUMN "schoolId" TEXT NOT NULL DEFAULT 'demo_school_default';
ALTER TABLE "public"."BoardResult" ALTER COLUMN "schoolId" DROP DEFAULT;

ALTER TABLE "public"."DisclosureDocument" ADD COLUMN "schoolId" TEXT NOT NULL DEFAULT 'demo_school_default';
ALTER TABLE "public"."DisclosureDocument" ALTER COLUMN "schoolId" DROP DEFAULT;

ALTER TABLE "public"."GalleryAlbum" ADD COLUMN "schoolId" TEXT NOT NULL DEFAULT 'demo_school_default';
ALTER TABLE "public"."GalleryAlbum" ALTER COLUMN "schoolId" DROP DEFAULT;

ALTER TABLE "public"."GalleryPhoto" ADD COLUMN "schoolId" TEXT NOT NULL DEFAULT 'demo_school_default';
ALTER TABLE "public"."GalleryPhoto" ALTER COLUMN "schoolId" DROP DEFAULT;

ALTER TABLE "public"."Notice" ADD COLUMN "schoolId" TEXT NOT NULL DEFAULT 'demo_school_default';
ALTER TABLE "public"."Notice" ALTER COLUMN "schoolId" DROP DEFAULT;

ALTER TABLE "public"."PosterBanner" ADD COLUMN "schoolId" TEXT NOT NULL DEFAULT 'demo_school_default';
ALTER TABLE "public"."PosterBanner" ALTER COLUMN "schoolId" DROP DEFAULT;

ALTER TABLE "public"."SchoolSettings" DROP CONSTRAINT "SchoolSettings_pkey",
ADD COLUMN "schoolId" TEXT NOT NULL DEFAULT 'demo_school_default',
ALTER COLUMN "id" DROP DEFAULT,
ALTER COLUMN "id" SET DATA TYPE TEXT,
ADD CONSTRAINT "SchoolSettings_pkey" PRIMARY KEY ("id");
ALTER TABLE "public"."SchoolSettings" ALTER COLUMN "schoolId" DROP DEFAULT;

ALTER TABLE "public"."Topper" ADD COLUMN "schoolId" TEXT NOT NULL DEFAULT 'demo_school_default';
ALTER TABLE "public"."Topper" ALTER COLUMN "schoolId" DROP DEFAULT;

ALTER TABLE "public"."TransferCertificate" ADD COLUMN "schoolId" TEXT NOT NULL DEFAULT 'demo_school_default';
ALTER TABLE "public"."TransferCertificate" ALTER COLUMN "schoolId" DROP DEFAULT;

ALTER TABLE "public"."TransportRoute" ADD COLUMN "schoolId" TEXT NOT NULL DEFAULT 'demo_school_default';
ALTER TABLE "public"."TransportRoute" ALTER COLUMN "schoolId" DROP DEFAULT;

-- CreateIndex
CREATE INDEX "AdminUser_schoolId_idx" ON "public"."AdminUser"("schoolId");
CREATE UNIQUE INDEX "AdminUser_schoolId_email_key" ON "public"."AdminUser"("schoolId", "email");
CREATE UNIQUE INDEX "AdminUser_schoolId_mobile_key" ON "public"."AdminUser"("schoolId", "mobile");
CREATE INDEX "AdmissionEnquiry_schoolId_status_createdAt_idx" ON "public"."AdmissionEnquiry"("schoolId", "status", "createdAt");
CREATE INDEX "AdmissionEnquiry_schoolId_classApplying_idx" ON "public"."AdmissionEnquiry"("schoolId", "classApplying");
CREATE INDEX "AdmissionEnquiry_schoolId_createdAt_idx" ON "public"."AdmissionEnquiry"("schoolId", "createdAt");
CREATE INDEX "BoardResult_schoolId_academicYear_idx" ON "public"."BoardResult"("schoolId", "academicYear");
CREATE INDEX "DisclosureDocument_schoolId_section_sortOrder_idx" ON "public"."DisclosureDocument"("schoolId", "section", "sortOrder");
CREATE INDEX "GalleryAlbum_schoolId_category_sortOrder_idx" ON "public"."GalleryAlbum"("schoolId", "category", "sortOrder");
CREATE INDEX "GalleryPhoto_schoolId_albumId_sortOrder_idx" ON "public"."GalleryPhoto"("schoolId", "albumId", "sortOrder");
CREATE INDEX "Notice_schoolId_isPublished_category_noticeDate_idx" ON "public"."Notice"("schoolId", "isPublished", "category", "noticeDate");
CREATE INDEX "Notice_schoolId_isPinned_noticeDate_idx" ON "public"."Notice"("schoolId", "isPinned", "noticeDate");
CREATE INDEX "PosterBanner_schoolId_isActive_updatedAt_idx" ON "public"."PosterBanner"("schoolId", "isActive", "updatedAt");
CREATE UNIQUE INDEX "SchoolSettings_schoolId_key" ON "public"."SchoolSettings"("schoolId");
CREATE INDEX "Topper_schoolId_academicYear_sortOrder_idx" ON "public"."Topper"("schoolId", "academicYear", "sortOrder");
CREATE INDEX "TransferCertificate_schoolId_studentName_idx" ON "public"."TransferCertificate"("schoolId", "studentName");
CREATE INDEX "TransferCertificate_schoolId_issuedOn_idx" ON "public"."TransferCertificate"("schoolId", "issuedOn");
CREATE UNIQUE INDEX "TransferCertificate_schoolId_tcNumber_key" ON "public"."TransferCertificate"("schoolId", "tcNumber");
CREATE INDEX "TransportRoute_schoolId_isActive_sortOrder_idx" ON "public"."TransportRoute"("schoolId", "isActive", "sortOrder");

-- AddForeignKey
ALTER TABLE "public"."SchoolSettings" ADD CONSTRAINT "SchoolSettings_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "public"."School"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "public"."Notice" ADD CONSTRAINT "Notice_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "public"."School"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "public"."PosterBanner" ADD CONSTRAINT "PosterBanner_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "public"."School"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "public"."AdmissionEnquiry" ADD CONSTRAINT "AdmissionEnquiry_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "public"."School"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "public"."BoardResult" ADD CONSTRAINT "BoardResult_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "public"."School"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "public"."Topper" ADD CONSTRAINT "Topper_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "public"."School"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "public"."TransportRoute" ADD CONSTRAINT "TransportRoute_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "public"."School"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "public"."DisclosureDocument" ADD CONSTRAINT "DisclosureDocument_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "public"."School"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "public"."TransferCertificate" ADD CONSTRAINT "TransferCertificate_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "public"."School"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "public"."GalleryAlbum" ADD CONSTRAINT "GalleryAlbum_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "public"."School"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "public"."GalleryPhoto" ADD CONSTRAINT "GalleryPhoto_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "public"."School"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "public"."AdminUser" ADD CONSTRAINT "AdminUser_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "public"."School"("id") ON DELETE CASCADE ON UPDATE CASCADE;
