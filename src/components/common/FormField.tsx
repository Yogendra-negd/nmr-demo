import type { UseFormRegisterReturn } from 'react-hook-form';

interface BaseFieldProps {
  label: string;
  error?: string;
  required?: boolean;
  hint?: string;
}

interface TextFieldProps extends BaseFieldProps {
  type?: 'text' | 'email' | 'tel' | 'date' | 'password';
  placeholder?: string;
  registration: UseFormRegisterReturn;
  textarea?: boolean;
}

/** Labelled text input (or textarea) wired up to React Hook Form's `register`. */
export function TextField({
  label,
  error,
  required,
  hint,
  type = 'text',
  placeholder,
  registration,
  textarea = false,
}: TextFieldProps) {
  return (
    <div>
      <label className="field-label" htmlFor={registration.name}>
        {label}
        {required && <span className="ml-0.5 text-accent-500">*</span>}
      </label>
      {textarea ? (
        <textarea
          id={registration.name}
          rows={3}
          placeholder={placeholder}
          className="field-input resize-none"
          aria-invalid={!!error}
          {...registration}
        />
      ) : (
        <input
          id={registration.name}
          type={type}
          placeholder={placeholder}
          className="field-input"
          aria-invalid={!!error}
          {...registration}
        />
      )}
      {hint && !error && <p className="mt-1 text-xs text-navy-400">{hint}</p>}
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}

interface SelectFieldProps extends BaseFieldProps {
  registration: UseFormRegisterReturn;
  options: { label: string; value: string }[];
  placeholder?: string;
}

/** Labelled select dropdown wired up to React Hook Form's `register`. */
export function SelectField({
  label,
  error,
  required,
  hint,
  registration,
  options,
  placeholder = 'Select…',
}: SelectFieldProps) {
  return (
    <div>
      <label className="field-label" htmlFor={registration.name}>
        {label}
        {required && <span className="ml-0.5 text-accent-500">*</span>}
      </label>
      <select id={registration.name} className="field-input" aria-invalid={!!error} {...registration}>
        <option value="">{placeholder}</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {hint && !error && <p className="mt-1 text-xs text-navy-400">{hint}</p>}
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}
