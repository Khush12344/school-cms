import { AdminPageTitle } from "@/components/admin/AdminPageTitle";
import { FileUploadField } from "@/components/admin/FileUploadField";
import { Flash } from "@/components/admin/Flash";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { card, checkbox, checkboxRow, hint, input, label } from "@/components/admin/styles";
import { getCurrentPoster, getSettings } from "@/lib/data";
import { toDateInput } from "@/lib/format";
import { savePoster, saveTicker } from "@/server/actions/posters";

export const metadata = { title: "Poster & Ticker" };

type Props = { searchParams: Promise<{ msg?: string }> };

export default async function PostersPage({ searchParams }: Props) {
  const { msg } = await searchParams;
  const [poster, settings] = await Promise.all([getCurrentPoster(), getSettings()]);
  const expired = Boolean(poster?.expiresAt && poster.expiresAt.getTime() < Date.now());

  return (
    <>
      <AdminPageTitle title="Admission Poster & Top Ticker" intro="Control the homepage popup poster and the scrolling announcement bar." />
      <Flash msg={msg} />

      <form action={savePoster} className={`${card} space-y-5`}>
        <h2 className="text-lg font-bold text-navy">Popup poster</h2>
        <label className={`${checkboxRow} border-2 border-navy/30`}>
          <input type="checkbox" name="isActive" defaultChecked={poster?.isActive ?? false} className={checkbox} />
          <span>
            Show popup poster on homepage <strong>(ON / OFF)</strong>
          </span>
        </label>
        {expired ? (
          <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-900">
            This poster has expired, so it is hidden. Choose a new expiry date to show it again.
          </p>
        ) : null}
        <FileUploadField
          name="imageUrl"
          label="Poster image (JPG / PNG / WebP)"
          folder="posters"
          accept="image"
          defaultUrl={poster?.imageUrl ?? ""}
          hint="A tall (portrait) poster works best on phones. Large photos are compressed automatically."
        />
        <div>
          <label htmlFor="title" className={label}>
            Poster title
          </label>
          <input id="title" name="title" defaultValue={poster?.title ?? "Admissions Open"} className={input} />
        </div>
        <div>
          <label htmlFor="ctaText" className={label}>
            Button text
          </label>
          <input id="ctaText" name="ctaText" defaultValue={poster?.ctaText ?? "Apply Online"} className={input} />
          <p className={hint}>The button opens the admission enquiry form. A WhatsApp button is added automatically.</p>
        </div>
        <div>
          <label htmlFor="expiresAt" className={label}>
            Hide automatically after (optional)
          </label>
          <input id="expiresAt" name="expiresAt" type="date" defaultValue={toDateInput(poster?.expiresAt ?? null)} className={input} />
        </div>
        <SubmitButton>Save poster</SubmitButton>
      </form>

      <form action={saveTicker} className={`${card} mt-6 space-y-5`}>
        <h2 className="text-lg font-bold text-navy">Top announcement bar</h2>
        <label className={checkboxRow}>
          <input type="checkbox" name="tickerEnabled" defaultChecked={settings.tickerEnabled} className={checkbox} />
          Show announcement bar (ON / OFF)
        </label>
        <div>
          <label htmlFor="tickerText" className={label}>
            Announcement text
          </label>
          <textarea
            id="tickerText"
            name="tickerText"
            rows={3}
            defaultValue={settings.tickerText}
            className={input}
            placeholder="Admissions Open 2026-27 | Tomorrow holiday on account of local festival"
          />
          <p className={hint}>Separate messages with | . Kannada text is supported.</p>
        </div>
        <SubmitButton>Save announcement</SubmitButton>
      </form>
    </>
  );
}
