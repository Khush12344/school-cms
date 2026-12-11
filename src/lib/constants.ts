/**
 * Shared option lists. Values match the Prisma enums in prisma/schema.prisma,
 * labels are bilingual (English / Kannada). Safe to import from client components.
 */

export type Lang = "en" | "kn";
export type L10n = { en: string; kn: string };

export function pick(lang: Lang, text: L10n): string {
  return lang === "kn" && text.kn ? text.kn : text.en;
}

// ------------------------------------------------------------------ classes
export const CLASS_OPTIONS: ReadonlyArray<{ value: string } & L10n> = [
  { value: "NURSERY", en: "Nursery", kn: "ನರ್ಸರಿ" },
  { value: "LKG", en: "LKG", kn: "ಎಲ್‌ಕೆಜಿ" },
  { value: "UKG", en: "UKG", kn: "ಯುಕೆಜಿ" },
  ...Array.from({ length: 10 }, (_, i) => ({
    value: String(i + 1),
    en: `Class ${i + 1}`,
    kn: `${i + 1}ನೇ ತರಗತಿ`,
  })),
  { value: "PUC1", en: "1st PUC", kn: "ಪ್ರಥಮ ಪಿಯುಸಿ" },
  { value: "PUC2", en: "2nd PUC", kn: "ದ್ವಿತೀಯ ಪಿಯುಸಿ" },
];

export const CLASS_VALUES = CLASS_OPTIONS.map((c) => c.value);

export function classLabel(value: string, lang: Lang = "en"): string {
  const found = CLASS_OPTIONS.find((c) => c.value === value);
  return found ? pick(lang, found) : value;
}

// ------------------------------------------------------------------ notices
export const NOTICE_CATEGORIES = ["HOLIDAY", "TRIP", "EXAM", "ADMISSION", "CIRCULAR"] as const;
export type NoticeCategoryValue = (typeof NOTICE_CATEGORIES)[number];

/** Short labels used in the admin form. */
export const NOTICE_CATEGORY_ADMIN_LABELS: Record<NoticeCategoryValue, string> = {
  HOLIDAY: "Holiday",
  TRIP: "School Trip",
  ADMISSION: "Admission",
  EXAM: "Exam",
  CIRCULAR: "Circular",
};

export function isNoticeCategory(value: unknown): value is NoticeCategoryValue {
  return typeof value === "string" && (NOTICE_CATEGORIES as readonly string[]).includes(value);
}

// ---------------------------------------------------------------- enquiries
export const ENQUIRY_STATUSES = ["NEW", "CALLED", "CAMPUS_VISITED", "ADMITTED", "CLOSED"] as const;
export type EnquiryStatusValue = (typeof ENQUIRY_STATUSES)[number];

export const ENQUIRY_STATUS_LABELS: Record<EnquiryStatusValue, string> = {
  NEW: "New",
  CALLED: "Called",
  CAMPUS_VISITED: "Campus Visited",
  ADMITTED: "Admitted",
  CLOSED: "Closed",
};

export function isEnquiryStatus(value: unknown): value is EnquiryStatusValue {
  return typeof value === "string" && (ENQUIRY_STATUSES as readonly string[]).includes(value);
}

// ------------------------------------------------------------------ gallery
export const ALBUM_CATEGORIES = ["CAMPUS", "ANNUAL_DAY", "SPORTS_DAY", "TRIPS", "FESTIVALS", "OTHER"] as const;
export type AlbumCategoryValue = (typeof ALBUM_CATEGORIES)[number];

export const ALBUM_CATEGORY_LABELS: Record<AlbumCategoryValue, L10n> = {
  CAMPUS: { en: "Campus & Labs", kn: "ಕ್ಯಾಂಪಸ್ ಮತ್ತು ಪ್ರಯೋಗಾಲಯ" },
  ANNUAL_DAY: { en: "Annual Day", kn: "ವಾರ್ಷಿಕೋತ್ಸವ" },
  SPORTS_DAY: { en: "Sports Day", kn: "ಕ್ರೀಡಾ ದಿನ" },
  TRIPS: { en: "Educational Trips", kn: "ಶೈಕ್ಷಣಿಕ ಪ್ರವಾಸ" },
  FESTIVALS: { en: "National Festivals", kn: "ರಾಷ್ಟ್ರೀಯ ಹಬ್ಬಗಳು" },
  OTHER: { en: "Other Events", kn: "ಇತರ ಕಾರ್ಯಕ್ರಮಗಳು" },
};

export function isAlbumCategory(value: unknown): value is AlbumCategoryValue {
  return typeof value === "string" && (ALBUM_CATEGORIES as readonly string[]).includes(value);
}

// ---------------------------------------------------------------- documents
export const DOCUMENT_SECTIONS = ["CERTIFICATES", "ACADEMIC", "GENERAL"] as const;
export type DocumentSectionValue = (typeof DOCUMENT_SECTIONS)[number];

export function isDocumentSection(value: unknown): value is DocumentSectionValue {
  return typeof value === "string" && (DOCUMENT_SECTIONS as readonly string[]).includes(value);
}

// ------------------------------------------------------------------ uploads
export const MAX_IMAGE_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB for images
export const MAX_PDF_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB for PDFs
export const MAX_UPLOAD_BYTES = MAX_PDF_UPLOAD_BYTES;
export const IMAGE_TARGET_BYTES = 400 * 1024; // compress photos below ~400 KB

export function maxUploadBytesForContentType(contentType: string): number {
  return contentType === "application/pdf" ? MAX_PDF_UPLOAD_BYTES : MAX_IMAGE_UPLOAD_BYTES;
}

export const UPLOAD_CONTENT_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "application/pdf": "pdf",
};

export const UPLOAD_FOLDERS = ["notices", "posters", "gallery", "toppers", "documents", "settings", "tc"] as const;
export type UploadFolder = (typeof UPLOAD_FOLDERS)[number];

export function isUploadFolder(value: unknown): value is UploadFolder {
  return typeof value === "string" && (UPLOAD_FOLDERS as readonly string[]).includes(value);
}
