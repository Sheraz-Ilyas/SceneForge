import { COMPANY_NAME } from "@/constants/brand";

export default function Loading() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-[#0b0d11] text-sm text-slate-400">
      Loading {COMPANY_NAME}…
    </div>
  );
}
