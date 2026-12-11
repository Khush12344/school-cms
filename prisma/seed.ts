/**
 * Demo seed for a FICTIONAL district school ("Nandagiri Vidya Niketan").
 * Every name, code and phone number below is sample content - replace it
 * from the admin panel before going live. Phone numbers are deliberately
 * all-zero placeholders so they can never reach a real person.
 *
 * Run with:  npm run db:seed   (or: npx prisma db seed)
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const DAY = 24 * 60 * 60 * 1000;
const daysFromNow = (n: number) => new Date(Date.now() + n * DAY);

async function main() {
  // ------------------------------------------------------------------ school
  const school = await prisma.school.upsert({
    where: { slug: "demo" },
    update: {
      name: "Nandagiri Vidya Niketan (Demo School)",
      subdomain: "demo",
      isActive: true,
    },
    create: {
      name: "Nandagiri Vidya Niketan (Demo School)",
      slug: "demo",
      subdomain: "demo",
      isActive: true,
    },
  });
  const schoolId = school.id;

  // ---------------------------------------------------------------- settings
  const settingsData = {
    schoolName: "Nandagiri Vidya Niketan (Demo School)",
    schoolNameKn: "ನಂದಗಿರಿ ವಿದ್ಯಾ ನಿಕೇತನ (ಮಾದರಿ ಶಾಲೆ)",
    tagline: "Quality English-medium education for rural families since 1998",
    taglineKn: "1998 ರಿಂದ ಗ್ರಾಮೀಣ ಕುಟುಂಬಗಳಿಗೆ ಗುಣಮಟ್ಟದ ಆಂಗ್ಲ ಮಾಧ್ಯಮ ಶಿಕ್ಷಣ",
    boardType: "CBSE" as const,
    affiliationNo: "0000000 (Sample)",
    schoolCode: "00000 (Sample)",
    udiseCode: "00000000000 (Sample)",
    establishedYear: 1998,
    logoUrl: "/samples/logo.svg",
    heroImageUrl: "/samples/hero-campus.svg",
    heroHeadline: "A safe, caring school where every child learns with confidence",
    heroHeadlineKn: "ಪ್ರತಿ ಮಗು ಆತ್ಮವಿಶ್ವಾಸದಿಂದ ಕಲಿಯುವ ಸುರಕ್ಷಿತ ಮತ್ತು ಕಾಳಜಿಯ ಶಾಲೆ",
    heroSubheadline: "Nursery to Class 10 | Smart classrooms | Science and computer labs | Bus service to 20+ villages",
    heroSubheadlineKn: "ನರ್ಸರಿಯಿಂದ 10ನೇ ತರಗತಿ | ಸ್ಮಾರ್ಟ್ ತರಗತಿಗಳು | ವಿಜ್ಞಾನ ಮತ್ತು ಕಂಪ್ಯೂಟರ್ ಪ್ರಯೋಗಾಲಯ | 20ಕ್ಕೂ ಹೆಚ್ಚು ಹಳ್ಳಿಗಳಿಗೆ ಬಸ್ ಸೇವೆ",
    facultyCount: 38,
    admissionYear: "2026-27",
    admissionFormUrl: "/samples/sample-admission-form.pdf",
    principalName: "Smt. Principal Name (Sample)",
    principalQualification: "M.Sc., B.Ed. (Sample)",
    principalPhotoUrl: "/samples/principal.svg",
    principalMessage:
      "Dear parents, our school was started to bring city-level education to the children of our villages. " +
      "We focus on strong basics, good values and regular communication with families. " +
      "Please visit the campus any working day - our doors are always open to you.\n\n" +
      "(Sample message - replace it from Admin > Settings.)",
    officePhone: "+91 90196 66787",
    principalPhone: "+91 90196 66787",
    whatsappNumber: "+91 90196 66787",
    email: "khushwnathkarthik@gmail.com",
    address: "Near Bus Stand, Nandagiri Main Road, Nandagiri Taluk, Demo District, Karnataka",
    pinCode: "000000",
    mapEmbedUrl: "https://www.google.com/maps?q=Karnataka,+India&z=7&output=embed",
    officeHours: "Mon - Sat: 9:00 AM - 4:30 PM (2nd Saturday holiday)",
    tickerText:
      "Admissions Open 2026-27 (Nursery to Class 10) | Tomorrow holiday on account of local festival | Bus fee for Term 2 due by 15th",
    tickerEnabled: true,
    totalTeachers: 38,
    pgtCount: 0,
    tgtCount: 14,
    prtCount: 20,
    teacherSectionRatio: "1.5 : 1",
    specialEducator: "1 (Sample)",
    counsellor: "1 Counsellor and Wellness Teacher (Sample)",
    campusAreaSqm: 12140,
    classroomsCount: 26,
    classroomSizeSqm: "48 sq. m. each",
    labsCount: 4,
    labSizeSqm: "Science 2 x 60 sq. m., Computer 1 x 55 sq. m., Maths 1 x 48 sq. m.",
    internetFacility: true,
    boysToilets: 18,
    girlsToilets: 20,
    inspectionVideoUrl: "https://www.youtube.com/",
  };
  await prisma.schoolSettings.upsert({
    where: { schoolId },
    update: settingsData,
    create: { schoolId, ...settingsData },
  });

  // ------------------------------------------------------- clear demo tables for this school
  await prisma.$transaction([
    prisma.galleryPhoto.deleteMany({ where: { schoolId } }),
    prisma.galleryAlbum.deleteMany({ where: { schoolId } }),
    prisma.notice.deleteMany({ where: { schoolId } }),
    prisma.posterBanner.deleteMany({ where: { schoolId } }),
    prisma.admissionEnquiry.deleteMany({ where: { schoolId } }),
    prisma.boardResult.deleteMany({ where: { schoolId } }),
    prisma.topper.deleteMany({ where: { schoolId } }),
    prisma.transportRoute.deleteMany({ where: { schoolId } }),
    prisma.disclosureDocument.deleteMany({ where: { schoolId } }),
    prisma.transferCertificate.deleteMany({ where: { schoolId } }),
  ]);

  // ----------------------------------------------------------------- notices
  await prisma.notice.createMany({
    data: [
      {
        schoolId,
        title: "Holiday Notice - Friday (Local Festival)",
        body:
          "The school will remain closed on Friday on account of the local village festival. " +
          "Classes and school buses will run as usual from Saturday.\n\n(Sample notice)",
        category: "HOLIDAY",
        attachmentUrl: "/samples/sample-holiday-notice.pdf",
        attachmentName: "holiday-notice.pdf",
        attachmentKind: "pdf",
        isPinned: true,
        noticeDate: daysFromNow(-1),
      },
      {
        schoolId,
        title: "Class 8-10 Educational Trip Circular",
        body:
          "A one-day educational trip to a science centre and heritage site is planned for Classes 8 to 10. " +
          "Please send the signed consent slip and trip fee to the class teacher by Monday. " +
          "Students must wear school uniform and carry lunch and water.\n\n(Sample circular)",
        category: "TRIP",
        attachmentUrl: "/samples/sample-trip-circular.pdf",
        attachmentName: "trip-circular.pdf",
        attachmentKind: "pdf",
        noticeDate: daysFromNow(-3),
      },
      {
        schoolId,
        title: "Mid-Term Examination Timetable - Classes 1 to 10",
        body: "Mid-term examinations begin next month. The detailed timetable is attached. (Sample)",
        category: "EXAM",
        attachmentUrl: "/samples/sample-document.pdf",
        attachmentName: "exam-timetable.pdf",
        attachmentKind: "pdf",
        noticeDate: daysFromNow(-6),
      },
      {
        schoolId,
        title: "Admissions Open for 2026-27",
        body:
          "Admissions are open for Nursery to Class 10. Parents can submit an enquiry online or visit the school office " +
          "between 9:00 AM and 4:00 PM. (Sample)",
        category: "ADMISSION",
        noticeDate: daysFromNow(-8),
      },
      {
        schoolId,
        title: "ಪೋಷಕರ ಸಭೆ - ಶನಿವಾರ ಬೆಳಿಗ್ಗೆ 10 ಗಂಟೆ",
        body: "ಎಲ್ಲಾ ತರಗತಿಗಳ ಪೋಷಕರ ಸಭೆ ಶನಿವಾರ ಬೆಳಿಗ್ಗೆ 10 ಗಂಟೆಗೆ ಶಾಲಾ ಸಭಾಂಗಣದಲ್ಲಿ ನಡೆಯಲಿದೆ. ದಯವಿಟ್ಟು ಹಾಜರಾಗಿ. (ಮಾದರಿ ಸೂಚನೆ)",
        category: "CIRCULAR",
        noticeDate: daysFromNow(-10),
      },
    ],
  });

  // ------------------------------------------------------------------ poster
  await prisma.posterBanner.create({
    data: {
      schoolId,
      title: "Admissions Open 2026-27 - Nursery to Class 10",
      imageUrl: "/samples/poster-admissions.svg",
      ctaText: "Apply Online",
      isActive: true,
      expiresAt: daysFromNow(60),
    },
  });

  // ------------------------------------------------------- results & toppers
  await prisma.boardResult.createMany({
    data: [
      { schoolId, academicYear: "2025-26", examLabel: "Class 10 (CBSE)", appeared: 64, passed: 64, distinctions: 21, passPercent: 100 },
      { schoolId, academicYear: "2024-25", examLabel: "Class 10 (CBSE)", appeared: 58, passed: 57, distinctions: 17, passPercent: 98.28 },
      { schoolId, academicYear: "2023-24", examLabel: "Class 10 (CBSE)", appeared: 55, passed: 54, distinctions: 15, passPercent: 98.18 },
    ],
  });
  await prisma.topper.createMany({
    data: [
      { schoolId, name: "Aarav R. (Sample)", examLabel: "Class 10 (CBSE)", academicYear: "2025-26", percentage: 97.4, photoUrl: "/samples/topper-1.svg", sortOrder: 1 },
      { schoolId, name: "Sinchana M. (Sample)", examLabel: "Class 10 (CBSE)", academicYear: "2025-26", percentage: 96.8, photoUrl: "/samples/topper-2.svg", sortOrder: 2 },
      { schoolId, name: "Kiran N. (Sample)", examLabel: "Class 10 (CBSE)", academicYear: "2025-26", percentage: 95.6, photoUrl: "/samples/topper-3.svg", sortOrder: 3 },
    ],
  });

  // --------------------------------------------------------------- transport
  await prisma.transportRoute.createMany({
    data: [
      { schoolId, routeNumber: "R1", routeName: "Kerehalli Route", villages: "Kerehalli, Mavinakere, Hosur Gate, Siddapura Cross", pickupTimes: "7:05 AM - 7:50 AM", busNumber: "KA-00-X-0001 (Sample)", sortOrder: 1 },
      { schoolId, routeNumber: "R2", routeName: "Gollarahatti Route", villages: "Gollarahatti, Belagere, Kunchenahalli, Old Market", pickupTimes: "7:15 AM - 8:00 AM", busNumber: "KA-00-X-0002 (Sample)", sortOrder: 2 },
      { schoolId, routeNumber: "R3", routeName: "Thimmapura Route", villages: "Thimmapura, Arasikere Cross, Hebbal Colony, Railway Station Road", pickupTimes: "7:00 AM - 7:45 AM", busNumber: "KA-00-X-0003 (Sample)", sortOrder: 3 },
      { schoolId, routeNumber: "R4", routeName: "Town Route", villages: "Bus Stand, Gandhi Nagar, Vidya Nagar, APMC Yard", pickupTimes: "7:40 AM - 8:15 AM", busNumber: "KA-00-X-0004 (Sample)", sortOrder: 4 },
    ],
  });

  // -------------------------------------------------- disclosure & downloads
  const doc = "/samples/sample-document.pdf";
  await prisma.disclosureDocument.createMany({
    data: [
      { schoolId, section: "CERTIFICATES", title: "Affiliation / Upgradation Letter", fileUrl: doc, issuedOn: new Date("2023-04-01"), sortOrder: 1 },
      { schoolId, section: "CERTIFICATES", title: "Trust / Society Registration Certificate", fileUrl: doc, issuedOn: new Date("1997-11-15"), sortOrder: 2 },
      { schoolId, section: "CERTIFICATES", title: "No Objection Certificate (State Government)", fileUrl: doc, issuedOn: new Date("1998-03-10"), sortOrder: 3 },
      { schoolId, section: "CERTIFICATES", title: "Recognition Certificate under RTE Act", fileUrl: doc, issuedOn: new Date("2012-06-01"), sortOrder: 4 },
      { schoolId, section: "CERTIFICATES", title: "Building Safety Certificate", fileUrl: doc, issuedOn: new Date("2025-05-20"), validUntil: new Date("2028-05-19"), sortOrder: 5 },
      { schoolId, section: "CERTIFICATES", title: "Fire Safety Certificate", fileUrl: doc, issuedOn: new Date("2025-06-02"), validUntil: new Date("2026-06-01"), sortOrder: 6 },
      { schoolId, section: "CERTIFICATES", title: "DEO Certificate (Self Certification)", fileUrl: doc, issuedOn: new Date("2025-04-10"), sortOrder: 7 },
      { schoolId, section: "CERTIFICATES", title: "Water, Health and Sanitation Certificate", fileUrl: doc, issuedOn: new Date("2025-07-01"), sortOrder: 8 },
      { schoolId, section: "ACADEMIC", title: "Fee Structure 2026-27", fileUrl: "/samples/sample-fee-structure.pdf", showInDownloads: true, sortOrder: 1 },
      { schoolId, section: "ACADEMIC", title: "Annual Academic Calendar 2026-27", fileUrl: "/samples/sample-calendar.pdf", showInDownloads: true, sortOrder: 2 },
      { schoolId, section: "ACADEMIC", title: "School Management Committee (SMC) Members", fileUrl: doc, sortOrder: 3 },
      { schoolId, section: "ACADEMIC", title: "Parent Teacher Association (PTA) Members", fileUrl: doc, sortOrder: 4 },
      { schoolId, section: "GENERAL", title: "Book and Uniform List 2026-27", fileUrl: doc, showInDownloads: true, sortOrder: 1 },
    ],
  });

  await prisma.transferCertificate.createMany({
    data: [
      { schoolId, tcNumber: "TC-2026-001", studentName: "Sample Student One", admissionNo: "A-1001", className: "Class 10", issuedOn: daysFromNow(-120), fileUrl: doc },
      { schoolId, tcNumber: "TC-2026-002", studentName: "Sample Student Two", admissionNo: "A-1145", className: "Class 7", issuedOn: daysFromNow(-90), fileUrl: doc },
      { schoolId, tcNumber: "TC-2026-003", studentName: "Sample Student Three", admissionNo: "A-1207", className: "Class 4", issuedOn: daysFromNow(-30) },
    ],
  });

  // ----------------------------------------------------------------- gallery
  const albums = [
    { title: "Campus and Labs", category: "CAMPUS" as const, cover: "/samples/album-campus.svg", days: -200 },
    { title: "Annual Day 2025", category: "ANNUAL_DAY" as const, cover: "/samples/album-annual-day.svg", days: -60 },
    { title: "Sports Day 2025", category: "SPORTS_DAY" as const, cover: "/samples/album-sports-day.svg", days: -90 },
    { title: "Educational Trip - Science Centre", category: "TRIPS" as const, cover: "/samples/album-trip.svg", days: -40 },
  ];
  for (const [index, album] of albums.entries()) {
    await prisma.galleryAlbum.create({
      data: {
        schoolId,
        title: album.title,
        category: album.category,
        description: "Sample album - replace these placeholder pictures with real photos from Admin > Gallery.",
        coverUrl: album.cover,
        eventDate: daysFromNow(album.days),
        sortOrder: index + 1,
        photos: {
          create: [album.cover, "/samples/hero-campus.svg", "/samples/album-festival.svg"].map((url, i) => ({
            schoolId,
            url,
            caption: `${album.title} - photo ${i + 1} (sample)`,
            width: 1200,
            height: 800,
            sortOrder: i + 1,
          })),
        },
      },
    });
  }

  // --------------------------------------------------------------- enquiries
  await prisma.admissionEnquiry.createMany({
    data: [
      { schoolId, studentName: "Sample Child A", classApplying: "LKG", parentName: "Sample Parent A", mobile: "0000000001", locality: "Kerehalli", status: "NEW" },
      { schoolId, studentName: "Sample Child B", classApplying: "1", parentName: "Sample Parent B", mobile: "0000000002", locality: "Gollarahatti", status: "CALLED", notes: "Will visit on Saturday" },
      { schoolId, studentName: "Sample Child C", classApplying: "6", parentName: "Sample Parent C", mobile: "0000000003", locality: "Thimmapura", status: "CAMPUS_VISITED" },
      { schoolId, studentName: "Sample Child D", classApplying: "NURSERY", parentName: "Sample Parent D", mobile: "0000000004", locality: "Gandhi Nagar", status: "NEW" },
    ],
  });

  // ------------------------------------------------------------------- admin
  const email = (process.env.SEED_ADMIN_EMAIL || "khushwnathkarthik@gmail.com").toLowerCase();
  const mobile = (process.env.SEED_ADMIN_MOBILE || "9019666787").replace(/\D/g, "").slice(-10);
  const password = process.env.SEED_ADMIN_PASSWORD || "ChangeMe@2026";

  const existing = await prisma.adminUser.findUnique({ where: { schoolId_email: { schoolId, email } } });
  if (existing) {
    console.log(`\nAdmin ${email} already exists - password left unchanged.`);
  } else {
    await prisma.adminUser.create({
      data: { schoolId, name: "Principal", email, mobile, passwordHash: await bcrypt.hash(password, 12) },
    });
    console.log("\n================ DEFAULT ADMIN LOGIN ================");
    console.log(`  URL:      /admin/login`);
    console.log(`  Email:    ${email}`);
    console.log(`  Mobile:   ${mobile}`);
    console.log(`  Password: ${password}`);
    console.log("  Change this password in Admin > Settings after first login.");
    console.log("=====================================================\n");
  }

  console.log("Seed complete: demo content for a fictional school has been loaded.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
