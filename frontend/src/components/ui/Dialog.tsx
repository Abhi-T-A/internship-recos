"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "./Button";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  variant?: "dialog" | "drawer";
  initialFocusSelector?: string;
}

/**
 * Modal built on the native <dialog> element: the page behind is inert, focus stays inside,
 * Esc closes, and focus returns to the trigger on close (spec P7-4).
 */
export function Modal({ open, onClose, title, description, children, footer, variant = "dialog", initialFocusSelector }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descId = useId();
  const returnFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      returnFocus.current = document.activeElement as HTMLElement | null;
      dialog.showModal();
      const target = initialFocusSelector ? dialog.querySelector<HTMLElement>(initialFocusSelector) : null;
      target?.focus();
    } else if (!open && dialog.open) {
      dialog.close();
      returnFocus.current?.focus();
    }
  }, [open, initialFocusSelector]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      aria-describedby={description ? descId : undefined}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
      className={cn(
        "m-0 max-h-none max-w-none bg-transparent p-0 backdrop:bg-primary-dark/40",
        variant === "drawer"
          ? "ml-auto h-dvh w-full sm:w-[480px]"
          : "fixed inset-0 m-auto h-fit w-[calc(100%-32px)] max-w-md",
      )}
    >
      <div
        className={cn(
          "flex flex-col bg-surface text-ink shadow-lg",
          variant === "drawer" ? "h-full sm:rounded-l-xl" : "rounded-xl",
        )}
      >
        <header className="flex items-start justify-between gap-4 border-b border-line px-6 py-5">
          <div>
            <h2 id={titleId} className="text-lg font-semibold text-primary">
              {title}
            </h2>
            {description && (
              <p id={descId} className="mt-1 text-sm text-ink-secondary">
                {description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="-mr-2 -mt-1 inline-flex size-9 items-center justify-center rounded-md text-ink-secondary hover:bg-surface-muted hover:text-ink"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </header>
        {children && <div className={cn("px-6 py-5", variant === "drawer" && "flex-1 overflow-y-auto")}>{children}</div>}
        {footer && <footer className="flex justify-end gap-3 border-t border-line px-6 py-4">{footer}</footer>}
      </div>
    </dialog>
  );
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  onConfirm,
  onCancel,
  loading,
  tone = "danger",
}: {
  open: boolean;
  title: string;
  description: ReactNode;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
  loading?: boolean;
  tone?: "danger" | "primary";
}) {
  return (
    <Modal
      open={open}
      onClose={onCancel}
      title={title}
      description={description}
      initialFocusSelector="[data-autofocus]"
      footer={
        <>
          <Button variant="secondary" onClick={onCancel} data-autofocus>
            Cancel
          </Button>
          <Button variant={tone === "danger" ? "danger" : "primary"} onClick={onConfirm} loading={loading}>
            {confirmLabel}
          </Button>
        </>
      }
    />
  );
}
