
import { useEffect, useState } from "react";
import { usersApi } from "../api/users";
import { useAuth } from "../context/AuthContext";
import Modal from "../components/Modal";
import Toast from "../components/Toast";
import UserForm, { FormValues } from "../components/UserForm";
import { formatDate, initials } from "../utils/format";
import { toPayload } from "../utils/payload";

export default function Profile() {
  const { user, roleEnabled, refresh } = useAuth();

  const [editing, setEditing] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;

    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  if (!user) return null;

  const handleUpdate = async (values: FormValues) => {
    await usersApi.update(user.id, toPayload(values, false));
    await refresh();
    setEditing(false);
    setToast("Your profile was updated.");
  };

  const rows: [string, string, string][] = [
    ["Email Address", user.email, "✉"],
    ["Phone Number", user.phone_number || "-", "☎"],
    ["Birthday", formatDate(user.date), "🎂"],
  ];

  return (
    <div className="min-h-screen space-y-6 bg-gradient-to-br from-emerald-50/70 via-white to-cyan-50/70">

      {toast && <Toast type="success" text={toast} />}

      {/* PAGE HEADER */}
      <header className="rounded-3xl border border-teal-100 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-teal-50 px-3 py-1.5 text-xs font-bold tracking-wide text-teal-700">
          <span className="h-2 w-2 rounded-full bg-teal-500" />
          MY ACCOUNT
        </div>

        <h2 className="text-2xl font-extrabold tracking-tight text-slate-800 sm:text-3xl">
          My Profile
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          View and manage your personal account information.
        </p>
      </header>

      {/* PROFILE CARD */}
      <div className="mx-auto w-full max-w-3xl">
        <section className="overflow-hidden rounded-3xl border border-teal-100 bg-white shadow-sm">

          {/* PROFILE BANNER */}
          <div className="relative overflow-hidden bg-gradient-to-r from-teal-700 via-teal-600 to-emerald-500 px-6 py-10 sm:px-10">
            <div className="absolute -right-10 -top-16 h-56 w-56 rounded-full border-[30px] border-white/10" />
            <div className="absolute -bottom-24 right-32 h-48 w-48 rounded-full bg-white/10" />

            <div className="relative flex flex-col items-center gap-4 sm:flex-row sm:items-center">
              <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full border-4 border-white/70 bg-white text-3xl font-extrabold text-teal-700 shadow-lg">
                {initials(user.first_name, user.last_name)}
              </div>

              <div className="text-center sm:text-left">
                <p className="text-sm font-medium text-teal-50">
                  Welcome to STO. ROSARIO
                </p>

                <h3 className="mt-1 text-2xl font-extrabold text-white sm:text-3xl">
                  {user.first_name} {user.last_name}
                </h3>

                {roleEnabled && (
                  <span className="mt-3 inline-flex rounded-full border border-white/30 bg-white/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-white">
                    {user.role ?? "user"}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* PERSONAL INFORMATION */}
          <div className="p-6 sm:p-10">
            <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h4 className="text-lg font-bold text-slate-800">
                  Personal Information
                </h4>
                <p className="mt-1 text-sm text-slate-500">
                  Your registered account details
                </p>
              </div>

              <span className="w-fit rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                ● Account Information
              </span>
            </div>

            <div className="space-y-3">
              {rows.map(([label, value, icon]) => (
                <div
                  key={label}
                  className="flex items-center gap-4 rounded-2xl border border-teal-50 bg-slate-50/70 p-4 transition hover:border-teal-200 hover:bg-teal-50/50"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-100 text-xl text-teal-700">
                    {icon}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                      {label}
                    </p>

                    <p className="mt-1 break-words text-sm font-bold text-slate-800 sm:text-base">
                      {value}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* EDIT BUTTON */}
            <div className="mt-8 border-t border-teal-50 pt-6">
              <button
                onClick={() => setEditing(true)}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-teal-100 transition hover:bg-teal-700 sm:w-auto"
              >
                <span>✎</span>
                Edit My Profile
              </button>

              <p className="mt-4 text-xs text-slate-400">
                Your account information is private. You can only edit your own profile details here.
              </p>
            </div>
          </div>
        </section>

        {/* FOOTER */}
        <div className="mt-6 text-center">
          <p className="text-xs font-medium tracking-widest text-slate-400">
            STO. ROSARIO | MEMBER PROFILE
          </p>
        </div>
      </div>

      {/* EDIT PROFILE MODAL */}
      {editing && (
        <Modal
          title="Edit My Profile"
          onClose={() => setEditing(false)}
        >
          <UserForm
            initial={user}
            submitLabel="Save Changes"
            onSubmit={handleUpdate}
            onCancel={() => setEditing(false)}
          />
        </Modal>
      )}
    </div>
  );
}
