"use server";

import { requireAdmin } from "@/lib/auth";
import { bool, int, str } from "@/lib/form";
import { prisma } from "@/lib/prisma";
import { finish } from "./helpers";

export async function saveRoute(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  const id = str(formData, "id");
  const routeNumber = str(formData, "routeNumber", 20);
  const villages = str(formData, "villages", 1000);
  if (!routeNumber || !villages) return finish(null, "/admin/transport", "error", admin.schoolId);

  const data = {
    routeNumber,
    routeName: str(formData, "routeName", 120),
    villages,
    pickupTimes: str(formData, "pickupTimes", 120),
    busNumber: str(formData, "busNumber", 60),
    hasFemaleAttendant: bool(formData, "hasFemaleAttendant"),
    isActive: bool(formData, "isActive"),
    sortOrder: int(formData, "sortOrder"),
  };
  if (id) {
    await prisma.transportRoute.updateMany({ where: { id, schoolId: admin.schoolId }, data });
  } else {
    await prisma.transportRoute.create({ data: { schoolId: admin.schoolId, ...data } });
  }
  return finish(null, "/admin/transport", id ? "saved" : "added", admin.schoolId);
}

export async function deleteRoute(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  const id = str(formData, "id");
  if (id) await prisma.transportRoute.deleteMany({ where: { id, schoolId: admin.schoolId } });
  return finish(null, "/admin/transport", "deleted", admin.schoolId);
}
