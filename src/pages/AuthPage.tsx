
import { FormEvent, useState } from "react";
import { ApiError } from "../api/http";
import { APP_NAME } from "../config";
import { useAuth } from "../context/AuthContext";
import UserForm, { FormValues } from "../components/UserForm";
import { toPayload } from "../utils/payload";

const inputClass =
  "w-full rounded-full border border-slate-200 bg-white px-5 py-3.5 text-base text-slate-800 placeholder-slate-400 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-100";

function LoginForm() {
  const { login, notice } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!email.trim() || !password) {
      setError("Enter your email and password.");
      return;
    }

    setError("");
    setSubmitting(true);

    try {
      await login(email.trim(), password);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      {(error || notice) && (
        <div className={
          "rounded-xl border p-3 text-sm " +
          (error
            ? "border-red-200 bg-red-50 text-red-700"
            : "border-amber-200 bg-amber-50 text-amber-800")
        }>
          {error || notice}
        </div>
      )}

      <label className="block">
        <span className="mb-2 block text-lg font-semibold text-slate-800">
          Email Address
        </span>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email"
          autoComplete="email"
          className={inputClass}
        />
      </label>

      <label className="block">
        <span className="mb-2 block text-lg font-semibold text-slate-800">
          Password
        </span>
        <div className="relative">
          <input
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            autoComplete="current-password"
            className={inputClass + " pr-20"}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute inset-y-0 right-0 px-5 text-sm font-semibold text-teal-700"
          >
            {showPassword ? "Hide" : "Show"}
          </button>
        </div>
      </label>

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-full bg-teal-600 px-5 py-4 text-lg font-bold text-white shadow-lg shadow-teal-100 transition hover:bg-teal-700 disabled:opacity-60"
      >
        {submitting ? "Logging in..." : "Log in  ›"}
      </button>
    </form>
  );
}

export default function AuthPage() {
  const { register } = useAuth();
  const [mode, setMode] = useState<"login" | "register">("login");

  const handleRegister = async (values: FormValues) => {
    await register(toPayload(values));
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-100 p-4 sm:p-8">
      <div className="grid w-full max-w-6xl overflow-hidden rounded-[30px] border border-white bg-white shadow-2xl shadow-teal-900/15 lg:grid-cols-2">

        {/* LEFT: LOGIN FORM */}
        <section className="flex flex-col justify-center p-7 sm:p-10 lg:p-12">

          <header className="mb-7">
            <div className="flex items-center gap-4">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-teal-600 text-4xl font-extrabold text-white">
                SR
              </div>

              <div>
                <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                  {APP_NAME}
                </h1>
                <p className="mt-1 text-base text-slate-600">
                  Secure Account Access
                </p>
                <div className="mt-3 h-1 w-36 rounded-full bg-teal-600" />
              </div>
            </div>
          </header>

          {/* TABS */}
          <div className="mb-6 grid grid-cols-2 rounded-full border border-teal-100 bg-teal-50 p-1">
            {(["login", "register"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={
                  "rounded-full py-3 text-base font-bold transition " +
                  (mode === m
                    ? "bg-teal-600 text-white shadow-md"
                    : "text-slate-700 hover:bg-teal-100")
                }
              >
                {m === "login" ? "Log in" : "Register"}
              </button>
            ))}
          </div>

          {/* FORM */}
          {mode === "login" ? (
            <LoginForm />
          ) : (
            <UserForm
              submitLabel="Create account"
              onSubmit={handleRegister}
            />
          )}

          <p className="mt-7 text-center text-base text-slate-700">
            {mode === "login"
              ? "No account yet? "
              : "Already registered? "}
            <button
              type="button"
              onClick={() =>
                setMode(mode === "login" ? "register" : "login")
              }
              className="font-bold text-teal-700 underline underline-offset-4 hover:text-teal-900"
            >
              {mode === "login" ? "Register here" : "Log in here"}
            </button>
          </p>
        </section>

        {/* RIGHT: ACTUAL GENERATED IMAGE */}
        <div className="relative hidden min-h-[620px] overflow-hidden bg-teal-700 lg:block">
          <img
            src="/sto-rosario-right-panel.webp"
            alt="STO. ROSARIO church and branding"
            className="absolute inset-0 h-full w-full object-cover"
          />
        </div>

        {/* MOBILE IMAGE */}
        <div className="h-64 overflow-hidden bg-teal-700 lg:hidden">
          <img
            src="/sto-rosario-right-panel.webp"
            alt="STO. ROSARIO church and branding"
            className="h-full w-full object-cover"
          />
        </div>

      </div>
    </main>
  );
}
