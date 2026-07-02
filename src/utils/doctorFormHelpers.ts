import type { Doctor, DoctorFormValues } from '../types/doctor.types';

/**
 * Strips system-managed fields (id, timestamps, approval workflow fields,
 * certificates) from a Doctor record, producing values compatible with the
 * staff-facing DoctorForm's default values.
 */
export function toDoctorFormDefaults(doctor: Doctor): DoctorFormValues {
  return {
    registrationNumber: doctor.registrationNumber,
    name: doctor.name,
    qualification: doctor.qualification,
    specialization: doctor.specialization,
    stateMedicalCouncil: doctor.stateMedicalCouncil,
    email: doctor.email,
    phone: doctor.phone,
    address: doctor.address,
    registrationDate: doctor.registrationDate,
    status: doctor.status,
  };
}
