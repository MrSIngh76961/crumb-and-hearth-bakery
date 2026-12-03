import React from "react";
import { cn } from "@/lib/format";

interface BaseProps {
  label: string;
  id: string;
  error?: string;
  hint?: string;
  required?: boolean;
  className?: string;
}

interface InputProps
  extends BaseProps,
    Omit<React.InputHTMLAttributes<HTMLInputElement>, "id"> {
  as?: "input";
}

interface TextareaProps
  extends BaseProps,
    Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "id"> {
  as: "textarea";
}

interface SelectProps
  extends BaseProps,
    Omit<React.SelectHTMLAttributes<HTMLSelectElement>, "id"> {
  as: "select";
  children: React.ReactNode;
}

type FormInputProps = InputProps | TextareaProps | SelectProps;

const fieldBaseClasses =
  "w-full border border-[#dfd2c1] bg-[#f8f3ea]/60 px-4 py-3 text-sm text-[#29221f] placeholder:text-[#6b5850]/60 transition-colors focus:border-[#4a3027] focus:bg-white focus:outline-none";

export function FormInput(props: FormInputProps) {
  const { label, id, error, hint, required, className } = props;

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label
        htmlFor={id}
        className="text-xs font-medium uppercase tracking-[0.14em] text-[#4a3027]"
      >
        {label}
        {required && <span className="ml-1 text-[#c7855a]">*</span>}
      </label>

      {props.as === "textarea" ? (
        <textarea
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className={cn(
            fieldBaseClasses,
            "min-h-[120px] resize-y",
            error && "border-[#b44332]"
          )}
          {...(props as TextareaProps)}
          id={id}
        />
      ) : props.as === "select" ? (
        <select
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className={cn(fieldBaseClasses, error && "border-[#b44332]")}
          {...(props as SelectProps)}
          id={id}
        >
          {props.children}
        </select>
      ) : (
        <input
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className={cn(fieldBaseClasses, error && "border-[#b44332]")}
          {...(props as InputProps)}
          id={id}
        />
      )}

      {hint && !error && (
        <p className="text-xs text-[#6b5850]">{hint}</p>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className="text-xs text-[#b44332]">
          {error}
        </p>
      )}
    </div>
  );
}
