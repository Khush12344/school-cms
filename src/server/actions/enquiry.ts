"use server";

import { headers } from "next/headers";
import { requireAdmin } from "@/lib/auth";
import { CLASS_VALUES, isEnquiryStatus } from "@/lib/constants";
import { str } from "@/lib/form";
import { isValidIndianMobile, tenDigitMobile } from "@/lib/format";
import type { DictKey } from "@/lib/i18n";
import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rate-limit";
import { getCurrentSchoolOrNull, isSchoolActiveAndValid } from "@/lib/tenant";
import { finish } from "./helpers";

export type EnquiryField = "studentName" | "classApplying" | "parentName" | "mobile" | "locality";
export type EnquiryValues = Record<EnquiryField, string>;
export type EnquiryState = {
  status: "idle" | "error" | "success";
  errors?: Partial<Record<EnquiryField, DictKey>>;
  formError?: DictKey;
  values?: EnquiryValues;
};

/** Public 5-field admission enquiry form. Saves the lead under the active schoolId with status NEW. */
export async function submitEnquiry(_previous: EnquiryState, formData: FormData): Promise<EnquiryState> {
  const values: EnquiryValues = {
    studentName: str(formData, "studentName", 120),
    classApplying: str(formData, "classApplying", 20),
    parentName: str(formData, "parentName", 120),
    mobile: str(formData, "mobile", 20),
    locality: str(formData, "locality", 120),
  };

  // Honeypot: real parents never see or fill this field.
  if (str(formData, "website")) return { status: "success", values };

  const school = await getCurrentSchoolOrNull();
  if (!school || !isSchoolActiveAndValid(school)) return { status: "error", formError: "err_generic", values };

  const errors: Partial<Record<EnquiryField, DictKey>> = {};
  if (values.studentName.length < 2) errors.studentName = "err_required";
  if (!CLASS_VALUES.includes(values.classApplying)) errors.classApplying = "err_class";
  if (values.parentName.length < 2) errors.parentName = "err_required";
  const mobile = tenDigitMobile(values.mobile);
  if (!mobile || !isValidIndianMobile(mobile)) errors.mobile = "err_mobile";
  if (values.locality.length < 2) errors.locality = "err_required";
  if (Object.keys(errors).length > 0 || !mobile) return { status: "error", errors, values };

  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || h.get("x-real-ip") || "unknown";
  if (!(await rateLimit(`enquiry:${school.id}:${ip}`, 10, 60 * 60 * 1000))) {
    return { status: "error", formError: "err_rate", values };
  }

  try {
    await prisma.admissionEnquiry.create({
      data: { schoolId: school.id, ...values, mobile, status: "NEW" },
    });
  } catch (error) {
    console.error("Could not save enquiry", error);
    return { status: "error", formError: "err_generic", values };
  }
  return { status: "success", values: { ...values, mobile } };
}

export async function updateEnquiry(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  const id = str(formData, "id");
  const status = str(formData, "status");
  const data: { status?: "NEW" | "CALLED" | "CAMPUS_VISITED" | "ADMITTED" | "CLOSED"; notes?: string } = {};
  if (isEnquiryStatus(status)) data.status = status;
  if (formData.has("notes")) data.notes = str(formData, "notes", 1000);
  if (id) {
    await prisma.admissionEnquiry.updateMany({ where: { id, schoolId: admin.schoolId }, data });
  }
  finish(formData, "/admin/enquiries", "saved", admin.schoolId);
}

export async function deleteEnquiry(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  const id = str(formData, "id");
  if (id) {
    await prisma.admissionEnquiry.deleteMany({ where: { id, schoolId: admin.schoolId } });
  }
  finish(formData, "/admin/enquiries", "deleted", admin.schoolId);
}
