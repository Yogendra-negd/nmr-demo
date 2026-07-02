import { useForm, useWatch } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { CheckCircle2, GraduationCap } from 'lucide-react';
import { toast } from 'react-toastify';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { selectCurrentUser, refreshSession } from '../redux/slices/authSlice';
import { submitDoctorApplication, selectDoctorsMutationStatus } from '../redux/slices/doctorSlice';
import { TextField, SelectField } from '../components/common/FormField';
import { CertificateUpload } from '../components/doctors/CertificateUpload';
import { doctorApplicationSchema } from '../utils/validators/doctorApplicationSchema';
import {
  SPECIALIZATIONS,
  STATE_MEDICAL_COUNCILS,
  type DoctorApplicationValues,
} from '../types/doctor.types';

/**
 * Shown to `User`-role accounts once their account request is approved but
 * before they've submitted academic/professional details. Reachable only
 * via `ProtectedRoute`'s second-stage gate (`!user.doctorId`), so it lives
 * inside the normal portal shell (MainLayout) rather than as a standalone
 * public page like Login/Register.
 *
 * Submitting here creates a Doctor record with `approvalStatus:
 * 'PendingApproval'`, which appears as a separate item in the Admin's
 * Approval Queue (distinct from the earlier account-request approval).
 */
export function CompleteProfile() {
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectCurrentUser);
  const mutationStatus = useAppSelector(selectDoctorsMutationStatus);

  const form = useForm<DoctorApplicationValues>({
    resolver: yupResolver(doctorApplicationSchema),
    defaultValues: {
      registrationNumber: '',
      name: user?.name ?? '',
      qualification: '',
      specialization: '',
      stateMedicalCouncil: '',
      email: user?.email ?? '',
      phone: user?.phone ?? '',
      address: '',
      registrationDate: '',
      certificates: [],
    },
  });

  const certificates = useWatch({ control: form.control, name: 'certificates' });

  const handleSubmit = async (values: DoctorApplicationValues) => {
    const result = await dispatch(submitDoctorApplication(values));
    if (submitDoctorApplication.fulfilled.match(result)) {
      // Refresh the session so `user.doctorId` is populated immediately —
      // without this, ProtectedRoute would keep redirecting back here.
      await dispatch(refreshSession());
      toast.success('Profile submitted! An Admin will review your academic details shortly.');
    } else {
      toast.error((result.payload as string) ?? 'Failed to submit your profile.');
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold text-navy-900 dark:text-white">
          <GraduationCap size={22} /> Complete Your Profile
        </h1>
        <p className="mt-1 text-sm text-navy-500 dark:text-navy-300">
          Your account has been approved. Fill in your academic and professional
          details below, and attach your certificates, to submit your doctor
          registration for review.
        </p>
      </div>

      <div className="card">
        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <TextField
              label="Registration Number"
              required
              placeholder="e.g. MCI-2024-001234"
              registration={form.register('registrationNumber')}
              error={form.formState.errors.registrationNumber?.message}
            />
            <TextField
              label="Full Name"
              required
              registration={form.register('name')}
              error={form.formState.errors.name?.message}
            />
          </div>

          <TextField
            label="Qualification"
            required
            placeholder="e.g. MBBS, MD (General Medicine)"
            registration={form.register('qualification')}
            error={form.formState.errors.qualification?.message}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <SelectField
              label="Specialization"
              required
              registration={form.register('specialization')}
              options={SPECIALIZATIONS.map((s) => ({ label: s, value: s }))}
              error={form.formState.errors.specialization?.message}
            />
            <SelectField
              label="State Medical Council"
              required
              registration={form.register('stateMedicalCouncil')}
              options={STATE_MEDICAL_COUNCILS.map((s) => ({ label: s, value: s }))}
              error={form.formState.errors.stateMedicalCouncil?.message}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <TextField
              label="Email"
              type="email"
              required
              registration={form.register('email')}
              error={form.formState.errors.email?.message}
            />
            <TextField
              label="Phone Number"
              type="tel"
              required
              placeholder="10-digit mobile number"
              registration={form.register('phone')}
              error={form.formState.errors.phone?.message}
            />
          </div>

          <TextField
            label="Address"
            required
            textarea
            placeholder="City, State"
            registration={form.register('address')}
            error={form.formState.errors.address?.message}
          />

          <TextField
            label="Registration Date"
            type="date"
            required
            registration={form.register('registrationDate')}
            error={form.formState.errors.registrationDate?.message}
          />

          <CertificateUpload
            certificates={certificates ?? []}
            onChange={(certs) => form.setValue('certificates', certs, { shouldValidate: true })}
            error={form.formState.errors.certificates?.message}
          />

          <div className="flex justify-end pt-2">
            <button type="submit" className="btn-primary" disabled={mutationStatus === 'loading'}>
              <CheckCircle2 size={16} />
              {mutationStatus === 'loading' ? 'Submitting…' : 'Submit for Review'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
