import { useEffect, useState } from "react";
import Login from "./Login.jsx";
import DoctorWorkspace from "./DoctorWorkspace.jsx";
import PatientWorkspace from "./PatientWorkspace.jsx";
import AdminWorkspace from "./AdminWorkspace.jsx";

const SESSION_STORAGE_KEY = "semahealth_session";

function normalizeRole(value) {
  const normalized = String(value || "").trim().toLowerCase();
  if (["doctor", "dr", "doc"].includes(normalized)) return "doctor";
  if (["patient", "pt", "pat"].includes(normalized)) return "patient";
  if (["admin", "administrator", "adm"].includes(normalized)) return "admin";
  return "";
}

function extractRole(payload) {
  if (!payload) return "";
  if (typeof payload === "string") return normalizeRole(payload);
  return normalizeRole(
    payload.role ?? payload.user?.role ?? payload.data?.role ?? ""
  );
}

function extractIdentifier(payload) {
  if (!payload || typeof payload !== "object") return "";
  return String(
    payload.identifier ?? payload.user?.identifier ?? payload.username ?? ""
  ).trim();
}

function readSavedSession() {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    const role = extractRole(parsed);
    if (!role) return null;
    const identifier = extractIdentifier(parsed);
    return { ...parsed, role, identifier };
  } catch {
    return null;
  }
}

export default function App() {
  const [session, setSession] = useState(() => readSavedSession());
  const role = extractRole(session);

  useEffect(() => {
    try {
      if (session && role) {
        const identifier = extractIdentifier(session);
        localStorage.setItem(
          SESSION_STORAGE_KEY,
          JSON.stringify({ ...session, role, identifier })
        );
      } else {
        localStorage.removeItem(SESSION_STORAGE_KEY);
      }
    } catch {
      // تجاهل أخطاء التخزين المحلي
    }
  }, [session, role]);

  const handleLoginSuccess = (nextSession) => {
    const resolvedRole = extractRole(nextSession);
    if (!resolvedRole) return;

    const identifier = extractIdentifier(nextSession);
    const normalizedSession =
      typeof nextSession === "object" && nextSession !== null
        ? { ...nextSession, role: resolvedRole, identifier }
        : { role: resolvedRole, identifier };

    setSession(normalizedSession);
  };

  const handleLogout = () => {
    setSession(null);
  };

  if (!role) {
    return <Login onSuccess={handleLoginSuccess} />;
  }

  if (role === "doctor") {
    return <DoctorWorkspace session={session} onLogout={handleLogout} />;
  }

  if (role === "admin") {
    return <AdminWorkspace session={session} onLogout={handleLogout} />;
  }

  return <PatientWorkspace session={session} onLogout={handleLogout} />;
}
