import React from "react";
import { Wheat } from "lucide-react";
import { Button } from "./Button";

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
}

export function EmptyState({
  title,
  description,
  actionLabel,
  actionHref,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center border border-[#dfd2c1] bg-[#efe5d8]/45 px-6 py-16 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center border border-[#dfd2c1] bg-[#f8f3ea] text-[#c7855a]">
        <Wheat className="h-5 w-5" />
      </div>
      <h3 className="font-serif text-2xl text-[#29221f]">{title}</h3>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-[#6b5850]">
        {description}
      </p>
      {(actionLabel && (actionHref || onAction)) && (
        <div className="mt-6">
          {actionHref ? (
            <Button href={actionHref} variant="outline" size="md">
              {actionLabel}
            </Button>
          ) : (
            <Button onClick={onAction} variant="outline" size="md">
              {actionLabel}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
