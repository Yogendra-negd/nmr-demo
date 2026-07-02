import * as yup from 'yup';
import type { CertificateMeta, DoctorApplicationValues } from '../../types/doctor.types';

/**
 * Validation schema for a doctor's self-registration application.
 * Mirrors `doctorSchema` minus the `status` field (which only staff set),
 * plus a `certificates` array requiring at least one uploaded document.
 */
const certificateSchema: yup.ObjectSchema<CertificateMeta> = yup.object({
  id: yup.string().required(),
  name: yup.string().required(),
  type: yup.string().required(),
  uploadedAt: yup.string().required(),
});

export const doctorApplicationSchema: yup.ObjectSchema<DoctorApplicationValues> = yup.object({
  registrationNumber: yup
    .string()
    .trim()
    .required('Registration number is required')
    .matches(
      /^[A-Za-z0-9-/]{4,30}$/,
      'Use 4-30 letters, numbers, hyphens or slashes (e.g. MCI-2020-001234)'
    ),
  name: yup
    .string()
    .trim()
    .required('Full name is required')
    .min(3, 'Name must be at least 3 characters')
    .max(80, 'Name is too long'),
  qualification: yup
    .string()
    .trim()
    .required('Qualification is required')
    .max(120, 'Qualification is too long'),
  specialization: yup.string().trim().required('Specialization is required'),
  stateMedicalCouncil: yup.string().trim().required('State Medical Council is required'),
  email: yup
    .string()
    .trim()
    .required('Email is required')
    .email('Enter a valid email address'),
  phone: yup
    .string()
    .trim()
    .required('Phone number is required')
    .matches(/^[0-9]{10}$/, 'Enter a valid 10-digit phone number'),
  address: yup
    .string()
    .trim()
    .required('Address is required')
    .max(200, 'Address is too long'),
  registrationDate: yup
    .string()
    .required('Registration date is required')
    .test('not-in-future', 'Registration date cannot be in the future', (value) => {
      if (!value) return false;
      return new Date(value) <= new Date();
    }),
  certificates: yup
    .array(certificateSchema)
    .min(1, 'Please attach at least one academic certificate')
    .required(),
});
