export default function PatientSheets({
  activeTab,
  loading,
  diagnoses = [],
  labTests = [],
  prescriptions = [],
  handleChangeRow,
  EditableSheet,
}) {
  const latestDiagnosis = diagnoses[diagnoses.length - 1];
  const latestLabTest = labTests[labTests.length - 1];
  const latestPrescription = prescriptions[prescriptions.length - 1];

  const badgeClass =
    "px-2.5 py-1 rounded-md bg-white border border-sky-200 text-sky-800";

  if (!EditableSheet) return null;

  if (activeTab === "examinations") {
    return (
      <EditableSheet
        tabId="examinations"
        title="Examinations"
        rows={diagnoses}
        loading={loading}
        onChangeRow={(i, k, v, b) => handleChangeRow("diagnoses", i, k, v, b)}
        rightHeader={
          <div className="flex flex-wrap items-center gap-2.5 text-slate-500">
            <span className={badgeClass}>Records: {diagnoses.length}</span>
            <span className={badgeClass}>Last: {latestDiagnosis?.date || "—"}</span>
          </div>
        }
        columns={[
          { key: "patientId", label: "Patient ID" },
          { key: "diagnosis", label: "Diagnosis" },
          { key: "department", label: "Department" },
          { key: "date", label: "Date" },
        ]}
      />
    );
  }

  if (activeTab === "tests") {
    return (
      <EditableSheet
        tabId="tests"
        title="Lab Tests"
        rows={labTests}
        loading={loading}
        onChangeRow={(i, k, v, b) => handleChangeRow("labTests", i, k, v, b)}
        rightHeader={
          <div className="flex flex-wrap items-center gap-2.5 text-slate-500">
            <span className={badgeClass}>Records: {labTests.length}</span>
            <span className={badgeClass}>
              Latest: {latestLabTest?.testName || "—"}
            </span>
            <div className="flex items-center gap-2.5">
              <span>Status:</span>
              <span className="text-emerald-700">● Completed</span>
              <span className="text-rose-600">● Abnormal</span>
              <span className="text-amber-600">● Pending</span>
            </div>
          </div>
        }
        columns={[
          { key: "patientId", label: "Patient ID" },
          { key: "testName", label: "Test Name" },
          { key: "result", label: "Result" },
          { key: "status", label: "Status" },
          { key: "date", label: "Date" },
        ]}
      />
    );
  }

  if (activeTab === "prescriptions") {
    return (
      <EditableSheet
        tabId="prescriptions"
        title="Prescriptions"
        rows={prescriptions}
        loading={loading}
        onChangeRow={(i, k, v, b) => handleChangeRow("prescriptions", i, k, v, b)}
        rightHeader={
          <div className="flex flex-wrap items-center gap-2.5 text-slate-500">
            <span className={badgeClass}>Records: {prescriptions.length}</span>
            <span className={badgeClass}>
              Latest: {latestPrescription?.medication || "—"}
            </span>
          </div>
        }
        columns={[
          { key: "patientId", label: "Patient ID" },
          { key: "medication", label: "Medication" },
          { key: "dosage", label: "Dosage" },
          { key: "date", label: "Date" },
        ]}
      />
    );
  }

  return null;
}
