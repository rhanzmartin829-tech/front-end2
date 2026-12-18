import type { User } from "../types";

interface YMD {
  y: number;
  m: number;
  d: number;
}

const parseDate = (value: string | null): YMD | null => {
  if (!value) return null;
  const [y, m, d] = value.slice(0, 10).split("-").map(Number);
  return y && m && d ? { y, m, d } : null;
};

// Age in whole years, or null when there is no (valid) birthday.
export function ageFromBirthday(value: string | null, now = new Date()): number | null {
  const p = parseDate(value);
  if (!p) return null;
  let age = now.getFullYear() - p.y;
  const month = now.getMonth() + 1;
  const hadBirthday = month > p.m || (month === p.m && now.getDate() >= p.d);
  if (!hadBirthday) age--;
  return age >= 0 && age < 130 ? age : null;
}

// How many days until the next birthday (0 = today), plus the age they will turn.
export function nextBirthday(value: string | null, now = new Date()): { inDays: number; turning: number } | null {
  const p = parseDate(value);
  if (!p) return null;
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  let year = now.getFullYear();
  let next = Date.UTC(year, p.m - 1, p.d);
  if (next < today) {
    year += 1;
    next = Date.UTC(year, p.m - 1, p.d);
  }
  return { inDays: Math.round((next - today) / 86_400_000), turning: year - p.y };
}

export interface UpcomingBirthday {
  user: User;
  inDays: number;
  turning: number;
}

// Birthdays happening within the next `withinDays` days, soonest first.
export function upcomingBirthdays(users: User[], withinDays = 30, now = new Date()): UpcomingBirthday[] {
  const list: UpcomingBirthday[] = [];
  for (const user of users) {
    const next = nextBirthday(user.date, now);
    if (next && next.inDays <= withinDays) list.push({ user, ...next });
  }
  return list.sort((a, b) => a.inDays - b.inDays);
}

// Groups for the age bar chart.
export function ageGroups(users: User[], now = new Date()): { label: string; count: number }[] {
  const groups = [
    { label: "Under 18", min: 0, max: 17, count: 0 },
    { label: "18 - 24", min: 18, max: 24, count: 0 },
    { label: "25 - 34", min: 25, max: 34, count: 0 },
    { label: "35 - 49", min: 35, max: 49, count: 0 },
    { label: "50+", min: 50, max: 200, count: 0 },
  ];
  let unknown = 0;
  for (const u of users) {
    const age = ageFromBirthday(u.date, now);
    if (age === null) unknown++;
    else groups.find((g) => age >= g.min && age <= g.max)!.count++;
  }
  const result = groups.map(({ label, count }) => ({ label, count }));
  if (unknown > 0) result.push({ label: "No birthday", count: unknown });
  return result;
}

export function averageAge(users: User[], now = new Date()): number | null {
  const ages = users.map((u) => ageFromBirthday(u.date, now)).filter((a): a is number => a !== null);
  if (ages.length === 0) return null;
  return Math.round(ages.reduce((sum, a) => sum + a, 0) / ages.length);
}

export function whenText(inDays: number): string {
  if (inDays === 0) return "Today";
  if (inDays === 1) return "Tomorrow";
  return `In ${inDays} days`;
}
