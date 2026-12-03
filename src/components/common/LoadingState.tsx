import React from "react";

export function ProductGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="animate-pulse border border-[#dfd2c1] bg-[#f8f3ea]"
        >
          <div className="aspect-[4/3] w-full bg-[#efe5d8]" />
          <div className="space-y-3 p-6">
            <div className="h-3 w-24 bg-[#efe5d8]" />
            <div className="h-6 w-3/4 bg-[#efe5d8]" />
            <div className="h-4 w-full bg-[#efe5d8]" />
            <div className="h-10 w-full bg-[#efe5d8]" />
          </div>
        </div>
      ))}
    </div>
  );
}
