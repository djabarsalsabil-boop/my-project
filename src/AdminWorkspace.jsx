import { useEffect, useMemo, useState } from "react";

const INITIAL_UNITS = [
  { id: "hospital", name: "Main Hospital", type: "Hospital", status: "Active" },
  { id: "laboratory", name: "Central Lab", type: "Laboratory", status: "Active" },
  { id: "pharmacy", name: "Central Pharmacy", type: "Pharmacy", status: "Active" },
];

const EMPTY_ADMIN_DATA = {
  doctors: [],
  patients: [],
  units: INITIAL_UNITS,
};

const KNOWN_PATIENTS_BY_ID = {
  // Ready to merge with backend lookup GET /admin/patients/:nationalId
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

function AvatarCircle({ name, src, onUpload, sizeClass = "w-10 h-10", title }) {
  const displayInitials = "AD";

  return (
    <label
      title={title || "Upload photo"}
      className={`relative ${sizeClass} rounded-full bg-sky-100 border border-sky-300 text-sky-800 font-semibold text-xs flex items-center justify-center overflow-hidden cursor-pointer shrink-0 hover:border-sky-500 transition`}
    >
      {src ? (
        <img
          src={src}
          alt={name || "Admin Avatar"}
          className="w-full h-full object-cover"
        />
      ) : (
        <span>{displayInitials}</span>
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

function AddAccountModal({
  open,
  section,
  existingPatients = [],
  onClose,
  onCreate,
}) {
  const [nationalId, setNationalId] = useState("");
  const [name, setName] = useState("");
  const [department, setDepartment] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [bloodGroup, setBloodGroup] = useState("");
  const [contact, setContact] = useState("");
  const [password, setPassword] = useState("");
  const [autoFilled, setAutoFilled] = useState(false);

  if (!open) return null;

  const isPatient = section === "patients";

  function handleNationalIdChange(value) {
    const cleaned = normalizeNationalId(value);
    setNationalId(cleaned);

    if (!isPatient) return;

    const matched =
      existingPatients.find(
        (p) => normalizeNationalId(p.id) === cleaned && cleaned.length > 0
      ) || KNOWN_PATIENTS_BY_ID[cleaned];

    if (matched) {
      if (matched.name) setName(matched.name);
      if (matched.birthDate) setBirthDate(matched.birthDate);
      if (matched.bloodGroup) setBloodGroup(matched.bloodGroup);
      if (matched.contact || matched.email) {
        setContact(matched.contact || matched.email);
      }
      setAutoFilled(true);
    } else if (autoFilled) {
      setBirthDate("");
      setBloodGroup("");
      setAutoFilled(false);
    }
  }

  function resetAndClose() {
    setNationalId("");
    setName("");
    setDepartment("");
    setBirthDate("");
    setBloodGroup("");
    setContact("");
    setPassword("");
    setAutoFilled(false);
    onClose();
  }

  function handleSubmit(e) {
    e.preventDefault();
    const cleanId = normalizeNationalId(nationalId);
    if (!cleanId || !name.trim()) return;

    onCreate({
      id: cleanId,
      name: name.trim(),
      department: department.trim(),
      birthDate: birthDate.trim(),
      bloodGroup: bloodGroup.trim(),
      contact: contact.trim(),
      password,
      status: "Active",
    });

    resetAndClose();
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-xl bg-white border border-slate-200 p-5 shadow-lg">
        <div className="text-base font-semibold text-sky-950 mb-3">
          {isPatient ? "Add Patient Account" : "Add Doctor Account"}
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 text-sm">
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs text-slate-600">ID</label>
              {isPatient && autoFilled && (
                <span className="text-[11px] text-emerald-700 font-medium">
                  Auto-filled from record
                </span>
              )}
            </div>
            <input
              type="text"
              required
              inputMode="numeric"
              maxLength={20}
              placeholder="National ID..."
              value={nationalId}
              onChange={(e) => handleNationalIdChange(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:outline-none focus:border-sky-500"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-600 mb-1">Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:outline-none focus:border-sky-500"
            />
          </div>

          {isPatient ? (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-600 mb-1">
                  Birth Date
                </label>
                <input
                  type="date"
                  lang="en-CA"
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 bg-white text-slate-700 focus:outline-none focus:border-sky-500"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">
                  Blood Group
                </label>
                <input
                  type="text"
                  placeholder="O+, A-..."
                  value={bloodGroup}
                  onChange={(e) => setBloodGroup(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 bg-white text-slate-700 focus:outline-none focus:border-sky-500"
                />
              </div>
            </div>
          ) : (
            <div>
              <label className="block text-xs text-slate-600 mb-1">
                Department
              </label>
              <input
                type="text"
                placeholder="Cardiology..."
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:outline-none focus:border-sky-500"
              />
            </div>
          )}

          <div>
            <label className="block text-xs text-slate-600 mb-1">
              Email/Phone
            </label>
            <input
              type="text"
              placeholder="name@example.com or 05..."
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:outline-none focus:border-sky-500"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-600 mb-1">
              Initial Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:outline-none focus:border-sky-500"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={resetAndClose}
              className="px-4 py-1.5 rounded-lg border border-slate-300 text-xs text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-medium"
            >
              Create
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function AdminSheet({
  title,
  columns,
  rows,
  onChangeRow,
  onAddRow,
  onToggleStatus,
  idPlaceholder,
  statusKey = "status",
  allowAdd = true,
  minRows = 8,
}) {
  const [filter, setFilter] = useState("");

  const filtered = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) =>
      columns.some((c) =>
        String(r[c.key] || "")
          .toLowerCase()
          .includes(q)
      )
    );
  }, [rows, columns, filter]);

  const displayRows = [
    ...filtered,
    ...Array.from({ length: Math.max(0, minRows - filtered.length) }).map(
      (_, i) => ({
        id: `blank-${i}`,
        __blank: true,
      })
    ),
  ];

  return (
    <section className="bg-sky-50/70 rounded-xl border border-slate-200 p-4 flex flex-col min-h-[540px]">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="text-sky-900 font-semibold text-base">{title}</div>

        <div className="flex items-center gap-2 text-xs">
          <input
            type="text"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter..."
            className="w-32 rounded-md bg-white border border-sky-200 px-2.5 py-1 text-xs text-slate-700 focus:outline-none focus:border-sky-500"
          />
          <span className="px-2.5 py-1 rounded-md bg-white border border-sky-200 text-sky-800 whitespace-nowrap">
            Records: {rows.length}
          </span>
        </div>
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
            {displayRows.map((row) => (
              <tr
                key={row.id}
                className="border-b border-slate-200/80 last:border-0 min-h-11"
              >
                {columns.map((col, idx) => {
                  const isLast = idx === columns.length - 1;
                  const isIdCol = col.key === "id";
                  const val = row.__blank ? "" : row[col.key] || "";
                  const isStatus = col.key === statusKey;
                  const isActive = (val || "Active") === "Active";

                  return (
                    <td
                      key={col.key}
                      className={`${
                        isLast ? "" : "border-r border-slate-200/70"
                      } px-2.5 py-1.5 align-middle`}
                    >
                      {isStatus && !row.__blank ? (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onToggleStatus(row.id)}
                            role="switch"
                            aria-checked={isActive}
                            title={
                              isActive
                                ? "Click to suspend"
                                : "Click to activate"
                            }
                            className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none ${
                              isActive ? "bg-emerald-500" : "bg-slate-300"
                            }`}
                          >
                            <span
                              className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow transition duration-200 ${
                                isActive ? "translate-x-4" : "translate-x-0"
                              }`}
                            />
                          </button>
                          <span
                            className={`text-xs font-medium ${
                              isActive ? "text-emerald-700" : "text-slate-500"
                            }`}
                          >
                            {isActive ? "Active" : "Suspended"}
                          </span>
                        </div>
                      ) : (
                        <input
                          type="text"
                          inputMode={isIdCol ? "numeric" : undefined}
                          maxLength={isIdCol ? 20 : undefined}
                          value={val}
                          disabled={col.readOnly || row.__blank}
                          onChange={(e) =>
                            onChangeRow(
                              row.id,
                              col.key,
                              isIdCol
                                ? normalizeNationalId(e.target.value)
                                : e.target.value,
                              row.__blank
                            )
                          }
                          placeholder={
                            isIdCol && row.__blank ? idPlaceholder : ""
                          }
                          className="w-full bg-transparent text-slate-700 text-sm px-1.5 py-1 focus:outline-none focus:bg-sky-50/70 rounded disabled:text-slate-400"
                        />
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {allowAdd && (
        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={onAddRow}
            className="px-4 py-1.5 rounded-full bg-sky-600 hover:bg-sky-700 text-white text-xs font-medium shadow-sm"
          >
            + Add Account
          </button>
        </div>
      )}
    </section>
  );
}

export default function AdminWorkspace({ session, onLogout }) {
  const sessionUser = session || {};

  const [activeTab, setActiveTab] = useState("dashboard");
  const [data, setData] = useState(EMPTY_ADMIN_DATA);
  const [modalSection, setModalSection] = useState(null);

  const adminLabel = "Admin";

  const sessionPhoto =
    data?.profile?.photoUrl ??
    sessionUser.photoUrl ??
    sessionUser.user?.photoUrl ??
    "";
  const [photoUrl, setPhotoUrl] = useState(sessionPhoto);

  useEffect(() => {
    if (sessionPhoto) {
      setPhotoUrl(sessionPhoto);
    }
  }, [sessionPhoto]);

  useEffect(() => {
    // Ready for backend GET /admin/overview
  }, []);

  function handleAdminPhotoChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setPhotoUrl(typeof reader.result === "string" ? reader.result : "");
    };
    reader.readAsDataURL(file);
  }

  function handleCreateAccount(payload) {
    const section = modalSection;
    if (!section) return;

    const cleanId = normalizeNationalId(payload.id);
    if (!cleanId) return;

    if (section === "patients") {
      const newRow = {
        id: cleanId,
        name: payload.name,
        birthDate: payload.birthDate,
        bloodGroup: payload.bloodGroup,
        contact: payload.contact,
        status: payload.status || "Active",
      };

      // Ready for backend POST /admin/patients with payload (including password)
      setData((prev) => ({
        ...prev,
        patients: [
          ...prev.patients.filter((r) => normalizeNationalId(r.id) !== cleanId),
          newRow,
        ],
      }));
      return;
    }

    const newRow = {
      id: cleanId,
      name: payload.name,
      department: payload.department,
      contact: payload.contact,
      status: payload.status || "Active",
    };

    // Ready for backend POST /admin/doctors with payload (including password)
    setData((prev) => ({
      ...prev,
      doctors: [
        ...prev.doctors.filter((r) => normalizeNationalId(r.id) !== cleanId),
        newRow,
      ],
    }));
  }

  function changeRow(section, rowId, key, value, isBlank) {
    if (isBlank) return;

    setData((prev) => ({
      ...prev,
      [section]: prev[section].map((r) =>
        r.id === rowId ? { ...r, [key]: value } : r
      ),
    }));
  }

  function toggleStatus(section, rowId) {
    setData((prev) => ({
      ...prev,
      [section]: prev[section].map((r) =>
        r.id === rowId
          ? { ...r, status: r.status === "Active" ? "Suspended" : "Active" }
          : r
      ),
    }));
  }

  const activeUnitsCount = data.units.filter((u) => u.status === "Active").length;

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
              System Administration Portal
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
          <div className="p-2.5 rounded-xl bg-sky-50/80 border border-sky-100">
            <div className="flex items-center gap-2">
              <AvatarCircle
                name={adminLabel}
                src={photoUrl}
                onUpload={handleAdminPhotoChange}
                title="Upload admin photo"
              />
              <div className="min-w-0">
                <div className="text-xs font-semibold text-sky-950 truncate">
                  {adminLabel}
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            {[
              { id: "dashboard", label: "Dashboard" },
              { id: "doctors", label: "Doctors" },
              { id: "patients", label: "Patients" },
              { id: "units", label: "Units" },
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
                {item.label}
              </button>
            ))}
          </div>
        </aside>

        <main className="flex-1 p-4 space-y-4">
          {activeTab === "dashboard" && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white rounded-xl border border-slate-200 p-4">
                <div className="text-xs text-slate-500">Doctors</div>
                <div className="text-lg font-semibold mt-1">
                  {data.doctors.length}
                </div>
                <div className="text-xs text-slate-400 mt-1">
                  Awaiting backend sync
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 p-4">
                <div className="text-xs text-slate-500">Patients</div>
                <div className="text-lg font-semibold mt-1">
                  {data.patients.length}
                </div>
                <div className="text-xs text-slate-400 mt-1">
                  Awaiting backend sync
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 p-4">
                <div className="text-xs text-slate-500">Units</div>
                <div className="text-lg font-semibold mt-1">
                  {activeUnitsCount} / {data.units.length} Active
                </div>
                <div className="text-xs text-slate-400 mt-1">
                  Hospital · Lab · Pharmacy
                </div>
              </div>
            </div>
          )}

          {activeTab === "doctors" && (
            <AdminSheet
              title="Doctors Management"
              rows={data.doctors}
              idPlaceholder="ID..."
              onChangeRow={(id, k, v, b) => changeRow("doctors", id, k, v, b)}
              onAddRow={() => setModalSection("doctors")}
              onToggleStatus={(id) => toggleStatus("doctors", id)}
              columns={[
                { key: "id", label: "ID" },
                { key: "name", label: "Full Name" },
                { key: "department", label: "Department" },
                { key: "status", label: "Status" },
              ]}
            />
          )}

          {activeTab === "patients" && (
            <AdminSheet
              title="Patients Management"
              rows={data.patients}
              idPlaceholder="ID..."
              onChangeRow={(id, k, v, b) => changeRow("patients", id, k, v, b)}
              onAddRow={() => setModalSection("patients")}
              onToggleStatus={(id) => toggleStatus("patients", id)}
              columns={[
                { key: "id", label: "ID" },
                { key: "name", label: "Full Name" },
                { key: "birthDate", label: "Birth Date" },
                { key: "bloodGroup", label: "Blood Group" },
                { key: "status", label: "Status" },
              ]}
            />
          )}

          {activeTab === "units" && (
            <AdminSheet
              title="System Units"
              rows={data.units}
              allowAdd={false}
              minRows={3}
              onChangeRow={(id, k, v, b) => changeRow("units", id, k, v, b)}
              onToggleStatus={(id) => toggleStatus("units", id)}
              columns={[
                { key: "name", label: "Name" },
                { key: "type", label: "Unit", readOnly: true },
                { key: "status", label: "Status" },
              ]}
            />
          )}
        </main>
      </div>

      <AddAccountModal
        open={Boolean(modalSection)}
        section={modalSection}
        existingPatients={data.patients}
        onClose={() => setModalSection(null)}
        onCreate={handleCreateAccount}
      />
    </div>
  );
}
