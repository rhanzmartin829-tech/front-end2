
import { ReactNode, useEffect, useMemo, useState } from "react";
import { usersApi } from "../api/users";
import { useAuth } from "../context/AuthContext";
import type { User, View } from "../types";
import { formatMonthDay, initials } from "../utils/format";
import {
  ageGroups,
  averageAge,
  upcomingBirthdays,
  whenText,
} from "../utils/stats";

function StatCard({
  label,
  value,
  hint,
  icon,
}: {
  label: string;
  value: ReactNode;
  hint?: string;
  icon: string;
}) {
  return (
    <div className="rounded-2xl border border-teal-100 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg hover:shadow-teal-900/5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-slate-500">{label}</p>
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-xl">
          {icon}
        </div>
      </div>

      <p className="mt-4 text-3xl font-extrabold text-slate-800">
        {value}
      </p>

      {hint && (
        <p className="mt-1 text-xs text-slate-400">{hint}</p>
      )}
    </div>
  );
}

export default function AdminDashboard({
  onNavigate,
}: {
  onNavigate: (view: View) => void;
}) {
  const { user: me, roleEnabled } = useAuth();

  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");

    try {
      setUsers(await usersApi.getAll());
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load the dashboard."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const stats = useMemo(() => {
    const admins = users.filter((u) => u.role === "admin").length;

    return {
      total: users.length,
      admins,
      regular: users.length - admins,
      withPhone: users.filter((u) => u.phone_number).length,
      withBirthday: users.filter((u) => u.date).length,
      avgAge: averageAge(users),
      birthdays: upcomingBirthdays(users, 30),
      groups: ageGroups(users),
    };
  }, [users]);

  if (!me) return null;

  const maxGroup = Math.max(
    1,
    ...stats.groups.map((g) => g.count)
  );

  const today = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="min-h-screen space-y-7 bg-gradient-to-br from-emerald-50/70 via-white to-cyan-50/70">

      {/* HEADER */}
      <header className="flex flex-col gap-5 rounded-3xl border border-teal-100 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-8">

        <div>
          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-teal-50 px-3 py-1.5 text-xs font-bold tracking-wide text-teal-700">
            <span className="h-2 w-2 rounded-full bg-teal-500" />
            ADMIN DASHBOARD
          </div>

          <h2 className="text-2xl font-extrabold tracking-tight text-slate-800 sm:text-3xl">
            Welcome back, {me.first_name}!
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Here's what's happening with your STO. ROSARIO system.
          </p>

          <p className="mt-2 text-xs font-medium text-teal-700">
            {today}
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={load}
            disabled={loading}
            className="rounded-xl border border-teal-200 bg-white px-5 py-3 text-sm font-bold text-teal-700 transition hover:bg-teal-50 disabled:opacity-50"
          >
            ↻ Refresh
          </button>

          <button
            onClick={() => onNavigate("users")}
            className="rounded-xl bg-teal-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-teal-100 transition hover:bg-teal-700"
          >
            Manage Users →
          </button>
        </div>
      </header>

      {/* LOADING */}
      {loading ? (
        <div className="rounded-2xl border border-teal-100 bg-white p-12 text-center shadow-sm">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-teal-100 border-t-teal-600" />
          <p className="mt-4 text-sm font-medium text-slate-500">
            Loading dashboard...
          </p>
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-100 bg-white p-10 text-center shadow-sm">
          <div className="text-3xl">⚠️</div>
          <p className="mt-3 text-sm font-semibold text-red-600">
            {error}
          </p>
          <button
            onClick={load}
            className="mt-4 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-teal-700"
          >
            Try Again
          </button>
        </div>
      ) : (
        <>
          {/* STATISTICS */}
          <section>
            <div className="mb-4">
              <h3 className="text-lg font-bold text-slate-800">
                Overview
              </h3>
              <p className="text-sm text-slate-500">
                Summary of registered members
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                label="Total Users"
                value={stats.total}
                hint="Registered accounts"
                icon="👥"
              />

              {roleEnabled ? (
                <>
                  <StatCard
                    label="Administrators"
                    value={stats.admins}
                    hint="Accounts with admin access"
                    icon="🛡️"
                  />

                  <StatCard
                    label="Regular Users"
                    value={stats.regular}
                    hint="Standard member accounts"
                    icon="👤"
                  />
                </>
              ) : (
                <>
                  <StatCard
                    label="With Phone Number"
                    value={stats.withPhone}
                    hint={`Out of ${stats.total} users`}
                    icon="📱"
                  />

                  <StatCard
                    label="With Birthday"
                    value={stats.withBirthday}
                    hint={`Out of ${stats.total} users`}
                    icon="🎂"
                  />
                </>
              )}

              <StatCard
                label="Average Age"
                value={stats.avgAge ?? "-"}
                hint={
                  stats.avgAge === null
                    ? "No birthdays yet"
                    : "Years old"
                }
                icon="📊"
              />
            </div>
          </section>

          {/* DASHBOARD CONTENT */}
          <section className="grid gap-6 xl:grid-cols-2">

            {/* UPCOMING BIRTHDAYS */}
            <div className="overflow-hidden rounded-2xl border border-teal-100 bg-white shadow-sm">

              <div className="border-b border-teal-50 bg-gradient-to-r from-teal-50 to-emerald-50 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-slate-800">
                      Upcoming Birthdays
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      Members celebrating within the next 30 days
                    </p>
                  </div>

                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-2xl shadow-sm">
                    🎂
                  </div>
                </div>
              </div>

              <div className="p-6">
                {stats.birthdays.length === 0 ? (
                  <div className="py-10 text-center">
                    <div className="text-4xl">🎈</div>
                    <p className="mt-3 text-sm text-slate-500">
                      No birthdays in the next 30 days.
                    </p>
                  </div>
                ) : (
                  <ul className="divide-y divide-slate-100">
                    {stats.birthdays.slice(0, 6).map(
                      ({ user, inDays, turning }) => (
                        <li
                          key={user.id}
                          className="flex items-center gap-3 py-4"
                        >
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-teal-100 text-sm font-bold text-teal-700">
                            {initials(
                              user.first_name,
                              user.last_name
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-bold text-slate-800">
                              {user.first_name} {user.last_name}
                            </p>

                            <p className="mt-1 text-xs text-slate-500">
                              {formatMonthDay(user.date)} · Turns {turning}
                            </p>
                          </div>

                          <span
                            className={
                              "rounded-full px-3 py-1 text-xs font-bold " +
                              (inDays === 0
                                ? "bg-emerald-100 text-emerald-700"
                                : "bg-teal-50 text-teal-700")
                            }
                          >
                            {whenText(inDays)}
                          </span>
                        </li>
                      )
                    )}
                  </ul>
                )}

                {stats.birthdays.length > 6 && (
                  <p className="mt-4 text-center text-xs font-medium text-teal-600">
                    + {stats.birthdays.length - 6} more birthdays
                  </p>
                )}
              </div>
            </div>

            {/* AGE GROUPS */}
            <div className="overflow-hidden rounded-2xl border border-teal-100 bg-white shadow-sm">

              <div className="border-b border-teal-50 bg-gradient-to-r from-teal-50 to-emerald-50 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-slate-800">
                      Users by Age
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      Distribution based on member birthdays
                    </p>
                  </div>

                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-2xl shadow-sm">
                    📈
                  </div>
                </div>
              </div>

              <div className="p-6">
                {stats.total === 0 ? (
                  <div className="py-10 text-center">
                    <div className="text-4xl">📊</div>
                    <p className="mt-3 text-sm text-slate-500">
                      No users yet.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {stats.groups.map((g) => (
                      <div key={g.label}>
                        <div className="mb-2 flex items-center justify-between">
                          <span className="text-sm font-semibold text-slate-600">
                            {g.label}
                          </span>

                          <span className="text-sm font-extrabold text-teal-700">
                            {g.count}
                          </span>
                        </div>

                        <div className="h-3 overflow-hidden rounded-full bg-teal-50">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-teal-500 to-emerald-400 transition-all duration-500"
                            style={{
                              width: `${(g.count / maxGroup) * 100}%`,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="mt-8 rounded-xl border border-teal-100 bg-teal-50 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-teal-700">
                    Total Registered Members
                  </p>
                  <p className="mt-1 text-2xl font-extrabold text-slate-800">
                    {stats.total}
                  </p>
                </div>
              </div>
            </div>
          </section>
        </>
      )}

      {/* FOOTER */}
      <footer className="border-t border-teal-100 py-5 text-center">
        <p className="text-xs font-medium tracking-widest text-slate-400">
          STO. ROSARIO | ADMINISTRATION PANEL
        </p>
      </footer>
    </div>
  );
}
