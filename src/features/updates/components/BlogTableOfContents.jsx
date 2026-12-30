import React from "react";
import { ListOrdered } from "lucide-react";

export function extractArticleHeadings(html) {
  if (!html) return [];
  const headings = [];
  const seen = new Set();
  const matches = String(html).matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi);
  for (const match of matches) {
    const text = match[1].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    if (!text || text.length < 3) continue;
    let baseId = text
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-")
      .slice(0, 64);
    if (!baseId) baseId = `section-${headings.length + 1}`;
    let id = baseId;
    let idx = 2;
    while (seen.has(id)) {
      id = `${baseId}-${idx++}`;
    }
    seen.add(id);
    headings.push({ id, text });
  }
  return headings;
}

export function BlogTableOfContents({ headings = [] }) {
  if (!headings || headings.length < 2) return null;

  return (
    <nav
      aria-label="Article table of contents"
      className="mb-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-950/60 p-5"
    >
      <div className="flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.18em] text-[#FF7A00] mb-3">
        <ListOrdered className="h-4 w-4" />
        <span>In This Briefing</span>
      </div>
      <ol className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-sm">
        {headings.map((h, idx) => (
          <li key={h.id}>
            <a
              href={`#${h.id}`}
              className="inline-flex items-baseline gap-2 font-semibold text-slate-700 dark:text-slate-300 hover:text-[#FF7A00] dark:hover:text-[#FF7A00] transition-colors"
            >
              <span className="text-[11px] font-black text-slate-400">{String(idx + 1).padStart(2, "0")}</span>
              <span className="line-clamp-1">{h.text}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
