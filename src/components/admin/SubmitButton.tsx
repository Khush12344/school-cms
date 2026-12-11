"use client";

import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { btnPrimary } from "./styles";

type FormActionFn = (formData: FormData) => void | Promise<void>;

/** Submit button that shows a "Saving..." state. formAction overrides the form's action for this button. */
export function SubmitButton({
  children,
  pendingText = "Saving...",
  className = btnPrimary,
  formAction,
}: {
  children: ReactNode;
  pendingText?: string;
  className?: string;
  formAction?: FormActionFn;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" formAction={formAction} disabled={pending} aria-disabled={pending} className={className}>
      {pending ? pendingText : children}
    </button>
  );
}
