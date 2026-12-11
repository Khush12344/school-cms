"use client";

import { useActionState, useState } from "react";
import { Eye, EyeOff, ShieldCheck } from "lucide-react";
import { btnPrimary, input, label } from "@/components/admin/styles";
import { superadminLoginAction, type SuperadminLoginState } from "@/server/actions/superadmin";

const INITIAL: SuperadminLoginState = {};

export function SuperadminLoginForm() {
  const [state, formAction, pending] = useActionState(superadminLoginAction, INITIAL);
  const [show, setShow] = useState(false);

  return (
    <form action={formAction} className="space-y-4">
      {state.error ? (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-800">
          {state.error}
        </p>
      ) : null}
      <div>
        <label htmlFor="superadmin-password" className={label}>
          Superadmin Password
        </label>
        <div className="relative">
          <input
            id="superadmin-password"
            name="password"
            type={show ? "text" : "password"}
            required
            autoComplete="current-password"
            className={`${input} pr-12`}
          />
          <button
            type="button"
            onClick={() => setShow((v) => !v)}
            className="absolute right-1 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded text-muted hover:text-navy"
          >
            {show ? <EyeOff aria-hidden="true" className="h-5 w-5" /> : <Eye aria-hidden="true" className="h-5 w-5" />}
            <span className="sr-only">{show ? "Hide password" : "Show password"}</span>
          </button>
        </div>
      </div>
      {/* Honeypot */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="superadmin-website">Website</label>
        <input id="superadmin-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <button type="submit" disabled={pending} className={`${btnPrimary} w-full`}>
        <ShieldCheck aria-hidden="true" className="h-5 w-5" />
        {pending ? "Verifying..." : "Open Superadmin Console"}
      </button>
    </form>
  );
}
