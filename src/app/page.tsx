import Link from "next/link";

import {
  COMPANY_LEGAL_NAME,
  COMPANY_NAME,
  COMPANY_TAGLINE,
} from "@/constants/brand";

/**
 * Landing shell stays a Server Component.
 * The heavy 3D editor loads only on /editor.
 */
export default function HomePage() {
  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden px-6">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_#1a2233_0%,_#0b0d11_55%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:linear-gradient(to_right,#fff_1px,transparent_1px),linear-gradient(to_bottom,#fff_1px,transparent_1px)] [background-size:48px_48px]"
      />

      <div className="relative z-10 mx-auto max-w-2xl text-center">
        <p className="mb-3 text-xs font-medium uppercase tracking-[0.2em] text-slate-500">
          {COMPANY_LEGAL_NAME}
        </p>
        <h1 className="text-4xl font-semibold tracking-tight text-slate-50 sm:text-5xl">
          {COMPANY_NAME}
        </h1>
        <p className="mt-4 text-base leading-relaxed text-slate-400">
          {COMPANY_TAGLINE}. Configure rooms and products in a browser WebGL
          editor — stage furniture, download quotation PDFs, and inspect
          rendering performance. Save your layout and share the link so others
          can open the same idea.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/editor"
            className="rounded-md bg-slate-100 px-5 py-2.5 text-sm font-medium text-slate-900 transition hover:bg-white"
          >
            Open editor
          </Link>
        </div>
      </div>

      <section
        className="relative z-10 mx-auto mt-20 grid w-full max-w-3xl gap-6 pb-16 text-left sm:grid-cols-3"
      >
        {[
          {
            title: "Rooms",
            body: "Office, home, living, bedroom, studio — sized in meters.",
          },
          {
            title: "Products",
            body: "Add, select, transform, materialize, hide, lock, duplicate.",
          },
          {
            title: "Save & share",
            body: "Save your configuration and share the link to pass ideas along.",
          },
        ].map((feature) => (
          <div key={feature.title}>
            <h2 className="text-sm font-semibold text-slate-100">
              {feature.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              {feature.body}
            </p>
          </div>
        ))}
      </section>
    </main>
  );
}
