-- CreateEnum
CREATE TYPE "public"."BoardType" AS ENUM ('CBSE', 'STATE_BOARD');

-- CreateEnum
CREATE TYPE "public"."NoticeCategory" AS ENUM ('HOLIDAY', 'TRIP', 'EXAM', 'ADMISSION', 'CIRCULAR');

-- CreateEnum
CREATE TYPE "public"."EnquiryStatus" AS ENUM ('NEW', 'CALLED', 'CAMPUS_VISITED', 'ADMITTED', 'CLOSED');

-- CreateEnum
CREATE TYPE "public"."DocumentSection" AS ENUM ('CERTIFICATES', 'ACADEMIC', 'GENERAL');

-- CreateEnum
CREATE TYPE "public"."AlbumCategory" AS ENUM ('CAMPUS', 'ANNUAL_DAY', 'SPORTS_DAY', 'TRIPS', 'FESTIVALS', 'OTHER');

-- CreateTable
CREATE TABLE "public"."SchoolSettings" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "schoolName" TEXT NOT NULL,
    "schoolNameKn" TEXT NOT NULL DEFAULT '',
    "tagline" TEXT NOT NULL DEFAULT '',
    "taglineKn" TEXT NOT NULL DEFAULT '',
    "boardType" "public"."BoardType" NOT NULL DEFAULT 'CBSE',
    "affiliationNo" TEXT NOT NULL DEFAULT '',
    "schoolCode" TEXT NOT NULL DEFAULT '',
    "udiseCode" TEXT NOT NULL DEFAULT '',
    "establishedYear" INTEGER NOT NULL DEFAULT 2000,
    "logoUrl" TEXT NOT NULL DEFAULT '',
    "heroImageUrl" TEXT NOT NULL DEFAULT '',
    "heroHeadline" TEXT NOT NULL DEFAULT '',
    "heroHeadlineKn" TEXT NOT NULL DEFAULT '',
    "heroSubheadline" TEXT NOT NULL DEFAULT '',
    "heroSubheadlineKn" TEXT NOT NULL DEFAULT '',
    "facultyCount" INTEGER NOT NULL DEFAULT 0,
    "admissionYear" TEXT NOT NULL DEFAULT '',
    "admissionFormUrl" TEXT NOT NULL DEFAULT '',
    "principalName" TEXT NOT NULL DEFAULT '',
    "principalQualification" TEXT NOT NULL DEFAULT '',
    "principalPhotoUrl" TEXT NOT NULL DEFAULT '',
    "principalMessage" TEXT NOT NULL DEFAULT '',
    "officePhone" TEXT NOT NULL DEFAULT '',
    "principalPhone" TEXT NOT NULL DEFAULT '',
    "whatsappNumber" TEXT NOT NULL DEFAULT '',
    "email" TEXT NOT NULL DEFAULT '',
    "address" TEXT NOT NULL DEFAULT '',
    "pinCode" TEXT NOT NULL DEFAULT '',
    "mapEmbedUrl" TEXT NOT NULL DEFAULT '',
    "officeHours" TEXT NOT NULL DEFAULT '',
    "tickerText" TEXT NOT NULL DEFAULT '',
    "tickerEnabled" BOOLEAN NOT NULL DEFAULT false,
    "totalTeachers" INTEGER NOT NULL DEFAULT 0,
    "pgtCount" INTEGER NOT NULL DEFAULT 0,
    "tgtCount" INTEGER NOT NULL DEFAULT 0,
    "prtCount" INTEGER NOT NULL DEFAULT 0,
    "teacherSectionRatio" TEXT NOT NULL DEFAULT '',
    "specialEducator" TEXT NOT NULL DEFAULT '',
    "counsellor" TEXT NOT NULL DEFAULT '',
    "campusAreaSqm" INTEGER NOT NULL DEFAULT 0,
    "classroomsCount" INTEGER NOT NULL DEFAULT 0,
    "classroomSizeSqm" TEXT NOT NULL DEFAULT '',
    "labsCount" INTEGER NOT NULL DEFAULT 0,
    "labSizeSqm" TEXT NOT NULL DEFAULT '',
    "internetFacility" BOOLEAN NOT NULL DEFAULT false,
    "boysToilets" INTEGER NOT NULL DEFAULT 0,
    "girlsToilets" INTEGER NOT NULL DEFAULT 0,
    "inspectionVideoUrl" TEXT NOT NULL DEFAULT '',
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SchoolSettings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Notice" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "body" TEXT NOT NULL DEFAULT '',
    "category" "public"."NoticeCategory" NOT NULL DEFAULT 'CIRCULAR',
    "attachmentUrl" TEXT NOT NULL DEFAULT '',
    "attachmentName" TEXT NOT NULL DEFAULT '',
    "attachmentKind" TEXT NOT NULL DEFAULT '',
    "isPinned" BOOLEAN NOT NULL DEFAULT false,
    "isPublished" BOOLEAN NOT NULL DEFAULT true,
    "noticeDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Notice_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."PosterBanner" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "imageUrl" TEXT NOT NULL DEFAULT '',
    "ctaText" TEXT NOT NULL DEFAULT 'Apply Online',
    "isActive" BOOLEAN NOT NULL DEFAULT false,
    "expiresAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PosterBanner_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."AdmissionEnquiry" (
    "id" TEXT NOT NULL,
    "studentName" TEXT NOT NULL,
    "classApplying" TEXT NOT NULL,
    "parentName" TEXT NOT NULL,
    "mobile" TEXT NOT NULL,
    "locality" TEXT NOT NULL,
    "status" "public"."EnquiryStatus" NOT NULL DEFAULT 'NEW',
    "notes" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AdmissionEnquiry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."BoardResult" (
    "id" TEXT NOT NULL,
    "academicYear" TEXT NOT NULL,
    "examLabel" TEXT NOT NULL,
    "appeared" INTEGER NOT NULL DEFAULT 0,
    "passed" INTEGER NOT NULL DEFAULT 0,
    "distinctions" INTEGER NOT NULL DEFAULT 0,
    "passPercent" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BoardResult_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Topper" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "examLabel" TEXT NOT NULL,
    "academicYear" TEXT NOT NULL,
    "percentage" DOUBLE PRECISION NOT NULL,
    "photoUrl" TEXT NOT NULL DEFAULT '',
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Topper_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."TransportRoute" (
    "id" TEXT NOT NULL,
    "routeNumber" TEXT NOT NULL,
    "routeName" TEXT NOT NULL DEFAULT '',
    "villages" TEXT NOT NULL,
    "pickupTimes" TEXT NOT NULL,
    "busNumber" TEXT NOT NULL DEFAULT '',
    "hasFemaleAttendant" BOOLEAN NOT NULL DEFAULT true,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TransportRoute_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."DisclosureDocument" (
    "id" TEXT NOT NULL,
    "section" "public"."DocumentSection" NOT NULL,
    "title" TEXT NOT NULL,
    "fileUrl" TEXT NOT NULL DEFAULT '',
    "issuedOn" TIMESTAMP(3),
    "validUntil" TIMESTAMP(3),
    "showInDownloads" BOOLEAN NOT NULL DEFAULT false,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DisclosureDocument_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."TransferCertificate" (
    "id" TEXT NOT NULL,
    "tcNumber" TEXT NOT NULL,
    "studentName" TEXT NOT NULL,
    "admissionNo" TEXT NOT NULL DEFAULT '',
    "className" TEXT NOT NULL DEFAULT '',
    "issuedOn" TIMESTAMP(3) NOT NULL,
    "fileUrl" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TransferCertificate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."GalleryAlbum" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "category" "public"."AlbumCategory" NOT NULL DEFAULT 'OTHER',
    "description" TEXT NOT NULL DEFAULT '',
    "coverUrl" TEXT NOT NULL DEFAULT '',
    "eventDate" TIMESTAMP(3),
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GalleryAlbum_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."GalleryPhoto" (
    "id" TEXT NOT NULL,
    "albumId" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "caption" TEXT NOT NULL DEFAULT '',
    "width" INTEGER NOT NULL DEFAULT 0,
    "height" INTEGER NOT NULL DEFAULT 0,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GalleryPhoto_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."AdminUser" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "mobile" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "sessionVersion" INTEGER NOT NULL DEFAULT 1,
    "lastLoginAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AdminUser_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Notice_isPublished_category_noticeDate_idx" ON "public"."Notice"("isPublished", "category", "noticeDate");

-- CreateIndex
CREATE INDEX "AdmissionEnquiry_status_idx" ON "public"."AdmissionEnquiry"("status");

-- CreateIndex
CREATE INDEX "AdmissionEnquiry_classApplying_idx" ON "public"."AdmissionEnquiry"("classApplying");

-- CreateIndex
CREATE INDEX "AdmissionEnquiry_createdAt_idx" ON "public"."AdmissionEnquiry"("createdAt");

-- CreateIndex
CREATE INDEX "BoardResult_academicYear_idx" ON "public"."BoardResult"("academicYear");

-- CreateIndex
CREATE INDEX "DisclosureDocument_section_idx" ON "public"."DisclosureDocument"("section");

-- CreateIndex
CREATE UNIQUE INDEX "TransferCertificate_tcNumber_key" ON "public"."TransferCertificate"("tcNumber");

-- CreateIndex
CREATE INDEX "TransferCertificate_studentName_idx" ON "public"."TransferCertificate"("studentName");

-- CreateIndex
CREATE INDEX "GalleryPhoto_albumId_idx" ON "public"."GalleryPhoto"("albumId");

-- CreateIndex
CREATE UNIQUE INDEX "AdminUser_email_key" ON "public"."AdminUser"("email");

-- CreateIndex
CREATE UNIQUE INDEX "AdminUser_mobile_key" ON "public"."AdminUser"("mobile");

-- AddForeignKey
ALTER TABLE "public"."GalleryPhoto" ADD CONSTRAINT "GalleryPhoto_albumId_fkey" FOREIGN KEY ("albumId") REFERENCES "public"."GalleryAlbum"("id") ON DELETE CASCADE ON UPDATE CASCADE;
