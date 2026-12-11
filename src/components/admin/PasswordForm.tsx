"use client";

import { useActionState } from "react";
import { changePasswordAction, type PasswordState } from "@/server/actions/auth";
import { btnPrimary, input, label } from "./styles";

const INITIAL: PasswordState = {};

export function PasswordForm() {
  const [state, formAction, pending] = useActionState(changePasswordAction, INITIAL);
  return (
    <form action={formAction} className="space-y-4" key={state.success ? "done" : "form"}>
      {state.error ? (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-800">
          {state.error}
        </p>
      ) : null}
      {state.success ? (
        <p role="status" className="rounded-lg bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-800">
          Password changed. Other phones and computers have been logged out.
        </p>
      ) : null}
      <div>
        <label htmlFor="currentPassword" className={label}>
          Current password
        </label>
        <input id="currentPassword" name="currentPassword" type="password" required autoComplete="current-password" className={input} />
      </div>
      <div>
        <label htmlFor="newPassword" className={label}>
          New password (at least 8 characters)
        </label>
        <input id="newPassword" name="newPassword" type="password" required minLength={8} autoComplete="new-password" className={input} />
      </div>
      <div>
        <label htmlFor="confirmPassword" className={label}>
          Type the new password again
        </label>
        <input id="confirmPassword" name="confirmPassword" type="password" required minLength={8} autoComplete="new-password" className={input} />
      </div>
      <button type="submit" disabled={pending} className={btnPrimary}>
        {pending ? "Saving..." : "Change password"}
      </button>
    </form>
  );
}
