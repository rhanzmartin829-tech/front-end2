
import { useCallback, useEffect, useMemo, useState } from "react";
import { ApiError } from "../api/http";
import { usersApi } from "../api/users";
import { useAuth } from "../context/AuthContext";
import type { User } from "../types";
import Modal from "../components/Modal";
import Toast from "../components/Toast";
import UserForm, { FormValues } from "../components/UserForm";
import UserTable from "../components/UserTable";
import { toPayload } from "../utils/payload";

export default function Users() {
  const { user: me, roleEnabled, refresh } = useAuth();

  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<User | null>(null);
  const [deleting, setDeleting] = useState<User | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [toast, setToast] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setLoadError("");

    try {
      setUsers(await usersApi.getAll());
    } catch (err) {
      setLoadError(
        err instanceof Error ? err.message : "Failed to load users."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  useEffect(() => {
    if (!toast) return;

    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();

    if (!q) return users;

    return users.filter((u) =>
      `${u.first_name} ${u.last_name} ${u.email} ${u.phone_number ?? ""}`
        .toLowerCase()
        .includes(q)
    );
  }, [users, search]);

  if (!me) return null;

  const handleCreate = async (values: FormValues) => {
    await usersApi.create(toPayload(values, roleEnabled));
    setToast({ type: "success", text: "User created successfully." });
    await loadUsers();
  };

  const handleUpdate = async (values: FormValues) => {
    if (!editing) return;

    const roleChanged =
      roleEnabled && values.role !== (editing.role ?? "user");

    await usersApi.update(editing.id, toPayload(values, roleChanged));

    if (editing.id === me.id) await refresh();

    setEditing(null);
    setToast({ type: "success", text: "User updated successfully." });
    await loadUsers();
  };

  const handleDelete = async () => {
    if (!deleting) return;

    setDeleteBusy(true);

    try {
      await usersApi.remove(deleting.id);
      setDeleting(null);
      setToast({ type: "success", text: "User deleted successfully." });
      await loadUsers();
    } catch (err) {
      setDeleting(null);
      setToast({
        type: "error",
        text:
          err instanceof ApiError ? err.message : "Delete failed.",
      });
    } finally {
      setDeleteBusy(false);
    }
  };

  return (
    <div className="min-h-screen space-y-7 bg-gradient-to-br from-emerald-50/70 via-white to-cyan-50/70">
      {toast && <Toast type={toast.type} text={toast.text} />}

      {/* PAGE HEADER */}
      <header className="relative overflow-hidden rounded-3xl border border-teal-100 bg-white p-6 shadow-sm sm:p-8">
        <div className="absolute -right-10 -top-16 h-48 w-48 rounded-full border-[25px] border-teal-50" />

        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-teal-50 px-3 py-1.5 text-xs font-bold tracking-wide text-teal-700">
              <span className="h-2 w-2 rounded-full bg-teal-500" />
              ADMINISTRATION
            </div>

            <h2 className="text-2xl font-extrabold tracking-tight text-slate-800 sm:text-3xl">
              User Management
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Manage registered accounts and member information.
            </p>
          </div>

          <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-teal-50 text-3xl">
            👥
          </div>
        </div>
      </header>

      {/* USER SUMMARY */}
      <section className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-teal-100 bg-white p-5 shadow-sm">
          <p className="text-sm font-semibold text-slate-500">
            Total Registered Users
          </p>
          <p className="mt-2 text-3xl font-extrabold text-slate-800">
            {users.length}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Accounts in the system
          </p>
        </div>

        <div className="rounded-2xl border border-teal-100 bg-white p-5 shadow-sm">
          <p className="text-sm font-semibold text-slate-500">
            Search Results
          </p>
          <p className="mt-2 text-3xl font-extrabold text-teal-700">
            {filtered.length}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Matching user accounts
          </p>
        </div>
      </section>

      {/* MAIN CONTENT */}
      <section className="grid items-start gap-6 xl:grid-cols-12">

        {/* ADD USER FORM */}
        <div className="overflow-hidden rounded-2xl border border-teal-100 bg-white shadow-sm xl:col-span-4">
          <div className="flex items-center gap-3 border-b border-teal-100 bg-gradient-to-r from-teal-50 to-emerald-50 p-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-xl shadow-sm">
              ➕
            </div>

            <div>
              <h3 className="text-lg font-bold text-slate-800">
                Add a New User
              </h3>
              <p className="text-xs text-slate-500">
                Register a new account
              </p>
            </div>
          </div>

          <div className="p-6">
            <UserForm
              submitLabel="Create User"
              onSubmit={handleCreate}
              showRole={roleEnabled}
            />
          </div>
        </div>

        {/* USER LIST */}
        <div className="overflow-hidden rounded-2xl border border-teal-100 bg-white shadow-sm xl:col-span-8">
          <div className="border-b border-teal-100 bg-gradient-to-r from-teal-50 to-emerald-50 p-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-800">
                  All Users
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  View and manage registered members
                </p>
              </div>

              <span className="w-fit rounded-full bg-white px-4 py-2 text-sm font-bold text-teal-700 shadow-sm">
                {users.length} Users
              </span>
            </div>

            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                  🔎
                </span>

                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search name, email, phone..."
                  className="w-full rounded-xl border border-teal-100 bg-white py-3 pl-11 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-teal-500 focus:ring-4 focus:ring-teal-100"
                />
              </div>

              <button
                onClick={loadUsers}
                disabled={loading}
                className="rounded-xl border border-teal-200 bg-white px-5 py-3 text-sm font-bold text-teal-700 transition hover:bg-teal-50 disabled:opacity-50"
              >
                ↻ Refresh
              </button>
            </div>
          </div>

          {loading ? (
            <div className="p-12 text-center">
              <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-teal-100 border-t-teal-600" />
              <p className="text-sm font-medium text-slate-500">
                Loading users...
              </p>
            </div>
          ) : loadError ? (
            <div className="p-10 text-center">
              <p className="text-sm font-medium text-red-600">
                {loadError}
              </p>

              <button
                onClick={loadUsers}
                className="mt-4 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-teal-700"
              >
                Try Again
              </button>
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center">
              <div className="mb-3 text-4xl">👤</div>
              <p className="text-sm font-semibold text-slate-700">
                {users.length === 0
                  ? "No users yet."
                  : "No users match your search."}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Try another search term.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <UserTable
                users={filtered}
                currentUserId={me.id}
                showRole={roleEnabled}
                onEdit={setEditing}
                onDelete={setDeleting}
              />
            </div>
          )}
        </div>
      </section>

      {/* EDIT USER MODAL */}
      {editing && (
        <Modal title="Edit User" onClose={() => setEditing(null)}>
          <UserForm
            initial={editing}
            submitLabel="Save Changes"
            onSubmit={handleUpdate}
            onCancel={() => setEditing(null)}
            showRole={roleEnabled}
            roleLocked={editing.id === me.id}
          />
        </Modal>
      )}

      {/* DELETE CONFIRMATION */}
      {deleting && (
        <Modal title="Delete User?" onClose={() => setDeleting(null)}>
          <div className="rounded-xl border border-red-100 bg-red-50 p-4">
            <p className="text-sm text-slate-700">
              Are you sure you want to delete{" "}
              <span className="font-bold text-slate-900">
                {deleting.first_name} {deleting.last_name}
              </span>
              ?
            </p>
            <p className="mt-2 text-xs text-red-600">
              This action cannot be undone.
            </p>
          </div>

          <div className="mt-6 flex justify-end gap-3">
            <button
              onClick={() => setDeleting(null)}
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              Cancel
            </button>

            <button
              onClick={handleDelete}
              disabled={deleteBusy}
              className="rounded-xl bg-red-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-red-700 disabled:opacity-60"
            >
              {deleteBusy ? "Deleting..." : "Delete User"}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
