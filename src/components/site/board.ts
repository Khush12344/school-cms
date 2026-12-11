import type { Lang } from "@/lib/constants";
import { t } from "@/lib/i18n";

/** "CBSE Affiliation No. 123 | School Code 456" or the State Board equivalent with UDISE. */
export function boardLine(
  settings: { boardType: "CBSE" | "STATE_BOARD"; affiliationNo: string; schoolCode: string; udiseCode: string },
  lang: Lang,
): string {
  const parts: string[] = [];
  if (settings.boardType === "CBSE") {
    if (settings.affiliationNo) parts.push(`${t(lang, "affiliation_no")} ${settings.affiliationNo}`);
    if (settings.schoolCode) parts.push(`${t(lang, "school_code")} ${settings.schoolCode}`);
  } else {
    parts.push(t(lang, "state_board"));
    if (settings.schoolCode) parts.push(`${t(lang, "school_code")} ${settings.schoolCode}`);
  }
  if (settings.udiseCode) parts.push(`${t(lang, "udise_code")} ${settings.udiseCode}`);
  return parts.join(" | ");
}
