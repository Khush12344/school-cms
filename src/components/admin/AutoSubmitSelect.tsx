"use client";

import type { ReactNode } from "react";

/** A <select> that submits its form as soon as the value changes (1-tap status update). */
export function AutoSubmitSelect({
  name,
  defaultValue,
  className,
  children,
  ariaLabel,
}: {
  name: string;
  defaultValue: string;
  className?: string;
  children: ReactNode;
  ariaLabel: string;
}) {
  return (
    <select
      name={name}
      defaultValue={defaultValue}
      aria-label={ariaLabel}
      className={className}
      onChange={(event) => event.currentTarget.form?.requestSubmit()}
    >
      {children}
    </select>
  );
}
