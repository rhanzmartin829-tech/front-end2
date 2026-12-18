// "2026-12-17" -> "Dec 17, 2026"
export function formatDate(value: string | null): string {
  if (!value) return "-";
  const [y, m, d] = value.slice(0, 10).split("-").map(Number);
  if (!y || !m || !d) return value;
  return new Date(y, m - 1, d).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function initials(first: string, last: string): string {
  return `${first.charAt(0)}${last.charAt(0)}`.toUpperCase();
}

// "2003-01-20" -> "Jan 20"
export function formatMonthDay(value: string | null): string {
  if (!value) return "-";
  const [, m, d] = value.slice(0, 10).split("-").map(Number);
  if (!m || !d) return value;
  return new Date(2000, m - 1, d).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}
