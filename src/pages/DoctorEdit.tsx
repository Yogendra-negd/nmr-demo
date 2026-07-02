import { useEffect } from 'react';
import { useNavigate, useParams, Navigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { DoctorForm } from '../components/doctors/DoctorForm';
import { toDoctorFormDefaults } from '../utils/doctorFormHelpers';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import {
  fetchDoctors,
  updateDoctor,
  selectDoctorById,
  selectDoctorsMutationStatus,
  selectDoctorsStatus,
} from '../redux/slices/doctorSlice';
import { Spinner } from '../components/common/Spinner';
import type { DoctorFormValues } from '../types/doctor.types';

export function DoctorEdit() {
  const { id } = useParams<{ id: string }>();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const status = useAppSelector(selectDoctorsStatus);
  const mutationStatus = useAppSelector(selectDoctorsMutationStatus);
  const doctor = useAppSelector(selectDoctorById(id ?? ''));

  useEffect(() => {
    if (status === 'idle') dispatch(fetchDoctors());
  }, [status, dispatch]);

  if (status === 'loading' && !doctor) {
    return <Spinner label="Loading doctor record…" fullHeight />;
  }

  if (!doctor) {
    if (status === 'succeeded') return <Navigate to="/doctors" replace />;
    return <Spinner label="Loading doctor record…" fullHeight />;
  }

  const handleSubmit = async (values: DoctorFormValues) => {
    const result = await dispatch(updateDoctor({ id: doctor.id, values }));
    if (updateDoctor.fulfilled.match(result)) {
      toast.success(`${result.payload.name}'s record has been updated.`);
      navigate(`/doctors/${doctor.id}`);
    } else {
      toast.error((result.payload as string) ?? 'Failed to update doctor.');
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-navy-900 dark:text-white">Edit Doctor</h1>
        <p className="mt-1 text-sm text-navy-500 dark:text-navy-300">
          Update the registration details for {doctor.name}.
        </p>
      </div>

      <div className="card">
        <DoctorForm
          defaultValues={toDoctorFormDefaults(doctor)}
          onSubmit={handleSubmit}
          onCancel={() => navigate(`/doctors/${doctor.id}`)}
          isSubmitting={mutationStatus === 'loading'}
          submitLabel="Save Changes"
        />
      </div>
    </div>
  );
}
