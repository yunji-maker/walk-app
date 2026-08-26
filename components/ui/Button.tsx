import type { ButtonHTMLAttributes, ReactNode } from "react";
import clsx from "clsx";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost";
  children: ReactNode;
}

export function Button({ variant = "primary", className, children, ...props }: ButtonProps) {
  return (
    <button
      className={clsx(
        "text-body-15 inline-flex items-center justify-center whitespace-nowrap font-medium transition-opacity active:opacity-70 disabled:opacity-40",
        variant === "primary" && "h-[54px] rounded-button bg-ink px-6 text-ink-inverse",
        variant === "secondary" &&
          "h-12 rounded-field-sm border border-line-strong bg-transparent px-6 text-ink",
        variant === "ghost" && "h-11 rounded-field-sm bg-transparent px-4 text-ink-2",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
