import { Info, Check } from "lucide-react";

const MESSAGES: Record<string, { text: string; tone: "ok" | "error" }> = {
  saved: { text: "Saved. The website is updated.", tone: "ok" },
  added: { text: "Added. The website is updated.", tone: "ok" },
  deleted: { text: "Deleted.", tone: "ok" },
  password: { text: "Password changed.", tone: "ok" },
  error: { text: "Please fill in the required fields and try again.", tone: "error" },
};

export function Flash({ msg }: { msg?: string | string[] }) {
  const key = Array.isArray(msg) ? msg[0] : msg;
  const message = key ? MESSAGES[key] : undefined;
  if (!message) return null;
  const ok = message.tone === "ok";
  return (
    <p
      role="status"
      className={`mb-4 flex items-center gap-2 rounded-lg px-4 py-3 font-semibold ${
        ok ? "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200" : "bg-red-50 text-red-800 ring-1 ring-red-200"
      }`}
    >
      {ok ? <Check aria-hidden="true" className="h-5 w-5" /> : <Info aria-hidden="true" className="h-5 w-5" />}
      {message.text}
    </p>
  );
}
