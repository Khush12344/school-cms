/**
 * Static page content that rarely changes (admission steps, age rules,
 * documents checklist, facilities grid). Edit here to customise.
 * Age criteria and documents are SAMPLE content: confirm them against the
 * current Karnataka / CBSE orders before going live.
 */
import type { L10n } from "./constants";

export const ADMISSION_STEPS: ReadonlyArray<{ title: L10n; text: L10n }> = [
  {
    title: { en: "Send an enquiry", kn: "ವಿಚಾರಣೆ ಕಳುಹಿಸಿ" },
    text: {
      en: "Fill the 5-field enquiry form below or call / WhatsApp the school office.",
      kn: "ಕೆಳಗಿನ 5 ಮಾಹಿತಿಯ ವಿಚಾರಣಾ ಅರ್ಜಿ ತುಂಬಿ ಅಥವಾ ಶಾಲಾ ಕಚೇರಿಗೆ ಕರೆ / ವಾಟ್ಸಾಪ್ ಮಾಡಿ.",
    },
  },
  {
    title: { en: "Visit the campus", kn: "ಕ್ಯಾಂಪಸ್‌ಗೆ ಭೇಟಿ ನೀಡಿ" },
    text: {
      en: "Meet the principal, see the classrooms, labs and buses, and collect the admission form.",
      kn: "ಪ್ರಾಂಶುಪಾಲರನ್ನು ಭೇಟಿಯಾಗಿ, ತರಗತಿ, ಪ್ರಯೋಗಾಲಯ ಮತ್ತು ಬಸ್‌ಗಳನ್ನು ನೋಡಿ, ಪ್ರವೇಶ ಅರ್ಜಿ ಪಡೆಯಿರಿ.",
    },
  },
  {
    title: { en: "Interaction / entrance check", kn: "ಸಂವಾದ / ಪ್ರವೇಶ ಪರೀಕ್ಷೆ" },
    text: {
      en: "A friendly interaction for Nursery to Class 2; a simple written test for Class 3 and above.",
      kn: "ನರ್ಸರಿಯಿಂದ 2ನೇ ತರಗತಿಗೆ ಸ್ನೇಹಪರ ಸಂವಾದ; 3ನೇ ತರಗತಿ ಮತ್ತು ಮೇಲ್ಪಟ್ಟವರಿಗೆ ಸರಳ ಲಿಖಿತ ಪರೀಕ್ಷೆ.",
    },
  },
  {
    title: { en: "Submit documents and fee", kn: "ದಾಖಲೆಗಳು ಮತ್ತು ಶುಲ್ಕ ಸಲ್ಲಿಸಿ" },
    text: {
      en: "Submit the filled form with the documents listed below and pay the first-term fee at the office.",
      kn: "ಕೆಳಗಿನ ದಾಖಲೆಗಳೊಂದಿಗೆ ತುಂಬಿದ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ ಮತ್ತು ಮೊದಲ ಅವಧಿಯ ಶುಲ್ಕವನ್ನು ಕಚೇರಿಯಲ್ಲಿ ಪಾವತಿಸಿ.",
    },
  },
  {
    title: { en: "Admission confirmed", kn: "ಪ್ರವೇಶ ದೃಢೀಕರಣ" },
    text: {
      en: "Receive the admission number, book list, uniform details and bus route allotment.",
      kn: "ಪ್ರವೇಶ ಸಂಖ್ಯೆ, ಪುಸ್ತಕ ಪಟ್ಟಿ, ಸಮವಸ್ತ್ರ ವಿವರ ಮತ್ತು ಬಸ್ ಮಾರ್ಗ ಹಂಚಿಕೆ ಪಡೆಯಿರಿ.",
    },
  },
];

