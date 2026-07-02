import type {
  Doctor,
  DoctorFormValues,
  DoctorApplicationValues,
} from '../types/doctor.types';
import { storage, STORAGE_KEYS } from '../utils/storage';
import { SEED_DOCTORS } from '../utils/seedData';

/**
 * Doctor service — the single place that knows HOW doctor data is persisted.
 *
 * Today this reads/writes localStorage, but every method is `async` and
 * returns the same shape a REST API would. When a real backend becomes
 * available, only this file needs to change (e.g. swap to `fetch` calls);
 * Redux slices and components remain untouched.
 */

const generateId = (): string =>
  `doc-${Date.now()}-${Math.floor(Math.random() * 10000)}`;

/** Simulates network latency so loading states are visible in the UI. */
const delay = (ms = 250) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Migrates doctor records loaded from localStorage that predate the
 * approval-workflow fields (`approvalStatus`, `certificates`), which were
 * added after this app's initial release. Without this, doctors created
 * before that change would have `approvalStatus: undefined`, breaking the
 * Approval Queue filter and the ApprovalBadge component.
 */
const migrateDoctors = (doctors: Doctor[]): { doctors: Doctor[]; changed: boolean } => {
  let changed = false;
  const migrated = doctors.map((doc) => {
    const partial = doc as Partial<Doctor>;
    if (partial.approvalStatus && Array.isArray(partial.certificates)) return doc;
    changed = true;
    return {
      ...doc,
      approvalStatus: partial.approvalStatus ?? 'Approved',
      certificates: Array.isArray(partial.certificates) ? partial.certificates : [],
    };
  });
  return { doctors: migrated, changed };
};

const readAll = (): Doctor[] => {
  if (!storage.has(STORAGE_KEYS.DOCTORS)) {
    storage.set(STORAGE_KEYS.DOCTORS, SEED_DOCTORS);
    return SEED_DOCTORS;
  }
  const stored = storage.get<Doctor[]>(STORAGE_KEYS.DOCTORS, []);
  const { doctors, changed } = migrateDoctors(stored);
  if (changed) {
    storage.set(STORAGE_KEYS.DOCTORS, doctors);
  }
  return doctors;
};

const writeAll = (doctors: Doctor[]): void => {
  storage.set(STORAGE_KEYS.DOCTORS, doctors);
};

export const doctorService = {
  /** Fetch every doctor record. */
  async getAll(): Promise<Doctor[]> {
    await delay();
    return readAll();
  },

  /** Fetch a single doctor by id. */
  async getById(id: string): Promise<Doctor | undefined> {
    await delay();
    return readAll().find((doc) => doc.id === id);
  },

  /** Fetch the doctor application linked to a given account id, if any. */
  async getByAccountId(accountId: string): Promise<Doctor | undefined> {
    await delay(0);
    return readAll().find((doc) => doc.accountId === accountId);
  },

  /** Create a new doctor record directly (Admin+ creating on behalf of someone). Auto-approved. */
  async create(values: DoctorFormValues): Promise<Doctor> {
    await delay();
    const doctors = readAll();

    const duplicate = doctors.some(
      (doc) =>
        doc.registrationNumber.toLowerCase() === values.registrationNumber.toLowerCase()
    );
    if (duplicate) {
      throw new Error(
        `A doctor with registration number "${values.registrationNumber}" already exists.`
      );
    }

    const now = new Date().toISOString();
    const newDoctor: Doctor = {
      ...values,
      id: generateId(),
      certificates: [],
      approvalStatus: 'Approved',
      createdAt: now,
      updatedAt: now,
    };

    writeAll([newDoctor, ...doctors]);
    return newDoctor;
  },

  /**
   * Submit a self-registration application. Always created with
   * `approvalStatus: 'PendingApproval'` and `status: 'Suspended'` (not yet
   * practising) until an Admin/Super Admin/NMR Chief reviews it.
   */
  async submitApplication(
    values: DoctorApplicationValues,
    accountId: string
  ): Promise<Doctor> {
    await delay();
    const doctors = readAll();

    const duplicate = doctors.some(
      (doc) =>
        doc.registrationNumber.toLowerCase() === values.registrationNumber.toLowerCase()
    );
    if (duplicate) {
      throw new Error(
        `A doctor with registration number "${values.registrationNumber}" already exists.`
      );
    }

    const now = new Date().toISOString();
    const newDoctor: Doctor = {
      ...values,
      id: generateId(),
      status: 'Suspended',
      approvalStatus: 'PendingApproval',
      accountId,
      createdAt: now,
      updatedAt: now,
    };

    writeAll([newDoctor, ...doctors]);
    return newDoctor;
  },

  /** Update an existing doctor record. */
  async update(id: string, values: DoctorFormValues): Promise<Doctor> {
    await delay();
    const doctors = readAll();
    const index = doctors.findIndex((doc) => doc.id === id);
    if (index === -1) {
      throw new Error('Doctor record not found.');
    }

    const duplicate = doctors.some(
      (doc) =>
        doc.id !== id &&
        doc.registrationNumber.toLowerCase() === values.registrationNumber.toLowerCase()
    );
    if (duplicate) {
      throw new Error(
        `Another doctor already uses registration number "${values.registrationNumber}".`
      );
    }

    const updated: Doctor = {
      ...doctors[index],
      ...values,
      updatedAt: new Date().toISOString(),
    };
    doctors[index] = updated;
    writeAll(doctors);
    return updated;
  },

  /** Approve a pending application — activates the doctor and flips status to Active. */
  async approve(id: string, reviewerName: string): Promise<Doctor> {
    await delay();
    const doctors = readAll();
    const index = doctors.findIndex((doc) => doc.id === id);
    if (index === -1) throw new Error('Doctor record not found.');

    doctors[index] = {
      ...doctors[index],
      approvalStatus: 'Approved',
      status: 'Active',
      reviewedBy: reviewerName,
      reviewedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    writeAll(doctors);
    return doctors[index];
  },

  /** Reject a pending application with a reason. */
  async reject(id: string, reviewerName: string, reason: string): Promise<Doctor> {
    await delay();
    const doctors = readAll();
    const index = doctors.findIndex((doc) => doc.id === id);
    if (index === -1) throw new Error('Doctor record not found.');

    doctors[index] = {
      ...doctors[index],
      approvalStatus: 'Rejected',
      status: 'Cancelled',
      rejectionReason: reason,
      reviewedBy: reviewerName,
      reviewedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    writeAll(doctors);
    return doctors[index];
  },

  /** Delete a doctor record by id. */
  async remove(id: string): Promise<void> {
    await delay();
    const doctors = readAll();
    const exists = doctors.some((doc) => doc.id === id);
    if (!exists) {
      throw new Error('Doctor record not found.');
    }
    writeAll(doctors.filter((doc) => doc.id !== id));
  },
};
