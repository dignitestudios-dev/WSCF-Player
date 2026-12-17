"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { showApiErrorToast } from "@/lib/api-toast";
import { cn } from "@/utils/cn";

/** Copies a value, showing a tick for a moment so the press is seen to work. */
export default function CopyButton({ value, label, className }: { value: string; label: string; className?: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showApiErrorToast(null, "Could not copy. Select the code and copy it.");
    }
  };

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={label}
      title={copied ? "Copied" : "Copy"}
      className={cn("inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-current/20 bg-white text-[#083F92] hover:bg-[#F7F6FF]", className)}
    >
      {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
      <span className="sr-only" role="status">{copied ? "Copied" : ""}</span>
    </button>
  );
}