/** SAMPLE age criteria - verify against the latest government order every year. */
export const AGE_CRITERIA: ReadonlyArray<{ className: L10n; minAge: L10n }> = [
  { className: { en: "Nursery", kn: "ನರ್ಸರಿ" }, minAge: { en: "3 years", kn: "3 ವರ್ಷ" } },
  { className: { en: "LKG", kn: "ಎಲ್‌ಕೆಜಿ" }, minAge: { en: "4 years", kn: "4 ವರ್ಷ" } },
  { className: { en: "UKG", kn: "ಯುಕೆಜಿ" }, minAge: { en: "5 years", kn: "5 ವರ್ಷ" } },
  { className: { en: "Class 1", kn: "1ನೇ ತರಗತಿ" }, minAge: { en: "6 years", kn: "6 ವರ್ಷ" } },
  {
    className: { en: "Class 2 to Class 10", kn: "2 ರಿಂದ 10ನೇ ತರಗತಿ" },
    minAge: { en: "As per previous class TC", kn: "ಹಿಂದಿನ ತರಗತಿಯ ಟಿಸಿ ಪ್ರಕಾರ" },
  },
];

export const REQUIRED_DOCUMENTS: ReadonlyArray<L10n> = [
  { en: "Birth certificate (original and 1 photocopy)", kn: "ಜನನ ಪ್ರಮಾಣಪತ್ರ (ಮೂಲ ಮತ್ತು 1 ಪ್ರತಿ)" },
  { en: "Aadhaar card of the student and parents", kn: "ವಿದ್ಯಾರ್ಥಿ ಮತ್ತು ಪೋಷಕರ ಆಧಾರ್ ಕಾರ್ಡ್" },
  { en: "Transfer Certificate (TC) from previous school, Class 2 onwards", kn: "ಹಿಂದಿನ ಶಾಲೆಯ ವರ್ಗಾವಣೆ ಪ್ರಮಾಣಪತ್ರ (2ನೇ ತರಗತಿಯಿಂದ)" },
  { en: "Previous year marks card / progress report", kn: "ಹಿಂದಿನ ವರ್ಷದ ಅಂಕಪಟ್ಟಿ / ಪ್ರಗತಿ ಪತ್ರ" },
  { en: "Caste and income certificate (if applicable)", kn: "ಜಾತಿ ಮತ್ತು ಆದಾಯ ಪ್ರಮಾಣಪತ್ರ (ಅನ್ವಯವಾದರೆ)" },
  { en: "4 passport-size photos of the student", kn: "ವಿದ್ಯಾರ್ಥಿಯ 4 ಪಾಸ್‌ಪೋರ್ಟ್ ಅಳತೆಯ ಭಾವಚಿತ್ರಗಳು" },
  { en: "Student bank account passbook copy (for scholarships)", kn: "ವಿದ್ಯಾರ್ಥಿಯ ಬ್ಯಾಂಕ್ ಪಾಸ್‌ಬುಕ್ ಪ್ರತಿ (ವಿದ್ಯಾರ್ಥಿವೇತನಕ್ಕಾಗಿ)" },
];

export type FacilityIcon =
  | "smartclass"
  | "science"
  | "computer"
  | "library"
  | "playground"
  | "water"
  | "cctv"
  | "fire"
  | "bus"
  | "attendant";

