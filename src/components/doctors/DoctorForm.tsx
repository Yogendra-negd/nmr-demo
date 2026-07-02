import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { TextField, SelectField } from '../common/FormField';
import { doctorSchema } from '../../utils/validators/doctorSchema';
import {
  REGISTRATION_STATUSES,
  SPECIALIZATIONS,
  STATE_MEDICAL_COUNCILS,
  type DoctorFormValues,
} from '../../types/doctor.types';

interface DoctorFormProps {
  defaultValues?: Partial<DoctorFormValues>;
  onSubmit: (values: DoctorFormValues) => void;
  onCancel: () => void;
  isSubmitting?: boolean;
  submitLabel?: string;
}

const EMPTY_DEFAULTS: DoctorFormValues = {
  registrationNumber: '',
  name: '',
  qualification: '',
  specialization: '',
  stateMedicalCouncil: '',
  email: '',
  phone: '',
  address: '',
  registrationDate: '',
  status: 'Active',
};

/**
 * Shared form for both "Add Doctor" and "Edit Doctor" flows.
 * Validation rules live in `doctorSchema` (Yup) so both pages stay in sync.
 */
export function DoctorForm({
  defaultValues,
  onSubmit,
  onCancel,
  isSubmitting = false,
  submitLabel = 'Save',
}: DoctorFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<DoctorFormValues>({
    resolver: yupResolver(doctorSchema),
    defaultValues: { ...EMPTY_DEFAULTS, ...defaultValues },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <TextField
          label="Registration Number"
          required
          placeholder="e.g. MCI-2020-001234"
          registration={register('registrationNumber')}
          error={errors.registrationNumber?.message}
        />
        <TextField
          label="Doctor Name"
          required
          placeholder="e.g. Dr. Aarav Sharma"
          registration={register('name')}
          error={errors.name?.message}
        />
      </div>

      <TextField
        label="Qualification"
        required
        placeholder="e.g. MBBS, MD (General Medicine)"
        registration={register('qualification')}
        error={errors.qualification?.message}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <SelectField
          label="Specialization"
          required
          registration={register('specialization')}
          options={SPECIALIZATIONS.map((s) => ({ label: s, value: s }))}
          error={errors.specialization?.message}
        />
        <SelectField
          label="State Medical Council"
          required
          registration={register('stateMedicalCouncil')}
          options={STATE_MEDICAL_COUNCILS.map((s) => ({ label: s, value: s }))}
          error={errors.stateMedicalCouncil?.message}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <TextField
          label="Email"
          type="email"
          required
          placeholder="doctor@example.com"
          registration={register('email')}
          error={errors.email?.message}
        />
        <TextField
          label="Phone Number"
          type="tel"
          required
          placeholder="10-digit mobile number"
          registration={register('phone')}
          error={errors.phone?.message}
        />
      </div>

      <TextField
        label="Address"
        required
        textarea
        placeholder="City, State"
        registration={register('address')}
        error={errors.address?.message}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <TextField
          label="Registration Date"
          type="date"
          required
          registration={register('registrationDate')}
          error={errors.registrationDate?.message}
        />
        <SelectField
          label="Registration Status"
          required
          registration={register('status')}
          options={REGISTRATION_STATUSES.map((s) => ({ label: s, value: s }))}
          error={errors.status?.message}
        />
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <button type="button" className="btn-outline" onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </button>
        <button type="submit" className="btn-primary" disabled={isSubmitting}>
          {isSubmitting ? 'Saving…' : submitLabel}
        </button>
      </div>
    </form>
  );
}
