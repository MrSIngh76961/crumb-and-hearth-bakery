import React from "react";

interface AdminEmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function AdminEmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
}: AdminEmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-[#E5D8C8] bg-[#FFFCF7] px-6 py-14 text-center">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F8F3EA] text-[#C7855A]">
        {icon}
      </div>
      <h2 className="font-serif text-xl text-[#35251F]">{title}</h2>
      <p className="mt-1 max-w-sm text-xs leading-relaxed text-[#85776E]">
        {description}
      </p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 rounded-full border border-[#4A3027] px-5 py-2 text-xs font-semibold text-[#4A3027] transition-colors hover:bg-[#4A3027] hover:text-[#F8F3EA] cursor-pointer"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