export const FACILITIES: ReadonlyArray<{ icon: FacilityIcon; title: L10n; text: L10n }> = [
  {
    icon: "smartclass",
    title: { en: "Smart Classrooms", kn: "ಸ್ಮಾರ್ಟ್ ತರಗತಿಗಳು" },
    text: { en: "Digital boards and audio-visual lessons in every section.", kn: "ಪ್ರತಿ ವಿಭಾಗದಲ್ಲಿ ಡಿಜಿಟಲ್ ಬೋರ್ಡ್ ಮತ್ತು ದೃಶ್ಯ-ಶ್ರವ್ಯ ಪಾಠಗಳು." },
  },
  {
    icon: "science",
    title: { en: "Science Labs", kn: "ವಿಜ್ಞಾನ ಪ್ರಯೋಗಾಲಯ" },
    text: { en: "Physics, chemistry and biology practicals from Class 6.", kn: "6ನೇ ತರಗತಿಯಿಂದ ಭೌತ, ರಸಾಯನ ಮತ್ತು ಜೀವಶಾಸ್ತ್ರ ಪ್ರಯೋಗಗಳು." },
  },
  {
    icon: "computer",
    title: { en: "Computer Lab", kn: "ಕಂಪ್ಯೂಟರ್ ಪ್ರಯೋಗಾಲಯ" },
    text: { en: "One computer per student during lab periods, with internet.", kn: "ಪ್ರಯೋಗಾಲಯ ಅವಧಿಯಲ್ಲಿ ಪ್ರತಿ ವಿದ್ಯಾರ್ಥಿಗೆ ಒಂದು ಕಂಪ್ಯೂಟರ್, ಅಂತರ್ಜಾಲದೊಂದಿಗೆ." },
  },
  {
    icon: "library",
    title: { en: "Library", kn: "ಗ್ರಂಥಾಲಯ" },
    text: { en: "Kannada and English story books, reference books and newspapers.", kn: "ಕನ್ನಡ ಮತ್ತು ಇಂಗ್ಲಿಷ್ ಕಥಾ ಪುಸ್ತಕಗಳು, ಉಲ್ಲೇಖ ಗ್ರಂಥಗಳು ಮತ್ತು ದಿನಪತ್ರಿಕೆಗಳು." },
  },
  {
    icon: "playground",
    title: { en: "Playground", kn: "ಆಟದ ಮೈದಾನ" },
    text: { en: "Large ground for athletics, kabaddi, kho-kho and cricket.", kn: "ಅಥ್ಲೆಟಿಕ್ಸ್, ಕಬಡ್ಡಿ, ಖೋ-ಖೋ ಮತ್ತು ಕ್ರಿಕೆಟ್‌ಗಾಗಿ ವಿಶಾಲ ಮೈದಾನ." },
  },
  {
    icon: "water",
    title: { en: "RO Drinking Water", kn: "ಆರ್‌ಒ ಕುಡಿಯುವ ನೀರು" },
    text: { en: "Purified drinking water points on every floor.", kn: "ಪ್ರತಿ ಮಹಡಿಯಲ್ಲಿ ಶುದ್ಧೀಕರಿಸಿದ ಕುಡಿಯುವ ನೀರು." },
  },
  {
    icon: "cctv",
    title: { en: "Full-Campus CCTV", kn: "ಸಂಪೂರ್ಣ ಕ್ಯಾಂಪಸ್ ಸಿಸಿಟಿವಿ" },
    text: { en: "Gates, corridors and buses monitored by CCTV cameras.", kn: "ಗೇಟ್, ಕಾರಿಡಾರ್ ಮತ್ತು ಬಸ್‌ಗಳಲ್ಲಿ ಸಿಸಿಟಿವಿ ಕ್ಯಾಮೆರಾ ನಿಗಾ." },
  },
  {
    icon: "fire",
    title: { en: "Fire & Building Safety", kn: "ಅಗ್ನಿ ಮತ್ತು ಕಟ್ಟಡ ಸುರಕ್ಷತೆ" },
    text: { en: "Certified building, fire extinguishers and regular evacuation drills.", kn: "ಪ್ರಮಾಣೀಕೃತ ಕಟ್ಟಡ, ಅಗ್ನಿಶಾಮಕ ಉಪಕರಣಗಳು ಮತ್ತು ನಿಯಮಿತ ತುರ್ತು ಅಭ್ಯಾಸ." },
  },
  {
    icon: "bus",
    title: { en: "GPS School Buses", kn: "ಜಿಪಿಎಸ್ ಶಾಲಾ ಬಸ್‌ಗಳು" },
    text: { en: "Speed-governed buses with trained drivers on village routes.", kn: "ತರಬೇತಿ ಪಡೆದ ಚಾಲಕರೊಂದಿಗೆ ವೇಗ ನಿಯಂತ್ರಿತ ಬಸ್‌ಗಳು ಹಳ್ಳಿ ಮಾರ್ಗಗಳಲ್ಲಿ." },
  },
  {
    icon: "attendant",
    title: { en: "Female Attendants on Buses", kn: "ಬಸ್‌ಗಳಲ್ಲಿ ಮಹಿಳಾ ಸಹಾಯಕಿಯರು" },
    text: { en: "A lady attendant travels on every bus with the children.", kn: "ಪ್ರತಿ ಬಸ್‌ನಲ್ಲಿ ಮಕ್ಕಳೊಂದಿಗೆ ಮಹಿಳಾ ಸಹಾಯಕಿ ಪ್ರಯಾಣಿಸುತ್ತಾರೆ." },
  },
];
