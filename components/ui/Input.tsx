import { forwardRef, type InputHTMLAttributes, type TextareaHTMLAttributes } from "react";
import clsx from "clsx";

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={clsx(
        "h-[52px] w-full rounded-field border border-line-strong bg-card px-4 text-[16px] text-ink outline-none placeholder:text-ink-3 focus:border-ink",
        className,
      )}
      {...props}
    />
  ),
);
Input.displayName = "Input";

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...props }, ref) => (
    <textarea
      ref={ref}
      className={clsx(
        "w-full resize-none rounded-field border border-line-strong bg-card px-4 py-3 text-[16px] text-ink outline-none placeholder:text-ink-3 focus:border-ink",
        className,
      )}
      {...props}
    />
  ),
);
Textarea.displayName = "Textarea";
