import Link from "next/link";

const books = [
  {
    id: "[1]",
    citation:
      "Elmasri, R., & Navathe, S. B. (2017). Fundamentals of Database Systems (7th ed.). Pearson Education.",
  },
  {
    id: "[2]",
    citation:
      "Jurafsky, D., & Martin, J. H. (2023). Speech and Language Processing: An Introduction to Natural Language Processing, Computational Linguistics, and Speech Recognition (3rd ed. draft). Stanford University.",
  },
  {
    id: "[3]",
    citation:
      "Pressman, R. S., & Maxim, B. R. (2020). Software Engineering: A Practitioner's Approach (9th ed.). McGraw-Hill Education.",
  },
];

const docs = [
  {
    id: "[4]",
    citation:
      "Vercel. (2024). Next.js Documentation: The React Framework for the Web.",
    url: "https://nextjs.org/docs",
  },
  {
    id: "[5]",
    citation:
      "Supabase. (2024). Supabase Documentation: PostgreSQL Database, Authentication, and Row Level Security (RLS).",
    url: "https://supabase.com/docs",
  },
  {
    id: "[6]",
    citation:
      "Mozilla Developer Network (MDN). (2024). Web Speech API - SpeechRecognition Interface.",
    url: "https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API",
  },
  {
    id: "[7]",
    citation:
      "PostgreSQL Global Development Group. (2024). PostgreSQL Documentation.",
    url: "https://www.postgresql.org/docs/",
  },
  {
    id: "[8]",
    citation: "Microsoft. (2024). TypeScript Documentation.",
    url: "https://www.typescriptlang.org/docs/",
  },
  {
    id: "[9]",
    citation: "Tailwind Labs. (2024). Tailwind CSS Documentation.",
    url: "https://tailwindcss.com/docs",
  },
];

export default function ReferencesPage() {
  return (
    <main
      dir="ltr"
      className="min-h-screen bg-[#f4f8f6] text-slate-900 py-10 px-4 sm:px-8"
    >
      <div className="max-w-4xl mx-auto">
        {/* Top Back Bar */}
        <div className="mb-6 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-800 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-emerald-900"
          >
            ← Back to Healthcare Portal
          </Link>
          <span className="text-xs font-semibold tracking-wider text-emerald-800 uppercase">
            Graduation Project 2 • Majmaah University
          </span>
        </div>

        {/* Main Card */}
        <div className="rounded-2xl bg-white shadow-sm border border-emerald-100 overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-emerald-900 to-emerald-700 px-6 py-7 sm:px-10 text-white">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              References
            </h1>
            <p className="mt-2 text-sm text-emerald-100">
              Intelligent Web Channel Customer Support Agent — Abdullah Omar
              Altirbaq (421102051) | Supervisor: Prof. Fayez Alfayez
            </p>
          </div>

          <div className="p-6 sm:p-10 space-y-8">
            {/* Section 1: Books */}
            <section>
              <h2 className="text-lg font-bold text-emerald-900 border-b border-emerald-100 pb-2 mb-4">
                Books
              </h2>
              <ul className="space-y-3">
                {books.map((ref) => (
                  <li
                    key={ref.id}
                    className="flex gap-3 text-sm sm:text-base leading-relaxed text-slate-700"
                  >
                    <span className="font-bold text-emerald-800 shrink-0">
                      {ref.id}
                    </span>
                    <span>{ref.citation}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* Section 2: Official Technical Documentation */}
            <section>
              <h2 className="text-lg font-bold text-emerald-900 border-b border-emerald-100 pb-2 mb-4">
                Official Technical Documentation
              </h2>
              <ul className="space-y-4">
                {docs.map((ref) => (
                  <li
                    key={ref.id}
                    className="flex gap-3 text-sm sm:text-base leading-relaxed text-slate-700"
                  >
                    <span className="font-bold text-emerald-800 shrink-0">
                      {ref.id}
                    </span>
                    <div>
                      <span>{ref.citation} Retrieved from </span>
                      <a
                        href={ref.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-emerald-700 font-medium underline underline-offset-2 hover:text-emerald-900 break-all"
                      >
                        {ref.url}
                      </a>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
