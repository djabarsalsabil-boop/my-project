function normalizeNationalId(value) {
  return String(value || "").replace(/\D+/g, "").trim();
}

const DEMO_ACCOUNTS_BY_NATIONAL_ID = {
  "1001": { role: "doctor", name: "" },
  "1002": { role: "doctor", name: "" },
  "2001": { role: "patient", name: "" },
  "2002": { role: "patient", name: "" },
};

function resolveRole(input, identifier) {
  if (input && typeof input === "object") {
    const raw = String(
      input.role ?? input.user?.role ?? input.accountType ?? input.type ?? ""
    )
      .trim()
      .toLowerCase();

    if (["patient", "pt", "pat"].includes(raw)) return "patient";
    if (["admin", "administrator", "adm"].includes(raw)) return "admin";
    if (["doctor", "dr", "doc"].includes(raw)) return "doctor";
  }

  const normalizedId = String(identifier || "").trim().toLowerCase();
  if (normalizedId === "admin" || normalizedId.startsWith("ad")) {
    return "admin";
  }

  const cleanNationalId = normalizeNationalId(identifier);
  if (DEMO_ACCOUNTS_BY_NATIONAL_ID[cleanNationalId]?.role) {
    return DEMO_ACCOUNTS_BY_NATIONAL_ID[cleanNationalId].role;
  }

  if (normalizedId.startsWith("pt") || normalizedId.includes("patient")) {
    return "patient";
  }

  return "doctor";
}

export const authService = {
  async login(credentialsOrId, password) {
    const obj =
      credentialsOrId && typeof credentialsOrId === "object"
        ? credentialsOrId
        : {};

    const rawIdentifier = String(
      typeof credentialsOrId === "string"
        ? credentialsOrId
        : obj.identifier ?? obj.username ?? obj.email ?? ""
    ).trim();

    const role = resolveRole(obj, rawIdentifier);
    const cleanNationalId = normalizeNationalId(rawIdentifier);
    const demoAccount = DEMO_ACCOUNTS_BY_NATIONAL_ID[cleanNationalId];

    const resolvedId =
      role === "admin"
        ? rawIdentifier || "admin"
        : cleanNationalId || rawIdentifier;

    const name =
      obj.name ??
      obj.user?.name ??
      demoAccount?.name ??
      (role === "admin" ? "System Admin" : "");

    const session = { role, identifier: resolvedId, name };

    return {
      ...session,
      user: session,
      data: session,
      passwordProvided: Boolean(password),
    };
  },

  async logout() {
    return true;
  },
};

export default authService;
