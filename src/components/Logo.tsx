import React from 'react';

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <svg
        viewBox="0 0 40 40"
        fill="none"
        className="h-9 w-9 shrink-0"
        aria-hidden="true"
      >
        <rect
          width="40"
          height="40"
          rx="10"
          className="fill-zinc-900 dark:fill-zinc-800"
        />
        <path
          d="M10 12L20 30L30 12"
          stroke="#FAFAFA"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M15.5 12L20 20.5L24.5 12"
          stroke="#EA580C"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="20" cy="30" r="2.2" fill="#EA580C" />
        <circle cx="10" cy="12" r="1.5" fill="#FAFAFA" />
        <circle cx="30" cy="12" r="1.5" fill="#FAFAFA" />
      </svg>

      {!compact && (
        <div className="leading-none">
          <div className="flex items-center gap-1.5">
            <span className="text-base font-extrabold tracking-tight text-zinc-900 dark:text-white">
              VERTEX
            </span>
            <span className="rounded bg-orange-600/10 px-1.5 py-0.5 text-[10px] font-bold tracking-widest text-orange-600 dark:bg-orange-500/20 dark:text-orange-400">
              TECH
            </span>
          </div>
          <span className="mt-0.5 block text-[10px] font-medium tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
            Barbar Shah • Srinagar
          </span>
        </div>
      )}
    </div>
  );
}
