# National Medical Register (NMR) — Admin Portal

A modern, scalable React + TypeScript application for managing the National
Medical Register, modeled on the NMC's NMR system UI. Built with Redux
Toolkit, React Router, React Hook Form + Yup, and Tailwind CSS. No backend
is required — all data is persisted to `localStorage`.

## Quick start

```bash
npm install
npm run dev       # start the dev server (http://localhost:5173)
npm run build      # type-check and build a production bundle into dist/
npm run preview    # preview the production build
npm run lint        # run ESLint
```

## Role hierarchy

| Role                 | Can do |
|-----------------------|--------|
| **User**               | Self-registers with academic details and certificates; sees only their own application status until approved. Once approved, gets read-only access to the register and their own profile. |
| **Admin**               | View / create / edit doctor records; review and approve or reject pending applications. |
| **Super Admin**          | Everything Admin can do, plus delete doctor records and manage staff accounts (promote/demote Admins and other Super Admins, but not the NMR Chief Officer). |
| **NMR Chief Officer**     | Full system authority — everything Super Admin can do, plus the only role that can grant or revoke the NMR Chief Officer role itself. |

All permission checks are centralised in `src/utils/permissions.ts` — a
single source of truth that both the UI (hiding buttons) and the router
(`ProtectedRoute`'s `require` prop) read from, so the rules can't drift
out of sync between "what's shown" and "what's actually allowed."

### Mobile OTP login

The login screen has a **Password** / **Mobile OTP** tab toggle, available
to every role (User, Admin, Super Admin, NMR Chief Officer). The OTP flow:

1. Enter a 10-digit mobile number registered to an account → a 6-digit
   code is generated and "sent."
2. Since there's no real SMS gateway, the demo code is shown both as a
   toast notification and in an on-screen "Demo OTP" panel (clearly
   labeled, never something a production build should ship).
3. Enter the code to sign in. Codes expire after 2 minutes, allow 5
   incorrect attempts before requiring a fresh one, and a "Resend code"
   button respects a 30-second cooldown to mimic real gateway throttling.

Every account (staff and self-registered) has a phone number on file —
captured at self-registration, seeded for demo accounts, and editable per
staff account from **User Management**. Swapping in a real provider
(Twilio, MSG91, etc.) later only means changing `otpService.requestOtp`'s
implementation to call that provider instead of generating the code
locally — the Redux flow, UI, and `verifyOtp` logic stay the same.

### Self-registration & approval workflow

1. A prospective doctor visits **Register** (`/register`) and creates a
   login (name, email, password) — this becomes a `User` account with
   `accountStatus: PendingApproval`.
2. They're immediately taken to a second step to fill in their academic
   details (qualification, specialization, State Medical Council,
   registration number, etc.) and attach certificate files. Submitting
   creates a `Doctor` record with `approvalStatus: PendingApproval`, linked
   to their account.
3. They land on **Application Status** (`/application-status`), which
   shows Pending / Approved / Rejected and any rejection reason. `User`
   accounts cannot reach the staff portal until approved.
4. An **Admin** (or above) reviews submissions in the **Approval Queue**
   (`/approvals`), inspects attached certificates, and approves or rejects
   with a reason. Approving flips the doctor's `status` to `Active` and the
   linked account's `accountStatus` to `Approved`; rejecting requires a
   reason that's shown back to the applicant.
5. Once approved, the `User` can view the public register and their own
   profile (read-only) — they never gain create/edit/delete rights, which
   stay reserved for Admin and above.

### Demo accounts

The login screen has one-click demo credential buttons (password tab) and
lists the same phone numbers for the Mobile OTP tab:

| Role               | Email                    | Password   | Mobile      |
|----------------------|---------------------------|------------|-------------|
| NMR Chief Officer      | chief@nmc.gov.in           | chief123   | 9900000001  |
| Super Admin             | superadmin@nmc.gov.in       | super123   | 9900000002  |
| Admin                    | admin@nmc.gov.in             | admin123   | 9900000003  |
| User (pending approval)  | kabir.malhotra@example.com    | user123    | 9900000099  |

New doctors can also self-register from scratch via the **Register here**
link on the login page — the account step there now also collects a
mobile number for OTP login.

## Project structure

```
src/
├── components/
│   ├── common/        # Generic, reusable UI: Table, Modal, ConfirmDialog,
│   │                   SearchBar, Pagination, FormField, Spinner,
│   │                   StatusBadge/ApprovalBadge, ErrorBoundary
│   ├── layout/         # MainLayout, Header, Sidebar (app shell)
│   ├── dashboard/      # SummaryCard, StateDistribution
│   └── doctors/        # DoctorForm, DoctorFilters, CertificateUpload
├── pages/              # Route-level screens: Login, Register,
│                        ApplicationStatus, Dashboard, DoctorsList,
│                        DoctorAdd, DoctorEdit, DoctorDetail,
│                        ApprovalQueue, UserManagement, AuditLogs, NotFound
├── routes/              # AppRoutes (lazy-loaded route tree), ProtectedRoute
├── redux/
│   ├── store.ts         # configureStore wiring
│   ├── hooks.ts          # typed useAppDispatch / useAppSelector
│   └── slices/           # doctorSlice, authSlice, accountSlice, themeSlice, auditSlice
├── services/             # doctorService, authService, accountService,
│                          otpService, auditService, exportService —
│                          all business/data-access logic
├── hooks/                # useDebounce, usePagination (reusable custom hooks)
├── utils/                # storage.ts (localStorage wrapper), constants,
│                          seedData, permissions.ts (role matrix),
│                          validators/ (doctorSchema, doctorApplicationSchema,
│                          registrationCredentialsSchema — all Yup)
└── types/                # doctor.types, auth.types, account.types, audit.types
```

### Why a service layer?

Redux slices never touch `localStorage` directly — they call into
`services/*.ts`, which encapsulate persistence and business rules (e.g.
duplicate registration-number checks, linking applications to accounts).
When a real backend becomes available, only the service files need to
change to call `fetch`/axios instead of reading/writing `localStorage`;
slices, components, and pages are unaffected.

## Feature checklist

- **Mobile OTP login** — a Password/Mobile OTP tab toggle on the login
  screen for every role, with simulated SMS delivery (toast + on-screen
  dev panel), 2-minute expiry, attempt limiting, and resend cooldown.
- **Doctor self-registration & approval pipeline** — public sign-up,
  academic/certificate capture, an Admin+ approval queue, and an
  applicant-facing status page (see above).
- **Four-tier role-based access** — User, Admin, Super Admin, NMR Chief
  Officer, enforced via a single `permissions.ts` matrix, both in the UI
  (buttons/nav hidden) and at the routing layer (`ProtectedRoute require={...}`).
- **User Management** — Super Admin and NMR Chief Officer can promote,
  demote, or remove staff accounts; only the NMR Chief Officer can grant
  or revoke the Chief Officer role itself.
- **Doctor management** — searchable/sortable table, edit, delete (with
  confirmation), and a detailed profile view including certificates and
  review history.
- **Search & filtering** — debounced free-text search across name,
  registration number, specialization, and state, plus dedicated filters
  for state, specialization, registration status, and approval status.
- **Dashboard** — total doctors, active registrations, state-wise
  distribution (bar visualization), and recently added records.
- **Data persistence** — all CRUD operations read/write `localStorage`
  through a single typed `storage` utility; Redux state and storage are
  always kept in sync inside the service layer.
- **Form validation** — Yup schemas (one for staff edits, one for public
  applications, one for registration credentials) with friendly inline
  error messages.
- **Audit logs** — every create/update/delete/approve/reject/login/logout
  is recorded with timestamp, actor, and description.
- **Export** — CSV and Excel (.xlsx) export of the currently filtered
  doctor list via `services/exportService.ts` (file-saver + SheetJS).
- **Dark/Light theme** — toggle in the header, persisted to `localStorage`.
- **Toast notifications** — success/error toasts for every action.
- **Pagination** — client-side "server-like" pagination, configurable size.
- **Reusable components** — `Table`, `SearchBar`, `Modal`, `ConfirmDialog`,
  `FormField`, `CertificateUpload`, `Pagination`, `Spinner`,
  `ErrorBoundary`, `StatusBadge`/`ApprovalBadge`.
- **Code splitting** — every page is lazy-loaded via `React.lazy` +
  `Suspense`.
- **Error boundaries & loading states** — a top-level `ErrorBoundary` plus
  per-page `Spinner` loading states while async thunks are in flight.

## Design notes

The color palette (navy header/sidebar, orange accent buttons, soft peach
hero surfaces) is derived directly from the reference NMR screenshot. Fonts
are Poppins (headings) and Inter (body), with Tailwind CSS providing the
utility-first styling layer.

## Extending toward a real backend

1. Implement REST/GraphQL endpoints mirroring `doctorService` and
   `accountService`'s method signatures.
2. Swap the `localStorage` calls inside each service file for `fetch`/axios
   calls, keeping the same return shapes.
3. Redux slices, thunks, and all UI components require **no changes** —
   they only depend on the service function signatures.
4. Replace `authService` with real authentication (JWT/session-based);
   certificate uploads would need real file storage (e.g. S3) instead of
   metadata-only `CertificateMeta` records.
