import { useEffect, useMemo, useState } from "react";

const EMPTY_DOCTOR_DATA = {
  patients: [],
  diagnoses: [],
  tests: [],
  prescriptions: [],
};

const EMPTY_PATIENT_CONTEXT = {
  id: "",
  name: "",
  dob: "",
  bloodGroup: "",
  photoUrl: "",
};

const QUICK_DIAGNOSES = [
  "Flu",
  "Hypertension",
  "Diabetes Follow-up",
  "Gastritis",
  "Migraine",
];

const QUICK_LAB_TESTS = [
  "Glucose",
  "HbA1c",
  "Hemoglobin",
  "WBC",
  "Platelets",
  "TSH",
  "Creatinine",
];

const QUICK_MEDICATIONS = [
  { name: "Paracetamol 500mg", dosage: "1 tab x 3 / 3d" },
  { name: "Amoxicillin 500mg", dosage: "1 cap x 3 / 5d" },
  { name: "Ibuprofen 400mg", dosage: "1 tab x 2 / 3d" },
  { name: "Metformin 850mg", dosage: "1 tab x 2 / 30d" },
  { name: "Omeprazole 20mg", dosage: "1 cap / morning" },
];

const LAB_REFERENCE_RANGES = {
  glucose: { min: 70, max: 126, label: "70–126" },
  fbs: { min: 70, max: 126, label: "70–126" },
  hba1c: { min: 4.0, max: 6.4, label: "4.0–6.4%" },
  hb: { min: 12.0, max: 17.5, label: "12.0–17.5" },
  hemoglobin: { min: 12.0, max: 17.5, label: "12.0–17.5" },
  wbc: { min: 4.0, max: 11.0, label: "4.0–11.0" },
  platelets: { min: 150, max: 450, label: "150–450" },
  tsh: { min: 0.4, max: 4.0, label: "0.4–4.0" },
  creatinine: { min: 0.6, max: 1.3, label: "0.6–1.3" },
};

const DOCTOR_PROFILE_STORAGE_KEY = "uemr_doctor_profile_v1";

function normalizeNationalId(value) {
  return String(value || "").replace(/\D+/g, "").trim();
}

function findReferenceRange(testName) {
  const name = String(testName || "").trim().toLowerCase();
  if (!name) return null;

  for (const [key, range] of Object.entries(LAB_REFERENCE_RANGES)) {
    if (name.includes(key)) return range;
  }
  return null;
}

function evaluateLabResult(testName, resultValue) {
  const raw = String(resultValue || "").trim().toLowerCase();
  if (!raw) return { status: "", rangeLabel: "" };

  const cleanTestName = String(testName || "").trim();
  const range = findReferenceRange(cleanTestName);
  const rangeLabel = range ? range.label : "";

  if (
    raw.includes("abnormal") ||
    raw.includes("high") ||
    raw.includes("low") ||
    raw.includes("positive") ||
    raw.includes("reactive") ||
    raw.includes("critical")
  ) {
    return { status: "Abnormal", rangeLabel };
  }

  if (
    raw.includes("normal") ||
    raw.includes("negative") ||
    raw.includes("non-reactive")
  ) {
    return { status: "Completed", rangeLabel };
  }

  const match = raw.match(/-?\d+(\.\d+)?/);
  if (!match) {
    return { status: "", rangeLabel };
  }

  const value = Number(match[0]);
  if (Number.isNaN(value)) {
    return { status: "", rangeLabel };
  }

  if (range) {
    if (value < range.min || value > range.max) {
      return { status: "Abnormal", rangeLabel };
    }
    return { status: "Completed", rangeLabel };
  }

  return { status: "", rangeLabel: "" };
}

function getStatusBadgeClass(statusValue) {
  const normalized = String(statusValue || "").trim().toLowerCase();
  if (!normalized) {
    return "bg-slate-50 text-slate-600 border-slate-200";
  }
  if (normalized.startsWith("comp")) {
    return "bg-emerald-50 text-emerald-700 border-emerald-200";
  }
  if (normalized.startsWith("abn")) {
    return "bg-rose-50 text-rose-700 border-rose-200";
  }
  if (normalized.startsWith("pend")) {
    return "bg-amber-50 text-amber-700 border-amber-200";
  }
  return "bg-sky-50 text-sky-700 border-sky-200";
}

