const MOCK_RECORDS = [
  {
    id: 'PAT-101',
    name: 'Amine Benali',
    age: 34,
    bloodType: 'O+',
    diagnoses: ['Hypertension légère', 'Suivi annuel'],
    labResults: [
      { test: 'NFS', value: 'Normal', date: '2026-11-12' },
      { test: 'Glycémie à jeun', value: '0.92 g/L', date: '2026-11-12' },
    ],
    prescriptions: ['Amlodipine 5mg - 1/jour'],
  },
  {
    id: 'PAT-102',
    name: 'Salma Haddad',
    age: 27,
    bloodType: 'A-',
    diagnoses: ['Carencée en fer'],
    labResults: [
      { test: 'Ferritine', value: '14 ng/mL', date: '2026-12-02' },
    ],
    prescriptions: ['Fer + Vitamine C - 30 jours'],
  },
];

export function getPatientRecords() {
  return Promise.resolve(MOCK_RECORDS);
}
