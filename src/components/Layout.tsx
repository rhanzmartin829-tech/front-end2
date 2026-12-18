import { ReactNode } from "react";
import { useAuth } from "../context/AuthContext";
import type { View } from "../types";
import Header from "./Header";

interface Props {
  view: View;
  onNavigate: (view: View) => void;
  children: ReactNode;
}

const SUBTITLES: Record<View, string> = {
  dashboard: "Overview",
  users: "Create, view, edit, and delete users",
  profile: "Your account",
};

// The frame around every page after login: top bar + navigation tabs.
export default function Layout({ view, onNavigate, children }: Props) {
  const { canManageUsers } = useAuth();

  const tabs: { id: View; label: string }[] = [
    { id: "dashboard", label: "Dashboard" },
    ...(canManageUsers ? [{ id: "users" as View, label: "Users" }] : []),
    { id: "profile", label: "My profile" },
  ];

  return (
    <div className="min-h-screen">
      <Header subtitle={SUBTITLES[view]} />

      <nav className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => onNavigate(tab.id)}
              aria-current={view === tab.id ? "page" : undefined}
              className={`whitespace-nowrap border-b-2 px-4 py-3 text-sm font-medium transition ${
                view === tab.id
                  ? "border-indigo-600 text-indigo-700"
                  : "border-transparent text-slate-500 hover:text-slate-800"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </nav>

      <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
    </div>
  );
}
