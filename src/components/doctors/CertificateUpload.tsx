import { useRef } from 'react';
import { Paperclip, X, FileText } from 'lucide-react';
import type { CertificateMeta } from '../../types/doctor.types';

interface CertificateUploadProps {
  certificates: CertificateMeta[];
  onChange: (certificates: CertificateMeta[]) => void;
  error?: string;
}

const generateId = (): string => `cert-${Date.now()}-${Math.floor(Math.random() * 10000)}`;

/**
 * Lets applicants attach academic/certification documents during
 * self-registration. Since there is no backend/file storage, only file
 * metadata (name, type, timestamp) is captured and persisted — not the
 * actual file bytes — which is sufficient for the admin approval workflow
 * to reference "what was submitted".
 */
export function CertificateUpload({ certificates, onChange, error }: CertificateUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const additions: CertificateMeta[] = Array.from(files).map((file) => ({
      id: generateId(),
      name: file.name,
      type: 'Academic Certificate',
      uploadedAt: new Date().toISOString(),
    }));
    onChange([...certificates, ...additions]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeCertificate = (id: string) => {
    onChange(certificates.filter((cert) => cert.id !== id));
  };

  const updateType = (id: string, type: string) => {
    onChange(certificates.map((cert) => (cert.id === id ? { ...cert, type } : cert)));
  };

  return (
    <div>
      <label className="field-label">
        Academic Certificates & Qualifications
        <span className="ml-0.5 text-accent-500">*</span>
      </label>

      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        className="flex w-full items-center justify-center gap-2 rounded-lg border-2 border-dashed border-navy-200 bg-navy-50/50 px-4 py-4 text-sm text-navy-500 transition hover:border-accent-400 hover:bg-accent-50 dark:border-navy-700 dark:bg-navy-800/40 dark:text-navy-300"
      >
        <Paperclip size={16} />
        Click to attach degree certificates, MCI/NMC certificates, etc.
      </button>
      <input
        ref={fileInputRef}
        type="file"
        multiple
        className="hidden"
        accept=".pdf,.jpg,.jpeg,.png"
        onChange={(e) => handleFiles(e.target.files)}
      />

      {certificates.length > 0 && (
        <ul className="mt-3 space-y-2">
          {certificates.map((cert) => (
            <li
              key={cert.id}
              className="flex items-center gap-3 rounded-lg border border-navy-100 bg-white p-2.5 dark:border-navy-800 dark:bg-navy-900"
            >
              <FileText size={16} className="shrink-0 text-navy-400" />
              <span className="flex-1 truncate text-sm text-navy-700 dark:text-navy-200">
                {cert.name}
              </span>
              <select
                value={cert.type}
                onChange={(e) => updateType(cert.id, e.target.value)}
                className="field-input w-auto py-1 text-xs"
              >
                <option value="Degree Certificate">Degree Certificate</option>
                <option value="Internship Certificate">Internship Certificate</option>
                <option value="Specialization Certificate">Specialization Certificate</option>
                <option value="MCI/NMC Certificate">MCI/NMC Certificate</option>
                <option value="Other">Other</option>
              </select>
              <button
                type="button"
                onClick={() => removeCertificate(cert.id)}
                className="shrink-0 rounded p-1 text-navy-400 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-900/30"
                aria-label={`Remove ${cert.name}`}
              >
                <X size={15} />
              </button>
            </li>
          ))}
        </ul>
      )}
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}
