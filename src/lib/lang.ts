import "server-only";
import { cookies } from "next/headers";
import type { Lang } from "./constants";

export const LANG_COOKIE = "lang";

/** Current UI language from the `lang` cookie set by the EN | ಕನ್ನಡ toggle. */
export async function getLang(): Promise<Lang> {
  const store = await cookies();
  return store.get(LANG_COOKIE)?.value === "kn" ? "kn" : "en";
}
