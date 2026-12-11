import { hint as hintClass, input, label as labelClass } from "./styles";

/**
 * Labelled text / number / date input for admin forms.
 * Pass idPrefix (e.g. the row id) when the same field appears several times on one page.
 */
export function Field({
  name,
  label,
  defaultValue,
  type = "text",
  required = false,
  hint,
  placeholder,
  idPrefix = "f",
}: {
  name: string;
  label: string;
  defaultValue?: string | number;
  type?: "text" | "number" | "date" | "email" | "tel" | "url";
  required?: boolean;
  hint?: string;
  placeholder?: string;
  idPrefix?: string;
}) {
  const id = `${idPrefix}-${name}`;
  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
        {required ? <span className="text-red-700"> *</span> : null}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        required={required}
        defaultValue={defaultValue}
        placeholder={placeholder}
        inputMode={type === "number" ? "decimal" : undefined}
        min={type === "number" ? 0 : undefined}
        step={type === "number" ? "any" : undefined}
        className={input}
      />
      {hint ? <p className={hintClass}>{hint}</p> : null}
    </div>
  );
}
