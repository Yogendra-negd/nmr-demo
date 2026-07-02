/**
 * Core domain types for the National Medical Register (NMR) application.
 */

export type RegistrationStatus = 'Active' | 'Suspended' | 'Cancelled' | 'Expired';

/** Lifecycle of a doctor's application as it moves through the approval workflow. */
export type ApprovalStatus = 'PendingApproval' | 'Approved' | 'Rejected';

export interface CertificateMeta {
  id: string;
  name: string;
  /** Free-text description, e.g. "MBBS Degree Certificate" or "MD Certificate". */
  type: string;
  uploadedAt: string;
}

export interface Doctor {
  id: string;
  registrationNumber: string;
  name: string;
  qualification: string;
  specialization: string;
  stateMedicalCouncil: string;
  email: string;
  phone: string;
  address: string;
  registrationDate: string; // ISO date string (yyyy-mm-dd)
  status: RegistrationStatus;
  createdAt: string; // ISO timestamp
  updatedAt: string; // ISO timestamp

  // ---- Approval workflow fields ----
  /** Current stage of the approval pipeline. Staff-created records are auto-Approved. */
  approvalStatus: ApprovalStatus;
  /** Links back to the StoredAccount that submitted this self-registration, if any. */
  accountId?: string;
  /** Academic / certification metadata supplied at self-registration time. */
  certificates: CertificateMeta[];
  /** Reason supplied by an approver when rejecting the application. */
  rejectionReason?: string;
  /** Who approved/rejected the application, and when. */
  reviewedBy?: string;
  reviewedAt?: string;
}

/** Shape of the form used to create/edit a doctor (no system-managed fields). */
export type DoctorFormValues = Omit<
  Doctor,
  | 'id'
  | 'createdAt'
  | 'updatedAt'
  | 'approvalStatus'
  | 'accountId'
  | 'certificates'
  | 'rejectionReason'
  | 'reviewedBy'
  | 'reviewedAt'
>;

/** Fields captured specifically on the public self-registration form. */
export type DoctorApplicationValues = Omit<DoctorFormValues, 'status'> & {
  certificates: CertificateMeta[];
};

export interface DoctorFilters {
  search: string;
  state: string;
  specialization: string;
  status: RegistrationStatus | '';
  approvalStatus: ApprovalStatus | '';
}

export type SortDirection = 'asc' | 'desc';

export interface SortConfig {
  field: keyof Doctor;
  direction: SortDirection;
}

/** Reusable list of Indian State Medical Councils for the dropdowns. */
export const STATE_MEDICAL_COUNCILS: string[] = [
  'Andhra Pradesh Medical Council',
  'Assam Medical Council',
  'Bihar Medical Council',
  'Delhi Medical Council',
  'Gujarat Medical Council',
  'Karnataka Medical Council',
  'Kerala Medical Council',
  'Madhya Pradesh Medical Council',
  'Maharashtra Medical Council',
  'Punjab Medical Council',
  'Rajasthan Medical Council',
  'Tamil Nadu Medical Council',
  'Telangana State Medical Council',
  'Uttar Pradesh Medical Council',
  'West Bengal Medical Council',
];

export const SPECIALIZATIONS: string[] = [
  'General Medicine',
  'Cardiology',
  'Dermatology',
  'Neurology',
  'Orthopedics',
  'Pediatrics',
  'Psychiatry',
  'Radiology',
  'Surgery',
  'Gynaecology & Obstetrics',
  'ENT',
  'Ophthalmology',
  'Anaesthesiology',
  'Oncology',
];

export const REGISTRATION_STATUSES: RegistrationStatus[] = [
  'Active',
  'Suspended',
  'Cancelled',
  'Expired',
];

export const APPROVAL_STATUSES: ApprovalStatus[] = ['PendingApproval', 'Approved', 'Rejected'];
