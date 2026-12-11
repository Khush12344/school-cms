"use client";

import { useActionState, useState } from "react";
import { Eye, EyeOff, Lock } from "lucide-react";
import { loginAction, type LoginState } from "@/server/actions/auth";
import { btnPrimary, checkbox, checkboxRow, input, label } from "./styles";

const INITIAL: LoginState = {};

export function LoginForm({ next }: { next: string }) {
  const [state, formAction, pending] = useActionState(loginAction, INITIAL);
  const [show, setShow] = useState(false);

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      {state.error ? (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-800">
          {state.error}
        </p>
      ) : null}
      <div>
        <label htmlFor="identifier" className={label}>
          Email or 10-digit mobile number
        </label>
        <input
          id="identifier"
          name="identifier"
          required
          autoComplete="username"
          autoCapitalize="none"
          inputMode="email"
          className={input}
        />
      </div>
      <div>
        <label htmlFor="password" className={label}>
          Password
        </label>
        <div className="relative">
          <input
            id="password"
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
      <label className={checkboxRow}>
        <input type="checkbox" name="remember" defaultChecked className={checkbox} />
        Remember me on this phone for 30 days
      </label>
      {/* Honeypot for bots - hidden from people and screen readers */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="login-website">Website</label>
        <input id="login-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <button type="submit" disabled={pending} className={`${btnPrimary} w-full`}>
        <Lock aria-hidden="true" className="h-5 w-5" />
        {pending ? "Logging in..." : "Log in"}
      </button>
    </form>
  );
}