function getStatusDotClass(statusValue) {
  const normalized = String(statusValue || "").trim().toLowerCase();
  if (normalized.startsWith("comp")) return "bg-emerald-500";
  if (normalized.startsWith("abn")) return "bg-rose-500";
  if (normalized.startsWith("pend")) return "bg-amber-400";
  return "bg-slate-300";
}

function escapeHtml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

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

function AvatarCircle({ name, src, onUpload, sizeClass = "w-10 h-10", title }) {
  const initials = (name || "")
    .replace(/^dr\.?\s*/i, "")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");

  return (
    <label
      title={title || "Upload photo"}
      className={`relative ${sizeClass} rounded-full bg-sky-100 border border-sky-300 text-sky-800 font-semibold text-xs flex items-center justify-center overflow-hidden cursor-pointer shrink-0 hover:border-sky-500 transition`}
    >
      {src ? (
        <img
          src={src}
          alt={name || "Avatar"}
          className="w-full h-full object-cover"
        />
      ) : (
        <span>{initials || "—"}</span>
      )}
      <input
        type="file"
        accept="image/*"
        onChange={onUpload}
        className="hidden"
      />
    </label>
  );
}

function NavIcon({ id }) {
  if (id === "dashboard") {
    return (
      <svg
        className="w-5 h-5 mx-auto mb-1 shrink-0"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      >
        <circle cx="12" cy="8" r="3.5" />
        <path d="M5.5 19.5a6.5 6.5 0 0 1 13 0" />
      </svg>
    );
  }
  if (id === "diagnoses") {
    return (
      <svg
        className="w-5 h-5 mx-auto mb-1 shrink-0"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      >
        <path d="M6 4v5a6 6 0 0 0 12 0V4" />
        <path d="M12 15v2a3.5 3.5 0 0 0 7 0v-2.5" />
        <circle cx="19" cy="11.5" r="1.5" />
      </svg>
    );
  }
  if (id === "tests") {
    return (
      <svg
        className="w-5 h-5 mx-auto mb-1 shrink-0"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      >
        <path d="M9 3h6" />
        <path d="M10 3v6l-5 9.5A1.5 1.5 0 0 0 6.3 21h11.4a1.5 1.5 0 0 0 1.3-2.5L14 9V3" />
      </svg>
    );
  }
  return (
    <svg
      className="w-5 h-5 mx-auto mb-1 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
    </svg>
  );
}

