import { useEffect, useState } from "react";

const EMPTY_PATIENT = {
  id: "",
  name: "",
  dob: "",
  bloodGroup: "",
  allergies: "",
  contact: "",
  photoUrl: "",
};

const EMPTY_RECORDS = {
  examinations: [],
  tests: [],
  prescriptions: [],
  appointments: [],
};

function normalizeNationalId(value) {
  return String(value || "").replace(/\D+/g, "").trim();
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

function NavIcon({ id }) {
  if (id === "patient") {
    return (
      <svg
        className="w-5 h-5 mx-auto mb-1"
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
  if (id === "examinations") {
    return (
      <svg
        className="w-5 h-5 mx-auto mb-1"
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
        className="w-5 h-5 mx-auto mb-1"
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
      className="w-5 h-5 mx-auto mb-1"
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

function PatientAvatar({ name, src, onUpload }) {
  const initials = (name || "PT")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");

  return (
    <label
      title="Change patient photo"
      className="relative w-10 h-10 rounded-full bg-sky-100 border border-sky-300 text-sky-800 font-semibold text-xs flex items-center justify-center overflow-hidden cursor-pointer shrink-0 hover:border-sky-500 transition"
    >
      {src ? (
        <img
          src={src}
          alt={name || "Patient"}
          className="w-full h-full object-cover"
        />
      ) : (
        <span>{initials || "PT"}</span>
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

function StatusBadge({ value }) {
  const normalized = String(value || "")
    .trim()
    .toLowerCase();

  if (normalized === "normal") {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-emerald-50 text-emerald-700 border border-emerald-200">
        ● Normal
      </span>
    );
  }
  if (normalized === "high") {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-rose-50 text-rose-600 border border-rose-200">
        ▲ High
      </span>
    );
  }
  if (normalized === "low") {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-amber-50 text-amber-700 border border-amber-200">
        ▼ Low
      </span>
    );
  }
  return <span className="text-slate-400 text-xs">{value || "—"}</span>;
}

function ProfileModal({ patientInfo, sessionUser, onClose, onSave }) {
  const initialContact =
    patientInfo.contact ||
    [patientInfo.phone, patientInfo.email].filter(Boolean).join(" / ");

  const [contact, setContact] = useState(initialContact);

  const idText = normalizeNationalId(
    patientInfo.id || sessionUser?.identifier || sessionUser?.id || ""
  );
  const nameText = patientInfo.name || sessionUser?.name || "Patient";
  const idAndNameText = idText ? `${idText} / ${nameText}` : nameText;

  function handleSubmit(e) {
    e.preventDefault();
    onSave({
      ...patientInfo,
      id: idText || normalizeNationalId(patientInfo.id),
      contact: contact.trim(),
    });
    onClose();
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
              {idAndNameText}
            </div>
          </div>

          <div>
            <div className="text-xs font-medium text-slate-500 mb-1">
              Date of Birth
            </div>
            <div className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800">
              {patientInfo.dob || "—"}
            </div>
          </div>

          <div>
            <div className="text-xs font-medium text-slate-500 mb-1">
              Blood Group
            </div>
            <div className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800">
              {patientInfo.bloodGroup || "—"}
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

function ReadOnlySheet({
  tabId,
  title,
  columns,
  rows,
  loading,
  rightHeader,
  emptyMessage = "No records available yet.",
  minRows = 8,
}) {
  const displayRows =
    rows.length > 0
      ? [
          ...rows,
          ...Array.from({ length: Math.max(0, minRows - rows.length) }).map(
            (_, i) => ({
              id: `blank-${i}`,
              __blank: true,
            })
          ),
        ]
      : Array.from({ length: minRows }).map((_, i) => ({
          id: `empty-${i}`,
          __blank: true,
        }));

  return (
    <section className="bg-sky-50/70 rounded-xl border border-slate-200 p-4 flex flex-col min-h-[540px]">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-2 text-sky-900 font-semibold text-base">
          <span className="text-sky-700">
            <NavIcon id={tabId} />
          </span>
          <span>{title}</span>
        </div>
        <div className="flex items-center gap-2 text-xs">{rightHeader}</div>
      </div>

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
            {loading ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="py-8 text-center text-slate-500"
                >
                  Loading...
                </td>
              </tr>
            ) : (
              displayRows.map((row, index) => (
                <tr
                  key={row.id}
                  className="border-b border-slate-200/80 last:border-0 h-11 hover:bg-sky-50/40"
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className="border-r border-slate-200/70 last:border-r-0 px-3 py-2 text-slate-700"
                    >
                      {row.__blank ? (
                        index === 0 && rows.length === 0 && col === columns[0] ? (
                          <span className="text-xs text-slate-400">
                            {emptyMessage}
                          </span>
                        ) : (
                          <span className="text-slate-300">—</span>
                        )
                      ) : col.key === "status" ? (
                        <StatusBadge value={row[col.key]} />
                      ) : (
                        <span>{row[col.key] || "—"}</span>
                      )}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default function PatientWorkspace({ session, onLogout }) {
  const sessionUser = session || {};
  const sessionId = normalizeNationalId(
    sessionUser.identifier || sessionUser.id || ""
  );

  const [activeTab, setActiveTab] = useState("patient");
  const [patientInfo, setPatientInfo] = useState({
    ...EMPTY_PATIENT,
    id: sessionId,
    name: sessionUser.name || "",
  });
  const [isEditingProfile, setIsEditingProfile] = useState(false);

  const [records] = useState({
    ...EMPTY_RECORDS,
    loading: false,
    error: null,
  });

  useEffect(() => {
    setPatientInfo((prev) => ({
      ...prev,
      id: normalizeNationalId(prev.id) || sessionId,
      name: prev.name || sessionUser.name || "",
    }));
  }, [sessionId, sessionUser.name]);

  useEffect(() => {
    const cleanId = normalizeNationalId(patientInfo.id || sessionId);
    if (!cleanId) return;
    // Ready for backend GET /patient/profile/:nationalId & GET /patient/records/:nationalId
  }, [patientInfo.id, sessionId]);

  function handlePhotoChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setPatientInfo((prev) => ({
        ...prev,
        photoUrl: typeof reader.result === "string" ? reader.result : "",
      }));
    };
    reader.readAsDataURL(file);
  }

  const { examinations, tests, prescriptions, appointments, loading, error } =
    records;
  const latestExam = examinations[examinations.length - 1];
  const nextAppointment = appointments[0];
  const labAlerts = tests.filter(
    (t) => t.status && t.status.toLowerCase() !== "normal"
  ).length;
  const activeRxCount = prescriptions.filter((p) => p.active !== false).length;

  const displayPatientName = patientInfo.name || sessionUser.name || "Patient";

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

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onLogout}
            className="px-3 py-1.5 rounded-md bg-white text-sky-800 hover:bg-sky-50 text-xs font-semibold"
          >
            Logout
          </button>
        </div>
      </header>

      <div className="flex flex-1">
        <aside className="w-44 bg-white border-r border-slate-200 p-2.5 space-y-2.5 shrink-0">
          <div className="p-2.5 rounded-xl bg-sky-50/80 border border-sky-100 space-y-2">
            <div className="flex items-center gap-2">
              <PatientAvatar
                name={displayPatientName}
                src={patientInfo.photoUrl}
                onUpload={handlePhotoChange}
              />
              <div className="min-w-0">
                <div className="text-xs font-semibold text-sky-950 truncate">
                  {displayPatientName}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsEditingProfile(true)}
              className="w-full py-1.5 px-2 rounded-lg bg-white hover:bg-sky-100 border border-sky-200 text-sky-800 text-[11px] font-medium transition"
            >
              Edit profile
            </button>
          </div>

          <div className="space-y-1.5">
            {[
              { id: "patient", label: "Dashboard" },
              { id: "examinations", label: "Examinations" },
              { id: "tests", label: "Medical Tests" },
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
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3">
              {error}
            </div>
          )}

          {activeTab === "patient" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              <div className="bg-white rounded-xl border border-slate-200 p-4">
                <div className="text-xs text-slate-500">Latest Examination</div>
                <div className="text-base font-semibold mt-1">
                  {latestExam
                    ? latestExam.examinationName
                    : "No visits recorded"}
                </div>
                <div className="text-xs text-slate-400 mt-1">
                  {latestExam ? latestExam.date : "Awaiting backend sync"}
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 p-4">
                <div className="text-xs text-slate-500">Lab Alerts</div>
                <div className="text-base font-semibold mt-1">
                  {labAlerts} Attention · {tests.length} Total
                </div>
                <div className="text-xs text-slate-400 mt-1">
                  Normal · High · Low
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 p-4">
                <div className="text-xs text-slate-500">Active Prescriptions</div>
                <div className="text-base font-semibold mt-1">
                  {activeRxCount} Active · {prescriptions.length} Total
                </div>
                <div className="text-xs text-slate-400 mt-1">
                  {activeRxCount
                    ? "Current regimen active"
                    : "No active medications"}
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 p-4">
                <div className="text-xs text-slate-500">Next Appointment</div>
                <div className="text-base font-semibold mt-1">
                  {nextAppointment
                    ? nextAppointment.title || "Scheduled visit"
                    : "No upcoming visits"}
                </div>
                <div className="text-xs text-slate-400 mt-1">
                  {nextAppointment
                    ? nextAppointment.date || "Date pending"
                    : "Awaiting backend sync"}
                </div>
              </div>
            </div>
          )}

          {activeTab === "examinations" && (
            <ReadOnlySheet
              tabId="examinations"
              title="Examinations"
              rows={examinations}
              loading={loading}
              emptyMessage="No examinations recorded yet."
              rightHeader={
                <>
                  <span className="px-2.5 py-1 rounded-md bg-white border border-sky-200 text-sky-800">
                    Visits: {examinations.length}
                  </span>
                  <span className="px-2.5 py-1 rounded-md bg-white border border-slate-200 text-slate-500">
                    Last: {latestExam?.date || "—"}
                  </span>
                </>
              }
              columns={[
                { key: "examinationName", label: "Examination Name" },
                { key: "date", label: "Date" },
                { key: "doctor", label: "Doctor" },
                { key: "department", label: "Department" },
                { key: "diagnosis", label: "Diagnosis" },
              ]}
            />
          )}

          {activeTab === "tests" && (
            <ReadOnlySheet
              tabId="tests"
              title="Medical Tests"
              rows={tests}
              loading={loading}
              emptyMessage="No medical tests recorded yet."
              rightHeader={
                <div className="flex items-center gap-3 text-slate-500">
                  <span>Status:</span>
                  <span className="text-emerald-700">● Normal</span>
                  <span className="text-rose-600">▲ High</span>
                  <span className="text-amber-600">▼ Low</span>
                </div>
              }
              columns={[
                { key: "testName", label: "Test Name" },
                { key: "testDate", label: "Test Date" },
                { key: "laboratory", label: "Laboratory" },
                { key: "result", label: "Result" },
                { key: "normalRange", label: "Normal Range" },
                { key: "status", label: "Status" },
              ]}
            />
          )}

          {activeTab === "prescriptions" && (
            <ReadOnlySheet
              tabId="prescriptions"
              title="Prescriptions"
              rows={prescriptions}
              loading={loading}
              emptyMessage="No prescriptions recorded yet."
              rightHeader={
                <span className="px-2.5 py-1 rounded-md bg-white border border-sky-200 text-sky-800">
                  Active Rx: {activeRxCount}
                </span>
              }
              columns={[
                { key: "medication", label: "Medication" },
                { key: "date", label: "Date" },
                { key: "doctor", label: "Doctor" },
                { key: "dosage", label: "Dosage" },
                { key: "notes", label: "Notes" },
              ]}
            />
          )}
        </main>
      </div>

      {isEditingProfile && (
        <ProfileModal
          patientInfo={patientInfo}
          sessionUser={sessionUser}
          onClose={() => setIsEditingProfile(false)}
          onSave={setPatientInfo}
        />
      )}
    </div>
  );
}
