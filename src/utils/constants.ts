export const APP_NAME = 'National Medical Register';
export const APP_SHORT_NAME = 'NMR';

export const PAGE_SIZE_OPTIONS = [5, 10, 25, 50] as const;
export const DEFAULT_PAGE_SIZE = 10;

/** Demo credentials shown on the login screen (no backend available). */
export const DEMO_ACCOUNTS = [
  {
    email: 'chief@nmc.gov.in',
    password: 'chief123',
    phone: '9900000001',
    role: 'NMRChiefOfficer' as const,
    name: 'Dr. Vikram Rao',
  },
  {
    email: 'superadmin@nmc.gov.in',
    password: 'super123',
    phone: '9900000002',
    role: 'SuperAdmin' as const,
    name: 'Anita Desai',
  },
  {
    email: 'admin@nmc.gov.in',
    password: 'admin123',
    phone: '9900000003',
    role: 'Admin' as const,
    name: 'NMC Admin',
  },
];
