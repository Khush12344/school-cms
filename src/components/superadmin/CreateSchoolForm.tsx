"use client";

import { useActionState } from "react";
import { Plus } from "lucide-react";
import { btnPrimary, input, label } from "@/components/admin/styles";
import { createSchoolAction, type CreateSchoolState } from "@/server/actions/superadmin";

const INITIAL: CreateSchoolState = {};

export function CreateSchoolForm({ rootDomain }: { rootDomain: string }) {
  const [state, formAction, pending] = useActionState(createSchoolAction, INITIAL);

  return (
    <form action={formAction} className="space-y-4">
      {state.error ? (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-800">
          {state.error}
        </p>
      ) : null}
      {state.success ? (
        <p role="status" className="rounded-lg bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-800">
          {state.success}
        </p>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="school-name" className={label}>
            School Name *
          </label>
          <input
            id="school-name"
            name="name"
            required
            placeholder="e.g. Sri Vidya Mandir"
            className={input}
          />
        </div>
        <div>
          <label htmlFor="school-board" className={label}>
            Board Type *
          </label>
          <select id="school-board" name="boardType" defaultValue="CBSE" className={input}>
            <option value="CBSE">CBSE</option>
            <option value="STATE_BOARD">Karnataka State Board (SSLC / PUC)</option>
          </select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="school-subdomain" className={label}>
            Subdomain *
          </label>
          <input
            id="school-subdomain"
            name="subdomain"
            required
            placeholder="e.g. srividya"
            className={input}
          />
          <p className="mt-1 text-xs text-muted">
            Access via <code>&lt;subdomain&gt;.{rootDomain || "localhost:3000"}</code>
          </p>
        </div>
        <div>
          <label htmlFor="school-custom-domain" className={label}>
            Custom Domain (optional)
          </label>
          <input
            id="school-custom-domain"
            name="customDomain"
            placeholder="e.g. www.srividyaschool.in"
            className={input}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="school-email" className={label}>
            Principal Email *
          </label>
          <input
            id="school-email"
            name="email"
            type="email"
            required
            placeholder="principal@srividyaschool.in"
            className={input}
          />
        </div>
        <div>
          <label htmlFor="school-mobile" className={label}>
            Principal Mobile (10 digits) *
          </label>
          <input
            id="school-mobile"
            name="mobile"
            type="tel"
            required
            placeholder="9845012345"
            className={input}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="school-password" className={label}>
            Initial Admin Password (min 8 chars) *
          </label>
          <input
            id="school-password"
            name="password"
            type="password"
            required
            minLength={8}
            className={input}
          />
        </div>
        <div>
          <label htmlFor="school-plan-expiry" className={label}>
            Plan Expiry Date (optional)
          </label>
          <input id="school-plan-expiry" name="planExpiresAt" type="date" className={input} />
        </div>
      </div>

      <button type="submit" disabled={pending} className={btnPrimary}>
        <Plus aria-hidden="true" className="h-5 w-5" />
        {pending ? "Onboarding school..." : "Create & Seed School"}
      </button>
    </form>
  );
}
