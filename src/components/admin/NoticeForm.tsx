import type { Notice } from "@prisma/client";
import { NOTICE_CATEGORIES, NOTICE_CATEGORY_ADMIN_LABELS } from "@/lib/constants";
import { toDateInput } from "@/lib/format";
import { saveNotice } from "@/server/actions/notices";
import { FileUploadField } from "./FileUploadField";
import { SubmitButton } from "./SubmitButton";
import { checkbox, checkboxRow, hint, input, label } from "./styles";

/** One-screen notice publisher, used for both "new" and "edit". */
export function NoticeForm({ notice }: { notice?: Notice }) {
  return (
    <form action={saveNotice} className="space-y-5">
      {notice ? <input type="hidden" name="id" value={notice.id} /> : null}
      <div>
        <label htmlFor="title" className={label}>
          Title <span className="text-red-700">*</span>
        </label>
        <input
          id="title"
          name="title"
          required
          defaultValue={notice?.title ?? ""}
          placeholder="e.g. Holiday Notice - Friday"
          className={input}
        />
      </div>
      <fieldset>
        <legend className={label}>Category</legend>
        <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-5">
          {NOTICE_CATEGORIES.map((category) => (
            <label key={category} className={checkboxRow}>
              <input
                type="radio"
                name="category"
                value={category}
                defaultChecked={(notice?.category ?? "HOLIDAY") === category}
                className={checkbox}
              />
              {NOTICE_CATEGORY_ADMIN_LABELS[category]}
            </label>
          ))}
        </div>
      </fieldset>
      <div>
        <label htmlFor="body" className={label}>
          Message / details
        </label>
        <textarea id="body" name="body" rows={5} defaultValue={notice?.body ?? ""} className={input} />
        <p className={hint}>You can type in English or Kannada.</p>
      </div>
      <FileUploadField
        name="attachmentUrl"
        label="Attach PDF circular or photo notice (optional)"
        folder="notices"
        accept="image-or-pdf"
        defaultUrl={notice?.attachmentUrl ?? ""}
        defaultKind={notice?.attachmentKind === "image" ? "image" : notice?.attachmentUrl ? "pdf" : ""}
        defaultName={notice?.attachmentName ?? ""}
        hint="PDF up to 10 MB. Photos of paper notices are compressed automatically."
      />
      <div>
        <label htmlFor="noticeDate" className={label}>
          Notice date
        </label>
        <input
          id="noticeDate"
          name="noticeDate"
          type="date"
          defaultValue={toDateInput(notice?.noticeDate ?? new Date())}
          className={input}
        />
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        <label className={checkboxRow}>
          <input type="checkbox" name="isPinned" defaultChecked={notice?.isPinned ?? false} className={checkbox} />
          Pin to top of notice board
        </label>
        <label className={checkboxRow}>
          <input type="checkbox" name="isPublished" defaultChecked={notice?.isPublished ?? true} className={checkbox} />
          Show on website
        </label>
      </div>
      <SubmitButton>{notice ? "Save changes" : "Publish notice"}</SubmitButton>
    </form>
  );
}
