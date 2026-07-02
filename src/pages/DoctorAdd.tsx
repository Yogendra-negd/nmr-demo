import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { DoctorForm } from '../components/doctors/DoctorForm';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { addDoctor, selectDoctorsMutationStatus } from '../redux/slices/doctorSlice';
import type { DoctorFormValues } from '../types/doctor.types';

export function DoctorAdd() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const mutationStatus = useAppSelector(selectDoctorsMutationStatus);

  const handleSubmit = async (values: DoctorFormValues) => {
    const result = await dispatch(addDoctor(values));
    if (addDoctor.fulfilled.match(result)) {
      toast.success(`${result.payload.name} has been registered successfully.`);
      navigate('/doctors');
    } else {
      toast.error((result.payload as string) ?? 'Failed to add doctor.');
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-navy-900 dark:text-white">Add Doctor</h1>
        <p className="mt-1 text-sm text-navy-500 dark:text-navy-300">
          Register a new doctor in the National Medical Register.
        </p>
      </div>

      <div className="card">
        <DoctorForm
          onSubmit={handleSubmit}
          onCancel={() => navigate('/doctors')}
          isSubmitting={mutationStatus === 'loading'}
          submitLabel="Register Doctor"
        />
      </div>
    </div>
  );
}
