"use client";

import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { btnDanger } from "./styles";

type FormActionFn = (formData: FormData) => void | Promise<void>;

/**
 * Submit button that asks "Are you sure?" first. Pass formAction to run a
 * different server action than the surrounding form (e.g. Delete inside an Edit form).
 */
export function ConfirmButton({
  children,
  message = "Are you sure? This cannot be undone.",
  formAction,
  className = btnDanger,
}: {
  children: ReactNode;
  message?: string;
  formAction?: FormActionFn;
  className?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      formAction={formAction}
      formNoValidate
      disabled={pending}
      className={className}
      onClick={(event) => {
        if (!window.confirm(message)) event.preventDefault();
      }}
    >
      {children}
    </button>
  );
}