function EditDoctorProfileModal({ open, profile, onClose, onSave }) {
  const [contact, setContact] = useState(profile?.contact || "");

  useEffect(() => {
    if (open) {
      setContact(profile?.contact || "");
    }
  }, [open, profile]);

  if (!open) return null;

  const idPart = normalizeNationalId(profile?.id || "");
  const namePart = profile?.name || "";
  const idAndName =
    idPart && namePart ? `${idPart} / ${namePart}` : idPart || namePart || "—";
  const department = profile?.department || "—";

  function handleSubmit(e) {
    e.preventDefault();
    onSave({ contact: contact.trim() });
  }

  return (
    <div className="fixed inset-0 bg-slate-900/40 flex items-center justify-center p-4 z-50">
      <div className="w-full max-w-md bg-white rounded-xl border border-slate-200 shadow-lg overflow-hidden">
        <div className="bg-sky-700 text-white px-5 py-3.5 flex items-center justify-between">
          <span className="font-semibold text-sm">Edit profile</span>
          <button
            type="button"
            onClick={onClose}
            className="text-sky-100 hover:text-white text-sm"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-3">
          <div>
            <div className="text-xs font-medium text-slate-500 mb-1">
              ID / Full Name
            </div>
            <div className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800">
              {idAndName}
            </div>
          </div>

          <div>
            <div className="text-xs font-medium text-slate-500 mb-1">
              Department
            </div>
            <div className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800">
              {department}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Phone / Email
            </label>
            <input
              type="text"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="+213 ... / name@example.com"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:border-sky-600"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 rounded-lg bg-sky-700 hover:bg-sky-800 text-white text-xs font-medium"
            >
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function EditableSheet({
  tabId,
  title,
  columns,
  rows,
  activePatientId,
  onChangeRowById,
  onAddRow,
  rightHeader,
  enableDateSort = false,
  enableStatusBadge = false,
  minRows = 8,
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [sortOrder, setSortOrder] = useState("none");

  const processedRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = rows.filter((row) => {
      if (!q) return true;
      return columns.some((col) =>
        String(row[col.key] || "")
          .toLowerCase()
          .includes(q)
      );
    });

    if (enableDateSort && sortOrder !== "none") {
      const dateKey = columns.some((c) => c.key === "date")
        ? "date"
        : "testDate";
      list = [...list].sort((a, b) => {
        const av = String(a[dateKey] || "");
        const bv = String(b[dateKey] || "");
        return sortOrder === "asc"
          ? av.localeCompare(bv)
          : bv.localeCompare(av);
      });
    }

    return list;
  }, [rows, columns, searchQuery, enableDateSort, sortOrder]);

  const displayRows = [
    ...processedRows,
    ...Array.from({ length: Math.max(0, minRows - processedRows.length) }).map(
      (_, i) => ({
        id: `blank-${i}`,
        __blank: true,
      })
    ),
  ];

  function toggleDateSort() {
    setSortOrder((prev) =>
      prev === "none" ? "desc" : prev === "desc" ? "asc" : "none"
    );
  }

  return (
    <section className="bg-sky-50/70 rounded-xl border border-slate-200 p-4 flex flex-col min-h-[540px]">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex items-center gap-2 text-sky-900 font-semibold text-base">
            <span className="text-sky-700">
              <NavIcon id={tabId} />
            </span>
            <span>{title}</span>
          </div>

          <span className="text-[11px] px-2 py-0.5 rounded-full bg-white border border-sky-200 text-sky-800 truncate">
            {activePatientId
              ? `Patient ID: ${activePatientId}`
              : "No active patient"}
          </span>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter..."
            className="w-32 rounded-md bg-white border border-sky-200 px-2.5 py-1 text-xs text-slate-700 focus:outline-none focus:border-sky-500"
          />

          {enableDateSort && (
            <button
              type="button"
              onClick={toggleDateSort}
              className="px-2.5 py-1 rounded-md bg-white hover:bg-sky-100 border border-sky-200 text-sky-800 font-medium whitespace-nowrap"
            >
              {sortOrder === "none"
                ? "Sort Date"
                : `Date: ${sortOrder.toUpperCase()}`}
            </button>
          )}

          {activePatientId && (
            <button
              type="button"
              onClick={() => onAddRow(activePatientId)}
              className="px-2.5 py-1 rounded-md bg-sky-600 hover:bg-sky-700 text-white font-medium whitespace-nowrap"
            >
              + Active Patient
            </button>
          )}

          {rightHeader}
        </div>
      </div>

      {enableStatusBadge && (
        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 mb-2.5 px-1 select-none">
          <span className="font-medium text-slate-500">Status:</span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            Completed
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
            Abnormal
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
            Pending
          </span>
        </div>
      )}

      <div className="overflow-x-auto bg-white rounded-lg border border-slate-200 flex-1">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-sky-200/70 text-sky-900 text-xs border-b border-slate-200">
              {columns.map((col) => (
                <th key={col.key} className="py-2.5 px-3 font-medium">
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {displayRows.map((row) => {
              const isAbnormal =
                enableStatusBadge &&
                !row.__blank &&
                String(row.status || "")
                  .trim()
                  .toLowerCase()
                  .startsWith("abn");

              const refRange = enableStatusBadge
                ? findReferenceRange(row.testName)
                : null;

              return (
                <tr
                  key={row.id}
                  className={`border-b border-slate-200/80 last:border-0 min-h-11 ${
                    isAbnormal ? "bg-rose-50/40" : ""
                  }`}
                >
                  {columns.map((col) => {
                    const isPatientIdCol = col.key === "patientId";
                    const isStatusCol = enableStatusBadge && col.key === "status";
                    const isResultCol = enableStatusBadge && col.key === "result";
                    const isDosageCol =
                      tabId === "prescriptions" && col.key === "dosage";
                    const val = row.__blank ? "" : row[col.key] || "";

                    return (
                      <td
                        key={col.key}
                        className="border-r last:border-r-0 border-slate-200/70 px-2 py-1.5 align-middle"
                      >
                        {isStatusCol ? (
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`w-2.5 h-2.5 rounded-full shrink-0 ${getStatusDotClass(
                                val
                              )}`}
                            />
                            <input
                              type="text"
                              value={val}
                              list="lab-status-options"
                              onChange={(e) =>
                                onChangeRowById(
                                  row.id,
                                  col.key,
                                  e.target.value,
                                  row.__blank
                                )
                              }
                              placeholder="Pending / Completed / Abnormal"
                              className={`w-full rounded-md border px-2 py-1 text-xs font-medium focus:outline-none ${getStatusBadgeClass(
                                val
                              )}`}
                            />
                          </div>
                        ) : (
                          <div>
                            <input
                              type="text"
                              inputMode={isPatientIdCol ? "numeric" : undefined}
                              maxLength={isPatientIdCol ? 20 : undefined}
                              value={val}
                              onChange={(e) =>
                                onChangeRowById(
                                  row.id,
                                  col.key,
                                  isPatientIdCol
                                    ? normalizeNationalId(e.target.value)
                                    : e.target.value,
                                  row.__blank
                                )
                              }
                              placeholder={
                                isPatientIdCol && !row.__blank
                                  ? "ID"
                                  : isResultCol && !row.__blank
                                  ? "Value or Normal/High"
                                  : isDosageCol && !row.__blank
                                  ? "e.g. 1 tab x 2 / 5d"
                                  : ""
                              }
                              className="w-full bg-transparent text-slate-700 text-sm px-1.5 py-1 focus:outline-none focus:bg-sky-50/70 rounded"
                            />
                            {isResultCol && !row.__blank && refRange && (
                              <div className="text-[10px] text-slate-400 px-1.5 leading-tight">
                                Ref: {refRange.label}
                              </div>
                            )}
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {enableStatusBadge && (
        <datalist id="lab-status-options">
          <option value="Pending" />
          <option value="Completed" />
          <option value="Abnormal" />
        </datalist>
      )}

      <div className="mt-4 flex justify-end">
        <button
          type="button"
          onClick={() => onAddRow("")}
          className="px-4 py-1.5 rounded-full bg-sky-600 hover:bg-sky-700 text-white text-xs font-medium shadow-sm"
        >
          + Add Row
        </button>
      </div>
    </section>
  );
}

export default function DoctorWorkspace({ session, onLogout }) {
  const sessionUser = session || {};

  const [activeTab, setActiveTab] = useState("dashboard");
  const [data, setData] = useState(EMPTY_DOCTOR_DATA);
  const [activePatient, setActivePatient] = useState(EMPTY_PATIENT_CONTEXT);
  const [selectedPatientId, setSelectedPatientId] = useState("");
  const [photoUrl, setPhotoUrl] = useState(
    sessionUser.photoUrl ?? sessionUser.user?.photoUrl ?? ""
  );
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);

  const [profile, setProfile] = useState(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem(DOCTOR_PROFILE_STORAGE_KEY) || "{}"
      );
      return {
        id: normalizeNationalId(
          sessionUser.identifier || sessionUser.id || saved.id || ""
        ),
        name: sessionUser.name || saved.name || "",
        specialty: sessionUser.specialty || saved.specialty || "",
        department: sessionUser.department || saved.department || "",
        contact: sessionUser.contact || saved.contact || "",
      };
    } catch {
      return {
        id: normalizeNationalId(sessionUser.identifier || sessionUser.id || ""),
        name: sessionUser.name || "",
        specialty: sessionUser.specialty || "",
        department: sessionUser.department || "",
        contact: sessionUser.contact || "",
      };
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(DOCTOR_PROFILE_STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // Ignore storage errors
    }
  }, [profile]);

  useEffect(() => {
    // Ready for backend GET /doctor/overview
  }, []);

  useEffect(() => {
    const cleanId = normalizeNationalId(selectedPatientId);
    if (!cleanId) return;
    // Ready for backend GET /doctor/patients/:nationalId
    // Then setActivePatient((prev) => ({ ...prev, id: cleanId, name: res.name, dob: res.birthDate, bloodGroup: res.bloodGroup }))
  }, [selectedPatientId]);

  const doctorName = profile.name || "—";

  const patientIdAndName =
    activePatient.id && activePatient.name
      ? `${activePatient.id} / ${activePatient.name}`
      : activePatient.name ||
        (activePatient.id ? `${activePatient.id} / Patient` : "Patient");

  function handleDoctorPhotoChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setPhotoUrl(typeof reader.result === "string" ? reader.result : "");
    };
    reader.readAsDataURL(file);
  }

  function handlePatientPhotoChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const nextUrl = typeof reader.result === "string" ? reader.result : "";
      setActivePatient((prev) => ({ ...prev, photoUrl: nextUrl }));
    };
    reader.readAsDataURL(file);
  }

  function handleSaveProfile({ contact }) {
    setProfile((prev) => ({ ...prev, contact }));
    // Ready for backend PATCH /doctor/profile with { id: profile.id, contact }
    setIsEditProfileOpen(false);
  }

  function handleClearPatientContext() {
    setSelectedPatientId("");
    setActivePatient(EMPTY_PATIENT_CONTEXT);
  }

  function createEmptyRow(section, presetPatientId = "") {
    const cleanPresetId = normalizeNationalId(presetPatientId);
    if (section === "diagnoses") {
      return {
        id: `DG-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        patientId: cleanPresetId,
        diagnosis: "",
        date: "",
        department: profile.department || "",
      };
    }
    if (section === "tests") {
      return {
        id: `LB-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        patientId: cleanPresetId,
        testName: "",
        testDate: "",
        result: "",
        status: "",
      };
    }
    return {
      id: `RX-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      patientId: cleanPresetId,
      medication: "",
      dosage: "",
      date: "",
    };
  }

  function handleChangeRowById(section, rowId, key, value, isBlank) {
    setData((prev) => {
      const list = [...prev[section]];

      if (isBlank) {
        const baseRow = {
          ...createEmptyRow(section, activePatient.id || ""),
          [key]: value,
        };
        if (section === "tests" && (key === "result" || key === "testName")) {
          baseRow.status = evaluateLabResult(
            baseRow.testName,
            baseRow.result
          ).status;
        }
        return { ...prev, [section]: [...list, baseRow] };
      }

      const nextList = list.map((item) => {
        if (item.id !== rowId) return item;
        const updated = { ...item, [key]: value };
        if (section === "tests" && (key === "result" || key === "testName")) {
          updated.status = evaluateLabResult(
            updated.testName,
            updated.result
          ).status;
        }
        return updated;
      });

      return { ...prev, [section]: nextList };
    });
  }

  function handleAddRow(section, presetPatientId = "") {
    setData((prev) => ({
      ...prev,
      [section]: [...prev[section], createEmptyRow(section, presetPatientId)],
    }));
  }

  function handleQuickDiagnosis(diagnosisName) {
    const today = new Date().toISOString().slice(0, 10);
    setData((prev) => ({
      ...prev,
      diagnoses: [
        ...prev.diagnoses,
        {
          id: `DG-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          patientId: normalizeNationalId(activePatient.id || ""),
          diagnosis: diagnosisName,
          date: today,
          department: profile.department || "",
        },
      ],
    }));
  }

  function handleQuickLabTest(testName) {
    const today = new Date().toISOString().slice(0, 10);
    setData((prev) => ({
      ...prev,
      tests: [
        ...prev.tests,
        {
          id: `LB-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          patientId: normalizeNationalId(activePatient.id || ""),
          testName,
          testDate: today,
          result: "",
          status: "",
        },
      ],
    }));
  }

  function handleQuickMedication(med) {
    const today = new Date().toISOString().slice(0, 10);
    setData((prev) => ({
      ...prev,
      prescriptions: [
        ...prev.prescriptions,
        {
          id: `RX-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          patientId: normalizeNationalId(activePatient.id || ""),
          medication: med.name,
          dosage: med.dosage,
          date: today,
        },
      ],
    }));
  }

  function handlePrintPrescription() {
    const cleanPatientId = normalizeNationalId(activePatient.id);
    const filteredRx = cleanPatientId
      ? data.prescriptions.filter(
          (row) => normalizeNationalId(row.patientId) === cleanPatientId
        )
      : data.prescriptions;

    const rowsToPrint = filteredRx.length ? filteredRx : data.prescriptions;
    const today = new Date().toISOString().slice(0, 10);

    const rowsHtml = rowsToPrint.length
      ? rowsToPrint
          .map(
            (rx, idx) => `
              <tr>
                <td>${idx + 1}</td>
                <td>${escapeHtml(rx.patientId || cleanPatientId || "—")}</td>
                <td>${escapeHtml(rx.medication || "—")}</td>
                <td>${escapeHtml(rx.dosage || "—")}</td>
                <td>${escapeHtml(rx.date || today)}</td>
              </tr>
            `
          )
          .join("")
      : `<tr><td colspan="5" style="text-align:center;color:#64748b;">No prescriptions recorded</td></tr>`;

    const printWindow = window.open(
      "",
      "_blank",
      "width=820,height=640,noopener,noreferrer"
    );
    if (!printWindow) return;

    printWindow.document.write(`
      <!doctype html>
      <html>
        <head>
          <meta charset="utf-8" />
          <title>Prescription</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 32px; color: #0f172a; }
            .header { display: flex; justify-content: space-between; border-bottom: 2px solid #0369a1; padding-bottom: 12px; margin-bottom: 20px; }
            .title { font-size: 20px; font-weight: 700; color: #0369a1; }
            .meta { font-size: 13px; color: #475569; margin-bottom: 18px; display: flex; gap: 24px; flex-wrap: wrap; }
            table { width: 100%; border-collapse: collapse; font-size: 13px; }
            th, td { border: 1px solid #cbd5e1; padding: 10px; text-align: left; }
            th { background: #e0f2fe; color: #0c4a6e; }
            .footer { margin-top: 36px; display: flex; justify-content: space-between; font-size: 13px; color: #334155; }
          </style>
        </head>
        <body>
          <div class="header">
            <div>
              <div class="title">Medical Prescription</div>
              <div style="font-size:12px;color:#64748b;">Unified Electronic Medical Record</div>
            </div>
            <div style="font-size:13px;text-align:right;">
              <div><strong>Date:</strong> ${escapeHtml(today)}</div>
              <div><strong>Doctor:</strong> ${escapeHtml(doctorName)}</div>
            </div>
          </div>
          <div class="meta">
            <div><strong>Patient:</strong> ${escapeHtml(patientIdAndName)}</div>
            <div><strong>Department:</strong> ${escapeHtml(profile.department || "—")}</div>
          </div>
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>ID</th>
                <th>Medication</th>
                <th>Dosage</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
          <div class="footer">
            <div>Pharmacy copy / Patient copy</div>
            <div>Signature: ___________________</div>
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
  }

  return (
    <div
      lang="en"
      translate="no"
      className="notranslate min-h-screen bg-slate-100 text-slate-800 flex flex-col"
    >
      <header className="bg-sky-700 text-white px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <BrandLogo size="sm" />
          <div>
            <div className="font-semibold text-sm sm:text-base leading-tight">
              Unified Electronic Medical Record
            </div>
            <div className="text-[11px] text-sky-100">
              Smarter healthcare - for a better future
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="px-3 py-1.5 rounded-md bg-white text-sky-800 hover:bg-sky-50 text-xs font-semibold"
        >
          Logout
        </button>
      </header>

      <div className="flex flex-1">
        <aside className="w-44 bg-white border-r border-slate-200 p-2.5 space-y-2.5 shrink-0">
          <div className="p-2.5 rounded-xl bg-sky-50/80 border border-sky-100 space-y-2">
            <div className="flex items-center gap-2">
              <AvatarCircle
                name={doctorName}
                src={photoUrl}
                onUpload={handleDoctorPhotoChange}
                title="Upload doctor photo"
              />
              <div className="min-w-0">
                <div className="text-xs font-semibold text-sky-950 truncate">
                  {doctorName}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsEditProfileOpen(true)}
              className="w-full py-1.5 px-2 rounded-lg bg-white hover:bg-sky-100 border border-sky-200 text-sky-800 text-[11px] font-medium transition"
            >
              Edit profile
            </button>
          </div>

          <div className="space-y-1.5">
            {[
              { id: "dashboard", label: "Dashboard" },
              { id: "diagnoses", label: "Diagnoses" },
              { id: "tests", label: "Lab Tests" },
              { id: "prescriptions", label: "Prescriptions" },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full text-center px-2 py-3 rounded-lg text-xs font-medium transition ${
                  activeTab === item.id
                    ? "bg-sky-700 text-white"
                    : "bg-sky-50/70 text-sky-900 hover:bg-sky-100"
                }`}
              >
                <NavIcon id={item.id} />
                <div>{item.label}</div>
              </button>
            ))}
          </div>
        </aside>

        <main className="flex-1 p-4 space-y-4">
          {activeTab === "dashboard" && (
            <>
              <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <AvatarCircle
                    name={activePatient.name || "Patient"}
                    src={activePatient.photoUrl}
                    onUpload={handlePatientPhotoChange}
                    sizeClass="w-12 h-12"
                    title="Upload patient photo"
                  />

                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-sky-950 truncate">
                      {patientIdAndName}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                      <span className="px-2.5 py-0.5 rounded-md bg-sky-50 border border-sky-200 text-sky-900">
                        DOB: {activePatient.dob || "—"}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-md bg-sky-50 border border-sky-200 text-sky-900">
                        Blood Group: {activePatient.bloodGroup || "—"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={20}
                    value={selectedPatientId}
                    onChange={(e) => {
                      const nextId = normalizeNationalId(e.target.value);
                      setSelectedPatientId(nextId);
                      setActivePatient((prev) => ({ ...prev, id: nextId }));
                    }}
                    placeholder="Enter ID"
                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm focus:outline-none focus:border-sky-600"
                  />
                  {(selectedPatientId || activePatient.photoUrl) && (
                    <button
                      type="button"
                      onClick={handleClearPatientContext}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-600 hover:bg-slate-50"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white rounded-xl border border-slate-200 p-4">
                  <div className="text-xs text-slate-500">Diagnoses</div>
                  <div className="text-lg font-semibold mt-1">
                    {data.diagnoses.length}
                  </div>
                  <div className="text-xs text-slate-400 mt-1">
                    No records yet
                  </div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-4">
                  <div className="text-xs text-slate-500">Lab Tests</div>
                  <div className="text-lg font-semibold mt-1">
                    {data.tests.length}
                  </div>
                  <div className="text-xs text-slate-400 mt-1">
                    Awaiting backend sync
                  </div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-4">
                  <div className="text-xs text-slate-500">Prescriptions</div>
                  <div className="text-lg font-semibold mt-1">
                    {data.prescriptions.length}
                  </div>
                  <div className="text-xs text-slate-400 mt-1">
                    Awaiting backend sync
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
                <section className="xl:col-span-2 bg-sky-50/70 rounded-xl border border-slate-200 p-4 min-h-[260px] flex flex-col">
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="text-sm font-semibold text-sky-950">
                      Recent Clinical Activity
                    </h2>
                    <span className="text-[11px] px-2.5 py-0.5 rounded-md bg-white border border-sky-200 text-sky-800">
                      Empty state
                    </span>
                  </div>

                  <div className="flex-1 bg-white rounded-lg border border-slate-200 flex flex-col items-center justify-center p-6 text-center">
                    <div className="text-sm font-medium text-slate-700">
                      No records loaded yet
                    </div>
                    <div className="text-xs text-slate-400 mt-1">
                      Select a tab on the left to add rows or connect the
                      backend API.
                    </div>
                  </div>
                </section>

                <section className="bg-white rounded-xl border border-slate-200 p-4 flex flex-col gap-3">
                  <h2 className="text-sm font-semibold text-sky-950">
                    Quick Navigation
                  </h2>
                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={() => setActiveTab("diagnoses")}
                      className="w-full text-left px-3 py-2 rounded-lg bg-sky-50/70 hover:bg-sky-100 text-sky-900 text-xs font-medium transition"
                    >
                      Open Diagnoses Sheet
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab("tests")}
                      className="w-full text-left px-3 py-2 rounded-lg bg-sky-50/70 hover:bg-sky-100 text-sky-900 text-xs font-medium transition"
                    >
                      Open Lab Tests Sheet
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab("prescriptions")}
                      className="w-full text-left px-3 py-2 rounded-lg bg-sky-50/70 hover:bg-sky-100 text-sky-900 text-xs font-medium transition"
                    >
                      Open Prescriptions Sheet
                    </button>
                  </div>
                </section>
              </div>
            </>
          )}

          {activeTab === "diagnoses" && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2 bg-white rounded-xl border border-slate-200 px-3 py-2">
                <span className="text-[11px] font-semibold text-sky-900 mr-1">
                  Quick Diagnosis:
                </span>
                {QUICK_DIAGNOSES.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => handleQuickDiagnosis(item)}
                    className="px-2.5 py-1 rounded-full bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-800 text-[11px] font-medium transition"
                  >
                    + {item}
                  </button>
                ))}
              </div>

              <EditableSheet
                tabId="diagnoses"
                title="Diagnoses"
                rows={data.diagnoses}
                activePatientId={activePatient.id}
                enableDateSort
                onChangeRowById={(id, k, v, b) =>
                  handleChangeRowById("diagnoses", id, k, v, b)
                }
                onAddRow={(presetId) => handleAddRow("diagnoses", presetId)}
                rightHeader={
                  <span className="px-2.5 py-1 rounded-md bg-white border border-sky-200 text-sky-800 whitespace-nowrap">
                    Records: {data.diagnoses.length}
                  </span>
                }
                columns={[
                  { key: "patientId", label: "ID" },
                  { key: "diagnosis", label: "Diagnosis" },
                  { key: "department", label: "Department" },
                  { key: "date", label: "Date" },
                ]}
              />
            </div>
          )}

          {activeTab === "tests" && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2 bg-white rounded-xl border border-slate-200 px-3 py-2">
                <span className="text-[11px] font-semibold text-sky-900 mr-1">
                  Quick Lab Test:
                </span>
                {QUICK_LAB_TESTS.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => handleQuickLabTest(item)}
                    className="px-2.5 py-1 rounded-full bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-800 text-[11px] font-medium transition"
                  >
                    + {item}
                  </button>
                ))}
              </div>

              <EditableSheet
                tabId="tests"
                title="Lab Tests"
                rows={data.tests}
                activePatientId={activePatient.id}
                enableStatusBadge
                onChangeRowById={(id, k, v, b) =>
                  handleChangeRowById("tests", id, k, v, b)
                }
                onAddRow={(presetId) => handleAddRow("tests", presetId)}
                rightHeader={
                  <span className="px-2.5 py-1 rounded-md bg-white border border-sky-200 text-sky-800 whitespace-nowrap">
                    Records: {data.tests.length}
                  </span>
                }
                columns={[
                  { key: "patientId", label: "ID" },
                  { key: "testName", label: "Test Name" },
                  { key: "result", label: "Result" },
                  { key: "status", label: "Status" },
                  { key: "testDate", label: "Date" },
                ]}
              />
            </div>
          )}

          {activeTab === "prescriptions" && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 bg-white rounded-xl border border-slate-200 px-3 py-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-semibold text-sky-900 mr-1">
                    Quick Medication:
                  </span>
                  {QUICK_MEDICATIONS.map((item) => (
                    <button
                      key={item.name}
                      type="button"
                      onClick={() => handleQuickMedication(item)}
                      className="px-2.5 py-1 rounded-full bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-800 text-[11px] font-medium transition"
                    >
                      + {item.name}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handlePrintPrescription}
                  className="px-3 py-1 rounded-md bg-sky-700 hover:bg-sky-800 text-white text-xs font-medium whitespace-nowrap"
                >
                  Print Rx
                </button>
              </div>

              <EditableSheet
                tabId="prescriptions"
                title="Prescriptions"
                rows={data.prescriptions}
                activePatientId={activePatient.id}
                onChangeRowById={(id, k, v, b) =>
                  handleChangeRowById("prescriptions", id, k, v, b)
                }
                onAddRow={(presetId) => handleAddRow("prescriptions", presetId)}
                rightHeader={
                  <span className="px-2.5 py-1 rounded-md bg-white border border-sky-200 text-sky-800 whitespace-nowrap">
                    Records: {data.prescriptions.length}
                  </span>
                }
                columns={[
                  { key: "patientId", label: "ID" },
                  { key: "medication", label: "Medication" },
                  { key: "dosage", label: "Dosage" },
                  { key: "date", label: "Date" },
                ]}
              />
            </div>
          )}
        </main>
      </div>

      <EditDoctorProfileModal
        open={isEditProfileOpen}
        profile={profile}
        onClose={() => setIsEditProfileOpen(false)}
        onSave={handleSaveProfile}
      />
    </div>
  );
}
