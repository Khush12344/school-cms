import { AdminPageTitle } from "@/components/admin/AdminPageTitle";
import { Field } from "@/components/admin/Field";
import { FileUploadField } from "@/components/admin/FileUploadField";
import { Flash } from "@/components/admin/Flash";
import { PasswordForm } from "@/components/admin/PasswordForm";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { card, checkboxRow, checkbox, hint, input, label } from "@/components/admin/styles";
import { getSettings } from "@/lib/data";
import { saveSettings } from "@/server/actions/settings";

export const metadata = { title: "School Settings" };

type Props = { searchParams: Promise<{ msg?: string }> };

export default async function SettingsPage({ searchParams }: Props) {
  const { msg } = await searchParams;
  const s = await getSettings();

  return (
    <>
      <AdminPageTitle title="School Profile & Contact Settings" intro="One form for the details shown across the whole website." />
      <Flash msg={msg} />

      <form action={saveSettings} className="space-y-6">
        <section className={`${card} space-y-4`}>
          <h2 className="text-lg font-bold text-navy">School profile</h2>
          <Field name="schoolName" label="School name (English)" defaultValue={s.schoolName} required />
          <Field name="schoolNameKn" label="School name (Kannada)" defaultValue={s.schoolNameKn} />
          <Field name="tagline" label="Tagline (English)" defaultValue={s.tagline} />
          <Field name="taglineKn" label="Tagline (Kannada)" defaultValue={s.taglineKn} />
          <fieldset>
            <legend className={label}>Board type</legend>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <label className={checkboxRow}>
                <input type="radio" name="boardType" value="CBSE" defaultChecked={s.boardType === "CBSE"} className={checkbox} />
                CBSE
              </label>
              <label className={checkboxRow}>
                <input
                  type="radio"
                  name="boardType"
                  value="STATE_BOARD"
                  defaultChecked={s.boardType === "STATE_BOARD"}
                  className={checkbox}
                />
                State Board (SSLC / PUC)
              </label>
            </div>
          </fieldset>
          <div className="grid gap-3 sm:grid-cols-3">
            <Field name="affiliationNo" label="CBSE affiliation no." defaultValue={s.affiliationNo} />
            <Field name="schoolCode" label="School code" defaultValue={s.schoolCode} />
            <Field name="udiseCode" label="UDISE / DISE code" defaultValue={s.udiseCode} />
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <Field name="establishedYear" label="Year established" type="number" defaultValue={s.establishedYear} />
            <Field name="facultyCount" label="Qualified teachers (counter)" type="number" defaultValue={s.facultyCount} />
            <Field name="admissionYear" label="Admission year" defaultValue={s.admissionYear} placeholder="2026-27" />
          </div>
          <FileUploadField name="logoUrl" label="School logo" folder="settings" accept="image" defaultUrl={s.logoUrl} />
        </section>

        <section className={`${card} space-y-4`}>
          <h2 className="text-lg font-bold text-navy">Homepage banner</h2>
          <FileUploadField
            name="heroImageUrl"
            label="Campus banner photo"
            folder="settings"
            accept="image"
            defaultUrl={s.heroImageUrl}
            hint="A wide photo of the school building works best."
          />
          <Field name="heroHeadline" label="Headline (English)" defaultValue={s.heroHeadline} />
          <Field name="heroHeadlineKn" label="Headline (Kannada)" defaultValue={s.heroHeadlineKn} />
          <Field name="heroSubheadline" label="Sub-headline (English)" defaultValue={s.heroSubheadline} />
          <Field name="heroSubheadlineKn" label="Sub-headline (Kannada)" defaultValue={s.heroSubheadlineKn} />
          <FileUploadField
            name="admissionFormUrl"
            label="Admission form (PDF)"
            folder="documents"
            accept="pdf"
            defaultUrl={s.admissionFormUrl}
          />
        </section>

        <section className={`${card} space-y-4`}>
          <h2 className="text-lg font-bold text-navy">Principal</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field name="principalName" label="Principal name" defaultValue={s.principalName} />
            <Field name="principalQualification" label="Qualification" defaultValue={s.principalQualification} />
          </div>
          <FileUploadField name="principalPhotoUrl" label="Principal photo" folder="settings" accept="image" defaultUrl={s.principalPhotoUrl} />
          <div>
            <label htmlFor="principalMessage" className={label}>
              Principal message
            </label>
            <textarea id="principalMessage" name="principalMessage" rows={6} defaultValue={s.principalMessage} className={input} />
          </div>
        </section>

        <section className={`${card} space-y-4`}>
          <h2 className="text-lg font-bold text-navy">Contact details</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            <Field name="officePhone" label="Office phone" type="tel" defaultValue={s.officePhone} />
            <Field name="principalPhone" label="Principal phone" type="tel" defaultValue={s.principalPhone} />
            <Field
              name="whatsappNumber"
              label="WhatsApp admission number"
              type="tel"
              defaultValue={s.whatsappNumber}
              hint="10-digit mobile number. Used by every WhatsApp button."
            />
          </div>
          <Field name="email" label="Email" type="email" defaultValue={s.email} />
          <Field name="address" label="Address" defaultValue={s.address} />
          <div className="grid gap-3 sm:grid-cols-2">
            <Field name="pinCode" label="PIN code" defaultValue={s.pinCode} />
            <Field name="officeHours" label="Office hours" defaultValue={s.officeHours} />
          </div>
          <div>
            <label htmlFor="mapEmbedUrl" className={label}>
              Google Maps embed
            </label>
            <textarea id="mapEmbedUrl" name="mapEmbedUrl" rows={3} defaultValue={s.mapEmbedUrl} className={input} />
            <p className={hint}>
              In Google Maps: Share, then Embed a map, then Copy HTML. Paste the whole code or only the link here.
            </p>
          </div>
        </section>

        <div className="sticky bottom-0 -mx-4 border-t border-slate-200 bg-surface/95 px-4 py-3 backdrop-blur lg:static lg:mx-0 lg:border-0 lg:bg-transparent lg:p-0">
          <SubmitButton className="inline-flex min-h-12 w-full items-center justify-center rounded-lg bg-navy px-5 text-base font-bold text-white hover:bg-navy-dark disabled:opacity-60 sm:w-auto">
            Save all settings
          </SubmitButton>
        </div>
      </form>

      <section className={`${card} mt-8`}>
        <h2 className="mb-4 text-lg font-bold text-navy">Change admin password</h2>
        <PasswordForm />
      </section>
    </>
  );
}
