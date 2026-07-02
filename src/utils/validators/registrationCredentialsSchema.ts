import * as yup from 'yup';
import type { SelfRegistrationCredentials } from '../../types/account.types';

/**
 * Validation schema for the "create your account" step of self-registration
 * (before the doctor academic/certificate details are collected).
 */
export const registrationCredentialsSchema: yup.ObjectSchema<SelfRegistrationCredentials> =
  yup.object({
    name: yup
      .string()
      .trim()
      .required('Full name is required')
      .min(3, 'Name must be at least 3 characters'),
    email: yup
      .string()
      .trim()
      .required('Email is required')
      .email('Enter a valid email address'),
    phone: yup
      .string()
      .trim()
      .required('Mobile number is required')
      .matches(/^[0-9]{10}$/, 'Enter a valid 10-digit mobile number'),
    password: yup
      .string()
      .required('Password is required')
      .min(6, 'Password must be at least 6 characters'),
    confirmPassword: yup
      .string()
      .required('Please confirm your password')
      .oneOf([yup.ref('password')], 'Passwords do not match'),
  });
