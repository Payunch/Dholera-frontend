/**
 * Format a blog publishedAt/createdAt timestamp deterministically in IST
 * so SSR (UTC) and client browsers render identical date + upload time.
 */
const IST_BLOG_FORMATTER = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Kolkata",
  month: "short",
  day: "numeric",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});

export function formatBlogTimestampIst(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return `${IST_BLOG_FORMATTER.format(date)} IST`;
}
