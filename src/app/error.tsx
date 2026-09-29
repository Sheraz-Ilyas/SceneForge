"use client";

import { COMPANY_NAME } from "@/constants/brand";

type ErrorPageProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-[#0b0d11] px-6 text-center">
      <h1 className="text-lg font-semibold text-slate-100">Something went wrong</h1>
      <p className="max-w-md text-sm text-slate-400">
        {COMPANY_NAME} hit an unexpected error. You can try again, or return to the
        home page.
      </p>
      <p className="max-w-md truncate text-xs text-slate-600" title={error.message}>
        {error.message}
      </p>
      <button
        type="button"
        onClick={reset}
        className="rounded-md bg-slate-100 px-4 py-2 text-sm font-medium text-slate-900"
      >
        Try again
      </button>
    </div>
  );
}
