
import { ReactNode } from "react";
import { useAuth } from "../context/AuthContext";
import type { View } from "../types";
import { formatDate } from "../utils/format";
import {
  ageFromBirthday,
  nextBirthday,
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
        <p className="text-sm font-semibold text-slate-500">
          {label}
        </p>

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

// Normal-user home: a personal summary.
export default function UserDashboard({
  onNavigate,
}: {
  onNavigate: (view: View) => void;
}) {
  const { user, roleEnabled } = useAuth();

  if (!user) return null;

  const age = ageFromBirthday(user.date);
  const next = nextBirthday(user.date);

  const checklist = [
    { label: "First name", done: Boolean(user.first_name) },
    { label: "Last name", done: Boolean(user.last_name) },
    { label: "Email address", done: Boolean(user.email) },
    { label: "Phone number", done: Boolean(user.phone_number) },
    { label: "Birthday", done: Boolean(user.date) },
  ];

  const doneCount = checklist.filter((c) => c.done).length;
  const percent = Math.round(
    (doneCount / checklist.length) * 100
  );

  const missing = checklist.filter((c) => !c.done);

  const today = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="min-h-screen space-y-7 bg-gradient-to-br from-emerald-50/70 via-white to-cyan-50/70">

      {/* WELCOME HEADER */}
      <header className="relative overflow-hidden rounded-3xl border border-teal-100 bg-white p-6 shadow-sm sm:p-8">
        <div className="absolute -right-12 -top-16 h-48 w-48 rounded-full border-[25px] border-teal-50" />
        <div className="absolute -bottom-24 right-40 h-40 w-40 rounded-full bg-emerald-50/70" />

        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-teal-50 px-3 py-1.5 text-xs font-bold tracking-wide text-teal-700">
              <span className="h-2 w-2 rounded-full bg-teal-500" />
              MEMBER DASHBOARD
            </div>

            <h2 className="text-2xl font-extrabold tracking-tight text-slate-800 sm:text-3xl">
              Welcome back, {user.first_name}!
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Here's your personal account overview.
            </p>

            <p className="mt-2 text-xs font-medium text-teal-700">
              {today}
            </p>
          </div>

          <button
            onClick={() => onNavigate("profile")}
            className="relative rounded-xl bg-teal-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-teal-100 transition hover:bg-teal-700"
          >
            ✎ Edit My Profile
          </button>
        </div>
      </header>

      {/* PERSONAL STATISTICS */}
      <section>
        <div className="mb-4">
          <h3 className="text-lg font-bold text-slate-800">
            Your Overview
          </h3>
          <p className="text-sm text-slate-500">
            A quick look at your personal information
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Your Age"
            value={age ?? "-"}
            hint={age === null ? "Add your birthday" : "Years old"}
            icon="🎂"
          />

          <StatCard
            label="Next Birthday"
            value={next ? whenText(next.inDays) : "-"}
            hint={next ? `You turn ${next.turning}` : "Add your birthday"}
            icon="🎉"
          />

          <StatCard
            label="Profile Complete"
            value={`${percent}%`}
            hint={`${doneCount} of ${checklist.length} details completed`}
            icon="📋"
          />

          {roleEnabled && (
            <StatCard
              label="Account Type"
              value={
                <span className="capitalize">
                  {user.role ?? "user"}
                </span>
              }
              hint="Your account access level"
              icon="🛡️"
            />
          )}
        </div>
      </section>

      {/* DETAILS AND CHECKLIST */}
      <section className="grid gap-6 xl:grid-cols-2">

        {/* YOUR DETAILS */}
        <div className="overflow-hidden rounded-2xl border border-teal-100 bg-white shadow-sm">
          <div className="border-b border-teal-50 bg-gradient-to-r from-teal-50 to-emerald-50 p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-800">
                  Your Details
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Your registered personal information
                </p>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-2xl shadow-sm">
                👤
              </div>
            </div>
          </div>

          <div className="space-y-3 p-6">
            {[
              ["Full Name", `${user.first_name} ${user.last_name}`, "♟"],
              ["Email Address", user.email, "✉"],
              ["Phone Number", user.phone_number || "-", "☎"],
              ["Birthday", formatDate(user.date), "🎂"],
            ].map(([label, value, icon]) => (
              <div
                key={label}
                className="flex items-center gap-4 rounded-xl border border-teal-50 bg-slate-50/70 p-4 transition hover:border-teal-200 hover:bg-teal-50/50"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-100 text-lg text-teal-700">
                  {icon}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                    {label}
                  </p>

                  <p className="mt-1 break-words text-sm font-bold text-slate-800">
                    {value}
                  </p>
                </div>
              </div>
            ))}

            <button
              onClick={() => onNavigate("profile")}
              className="mt-3 w-full rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-bold text-teal-700 transition hover:bg-teal-100"
            >
              View Full Profile →
            </button>
          </div>
        </div>

        {/* PROFILE CHECKLIST */}
        <div className="overflow-hidden rounded-2xl border border-teal-100 bg-white shadow-sm">
          <div className="border-b border-teal-50 bg-gradient-to-r from-teal-50 to-emerald-50 p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-800">
                  Profile Checklist
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Keep your account information updated
                </p>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-2xl shadow-sm">
                📋
              </div>
            </div>
          </div>

          <div className="p-6">
            <div className="mb-6 rounded-2xl border border-teal-100 bg-teal-50/70 p-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-sm font-bold text-slate-700">
                  Completion Progress
                </span>

                <span className="text-lg font-extrabold text-teal-700">
                  {percent}%
                </span>
              </div>

              <div className="h-3 overflow-hidden rounded-full bg-white">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-teal-500 to-emerald-400 transition-all duration-500"
                  style={{ width: `${percent}%` }}
                />
              </div>

              <p className="mt-2 text-xs text-slate-500">
                {doneCount} out of {checklist.length} details completed
              </p>
            </div>

            <ul className="space-y-4">
              {checklist.map((item) => (
                <li
                  key={item.label}
                  className="flex items-center gap-3"
                >
                  <span
                    className={
                      "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-bold " +
                      (item.done
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-slate-100 text-slate-400")
                    }
                  >
                    {item.done ? "✓" : ""}
                  </span>

                  <span
                    className={
                      "text-sm font-medium " +
                      (item.done
                        ? "text-slate-700"
                        : "text-slate-400")
                    }
                  >
                    {item.label}
                  </span>

                  <span className="ml-auto text-xs font-semibold">
                    {item.done ? (
                      <span className="text-emerald-600">Complete</span>
                    ) : (
                      <span className="text-slate-400">Missing</span>
                    )}
                  </span>
                </li>
              ))}
            </ul>

            {missing.length > 0 && (
              <button
                onClick={() => onNavigate("profile")}
                className="mt-7 w-full rounded-xl bg-teal-600 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-teal-100 transition hover:bg-teal-700"
              >
                Complete My Profile →
              </button>
            )}

            {missing.length === 0 && (
              <div className="mt-7 rounded-xl border border-emerald-100 bg-emerald-50 p-4 text-center">
                <p className="text-sm font-bold text-emerald-700">
                  ✓ Your profile is complete!
                </p>
                <p className="mt-1 text-xs text-emerald-600">
                  All your personal details have been provided.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-teal-100 py-5 text-center">
        <p className="text-xs font-medium tracking-widest text-slate-400">
          STO. ROSARIO | MEMBER DASHBOARD
        </p>
      </footer>
    </div>
  );
}
