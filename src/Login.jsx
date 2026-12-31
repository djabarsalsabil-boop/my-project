import { useState } from "react";
import { authService } from "./services/api";

function BrandLogo({ size = "md" }) {
  const dims = size === "sm" ? "w-10 h-10" : "w-12 h-12";

  return (
    <div
      className={`${dims} rounded-lg bg-white p-1.5 flex items-center justify-center shrink-0 shadow-sm`}
      aria-label="Unified Electronic Medical Record Logo"
    >
      <svg
        viewBox="0 0 120 100"
        className="w-full h-full"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect x="86" y="14" width="6" height="6" rx="1" fill="#0E7490" />
        <rect x="95" y="19" width="5" height="5" rx="1" fill="#0284C7" />
        <rect x="89" y="25" width="7" height="7" rx="1" fill="#0369A1" />
        <rect x="101" y="28" width="4" height="4" rx="1" fill="#0E7490" />
        <path
          d="M28 66C18 54 20 35 34 25C49 14 70 16 81 29"
          stroke="#0EA5A4"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        <path
          d="M91 42C94 58 84 74 68 80C52 86 35 80 26 68"
          stroke="#0284C7"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        <path
          d="M36 33C36 30.8 37.8 29 40 29H53L58 34H79C81.2 34 83 35.8 83 38V67C83 69.2 81.2 71 79 71H40C37.8 71 36 69.2 36 67V33Z"
          fill="#0369A1"
        />
        <rect x="44" y="37" width="31" height="24" rx="2" fill="#E0F2FE" />
        <circle cx="51.5" cy="43.5" r="3" fill="#0369A1" />
        <path
          d="M47 50.5C47.8 48.2 49.5 47.2 51.5 47.2C53.5 47.2 55.2 48.2 56 50.5"
          fill="#0369A1"
        />
        <rect x="59" y="41" width="12" height="2.5" rx="1.2" fill="#0284C7" />
        <rect x="59" y="46" width="9" height="2.5" rx="1.2" fill="#0284C7" />
        <path
          d="M31 46C31 43.8 32.8 42 35 42H48L53 47H77C79.2 47 81 48.8 81 51V73C81 75.2 79.2 77 77 77H35C32.8 77 31 75.2 31 73V46Z"
          fill="#075985"
        />
        <path d="M52 55H58V61H64V67H58V73H52V67H46V61H52V55Z" fill="#FFFFFF" />
        <circle
          cx="82"
          cy="68"
          r="13"
          fill="#0E7490"
          stroke="#FFFFFF"
          strokeWidth="2.5"
        />
        <path
          d="M78.5 67V64.5C78.5 62.6 80 61 82 61C84 61 85.5 62.6 85.5 64.5V67"
          stroke="#FFFFFF"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <rect x="76.5" y="66.5" width="11" height="8" rx="1.5" fill="#FFFFFF" />
        <circle cx="82" cy="70.5" r="1.3" fill="#0E7490" />
        <path
          d="M12 87H38L43 79L48 94L53 87H74L79 80L84 93L89 87H108"
          stroke="#0284C7"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

export default function Login({ onSuccess }) {
  const [account, setAccount] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    const cleanAccount = account.trim();
    const cleanPassword = password.trim();

    if (!cleanAccount || !cleanPassword) {
      setError("Please enter your ID / username and password.");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const session = await authService.login({
        identifier: cleanAccount,
        password: cleanPassword,
      });

      const resolvedRole =
        session?.role ?? session?.user?.role ?? session?.data?.role ?? "doctor";
      const resolvedIdentifier =
        session?.identifier ?? session?.user?.identifier ?? cleanAccount;
      const resolvedName =
        session?.name ??
        session?.user?.name ??
        (resolvedRole === "admin" ? "System Admin" : "");

      onSuccess?.({
        role: resolvedRole,
        identifier: resolvedIdentifier,
        name: resolvedName,
        user: session?.user || {
          role: resolvedRole,
          identifier: resolvedIdentifier,
          name: resolvedName,
        },
      });
    } catch (err) {
      setError(err?.message || "Login failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      lang="en"
      translate="no"
      className="notranslate min-h-screen bg-slate-100 flex items-center justify-center p-4"
    >
      <div className="w-full max-w-md bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="bg-sky-700 text-white px-6 py-4 flex items-center gap-3">
          <BrandLogo size="sm" />
          <div>
            <h1 className="text-base font-bold leading-tight">
              Unified Electronic Medical Record
            </h1>
            <div className="text-[11px] text-sky-100">
              Smarter healthcare - for a better future
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              ID / Username
            </label>
            <input
              type="text"
              maxLength={30}
              value={account}
              onChange={(e) => setAccount(e.target.value)}
              placeholder="National ID or username"
              autoComplete="username"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:border-sky-600"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:border-sky-600"
            />
          </div>

          {error && (
            <div className="text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-lg bg-sky-700 hover:bg-sky-800 disabled:opacity-60 text-white text-sm font-medium transition"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>
      </div>
    </div>
  );
}
