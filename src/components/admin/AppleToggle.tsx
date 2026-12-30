"use client";

interface AppleToggleProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  ariaLabel: string;
  dark?: boolean;
}

/**
 * Minimalist iOS-style pill toggle switch (monochrome black/white Apple Studio aesthetic).
 */
export default function AppleToggle({
  checked,
  onChange,
  ariaLabel,
  dark = false,
}: AppleToggleProps) {
  const trackBg = checked
    ? dark
      ? "bg-[#FFFFFF]"
      : "bg-[#111111]"
    : dark
      ? "bg-[#2C2C2E]"
      : "bg-[#E5E5EA]";

  const thumbBg = checked
    ? dark
      ? "bg-[#0A0A0A]"
      : "bg-[#FFFFFF]"
    : "bg-[#FFFFFF]";

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-[28px] w-[48px] shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 ${trackBg}`}
    >
      <span
        aria-hidden="true"
        className={`inline-block h-[22px] w-[22px] rounded-full shadow-xs transition-transform duration-200 ${thumbBg} ${
          checked ? "translate-x-[23px]" : "translate-x-[3px]"
        }`}
      />
    </button>
  );
}
