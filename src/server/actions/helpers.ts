import "server-only";
import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { safeAdminPath } from "@/lib/auth";
import { schoolPublicTag } from "@/lib/tenant";

export type FlashMessage = "saved" | "deleted" | "added" | "error" | "password";

/** Clears cached tenant data and pages so the public site shows the change at once. */
export function refreshSite(schoolId?: string): void {
  if (schoolId) {
    revalidateTag(schoolPublicTag(schoolId));
  }
  revalidatePath("/", "layout");
}

/** Revalidate and go back to the admin page the form came from, with a flash message. */
export function finish(
  formData: FormData | null,
  fallback: string,
  message: FlashMessage,
  schoolId?: string,
): never {
  refreshSite(schoolId);
  const target = safeAdminPath(formData?.get("returnTo") ?? fallback);
  const [path, query = ""] = target.split("?");
  const params = new URLSearchParams(query);
  params.set("msg", message);
  redirect(`${path}?${params.toString()}`);
}
