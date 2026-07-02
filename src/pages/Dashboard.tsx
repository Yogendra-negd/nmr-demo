import { useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Users, UserCheck, Building2, Clock3, Clock, UserCog, AlertCircle } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { fetchDoctors, selectAllDoctors, selectDoctorsStatus, selectPendingApplications } from '../redux/slices/doctorSlice';
import { fetchAccounts, selectPendingAccountRequests } from '../redux/slices/accountSlice';
import { selectCurrentUser, selectCanReviewApplications } from '../redux/slices/authSlice';
import { SummaryCard } from '../components/dashboard/SummaryCard';
import { StateDistribution } from '../components/dashboard/StateDistribution';
import { StatusBadge, ApprovalBadge } from '../components/common/StatusBadge';
import { Spinner } from '../components/common/Spinner';

export function Dashboard() {
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectCurrentUser);
  const canReview = useAppSelector(selectCanReviewApplications);
  const doctors = useAppSelector(selectAllDoctors);
  const status = useAppSelector(selectDoctorsStatus);
  const pendingApplications = useAppSelector(selectPendingApplications);
  const pendingAccounts = useAppSelector(selectPendingAccountRequests);

  // Find this user's own doctor record if they are a User role
  const myDoctorRecord = useMemo(() => {
    if (!user?.doctorId) return null;
    return doctors.find((d) => d.id === user.doctorId) ?? null;
  }, [doctors, user]);

  useEffect(() => {
    dispatch(fetchDoctors());
    if (canReview) dispatch(fetchAccounts());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const totalDoctors = doctors.length;
  const activeDoctors = doctors.filter((d) => d.status === 'Active').length;

  const stateDistribution = useMemo(() => {
    const counts = new Map<string, number>();
    doctors.forEach((d) => {
      counts.set(d.stateMedicalCouncil, (counts.get(d.stateMedicalCouncil) ?? 0) + 1);
    });
    return Array.from(counts.entries())
      .map(([state, count]) => ({ state, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
  }, [doctors]);

  const recentDoctors = useMemo(
    () =>
      [...doctors]
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 5),
    [doctors]
  );

  if (status === 'loading' && doctors.length === 0) {
    return <Spinner label="Loading dashboard…" fullHeight />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900 dark:text-white">Dashboard</h1>
        <p className="mt-1 text-sm text-navy-500 dark:text-navy-300">
          Overview of the National Medical Register.
        </p>
      </div>

      {/* Admin action-required banners */}
      {canReview && (pendingAccounts.length > 0 || pendingApplications.length > 0) && (
        <div className="space-y-2">
          {pendingAccounts.length > 0 && (
            <Link
              to="/account-requests"
              className="flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800 hover:bg-amber-100 dark:border-amber-800/40 dark:bg-amber-900/20 dark:text-amber-300"
            >
              <AlertCircle size={18} className="shrink-0" />
              <span>
                <span className="font-bold">{pendingAccounts.length}</span> new account{' '}
                {pendingAccounts.length === 1 ? 'request' : 'requests'} awaiting your approval.
              </span>
            </Link>
          )}
          {pendingApplications.length > 0 && (
            <Link
              to="/approvals"
              className="flex items-center gap-3 rounded-xl border border-navy-200 bg-navy-50 px-4 py-3 text-sm font-medium text-navy-700 hover:bg-navy-100 dark:border-navy-700 dark:bg-navy-800/60 dark:text-navy-200"
            >
              <Clock size={18} className="shrink-0" />
              <span>
                <span className="font-bold">{pendingApplications.length}</span> doctor profile{' '}
                {pendingApplications.length === 1 ? 'submission' : 'submissions'} pending review.
              </span>
            </Link>
          )}
        </div>
      )}

      {/* User profile status banner */}
      {user?.role === 'User' && myDoctorRecord && myDoctorRecord.approvalStatus !== 'Approved' && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 dark:border-amber-800/40 dark:bg-amber-900/20">
          <UserCog size={18} className="mt-0.5 shrink-0 text-amber-600 dark:text-amber-300" />
          <div className="text-sm">
            <p className="font-medium text-amber-800 dark:text-amber-200">
              Your profile is under review
            </p>
            <p className="mt-0.5 text-amber-700 dark:text-amber-300">
              Status: <ApprovalBadge status={myDoctorRecord.approvalStatus} />
              {myDoctorRecord.approvalStatus === 'Rejected' && myDoctorRecord.rejectionReason && (
                <span className="ml-2 text-red-600 dark:text-red-400">
                  — {myDoctorRecord.rejectionReason}
                </span>
              )}
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SummaryCard label="Total Registered Doctors" value={totalDoctors} icon={Users} accent="navy" />
        <SummaryCard
          label="Active Registrations"
          value={activeDoctors}
          icon={UserCheck}
          accent="emerald"
          hint={`${totalDoctors - activeDoctors} not active`}
        />
        <SummaryCard
          label="States Represented"
          value={new Set(doctors.map((d) => d.stateMedicalCouncil)).size}
          icon={Building2}
          accent="accent"
        />
        <SummaryCard
          label="Recently Added"
          value={recentDoctors.length}
          icon={Clock3}
          accent="amber"
          hint="In the last 5 updates"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card">
          <h2 className="mb-4 text-base font-semibold text-navy-900 dark:text-white">
            State-wise Distribution
          </h2>
          <StateDistribution data={stateDistribution} />
        </div>

        <div className="card">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-navy-900 dark:text-white">
              Recently Added Records
            </h2>
            <Link to="/doctors" className="text-sm font-medium text-accent-600 hover:underline">
              View all
            </Link>
          </div>
          <ul className="divide-y divide-navy-100 dark:divide-navy-800">
            {recentDoctors.length === 0 && (
              <li className="py-3 text-sm text-navy-400">No doctors registered yet.</li>
            )}
            {recentDoctors.map((doc) => (
              <li key={doc.id} className="flex items-center justify-between py-3">
                <div>
                  <Link
                    to={`/doctors/${doc.id}`}
                    className="text-sm font-medium text-navy-800 hover:text-accent-600 dark:text-white"
                  >
                    {doc.name}
                  </Link>
                  <p className="text-xs text-navy-400">
                    {doc.specialization} · {doc.registrationNumber}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <StatusBadge status={doc.status} />
                  {doc.approvalStatus !== 'Approved' && (
                    <ApprovalBadge status={doc.approvalStatus} />
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
