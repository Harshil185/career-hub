import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Eye, ExternalLink, FileText, QrCode } from 'lucide-react';
import { api, API_URL } from '../lib/api';
import { PdfPreviewModal } from '../components/PdfPreviewModal';
import { QrShareModal } from '../components/QrShareModal';

interface PublicProfile {
  username: string;
  fullName: string;
  headline?: string;
  bio?: string;
  activeResume: {
    title: string;
    fileUrl: string;
    downloadCount: number;
  };
  socialLinks: {
    id: string;
    platform: string;
    label?: string;
    url: string;
  }[];
}

export function PublicProfilePage() {
  const { username } = useParams();
  const [profile, setProfile] = useState<PublicProfile | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [showQr, setShowQr] = useState(false);

  useEffect(() => {
    api
      .get<PublicProfile>(`/public/${username}`)
      .then((res) => setProfile(res.data))
      .catch(() => setNotFound(true));
  }, [username]);

  if (notFound) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-950 px-4 text-center text-slate-200">
        <h1 className="text-2xl font-bold text-white">Profile Not Found</h1>
        <p className="mt-2 text-sm text-slate-400">
          This user hasn&apos;t uploaded a resume yet or the username doesn&apos;t exist.
        </p>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-400">
        Loading profile...
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-16 text-slate-100">
      <div className="w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900/70 p-8 text-center shadow-xl">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/20 text-2xl font-bold text-emerald-400">
          {profile.fullName.charAt(0).toUpperCase()}
        </div>

        <h1 className="mt-4 text-2xl font-bold text-white">{profile.fullName}</h1>
        {profile.headline && <p className="mt-1 text-sm font-medium text-emerald-400">{profile.headline}</p>}
        {profile.bio && <p className="mt-3 text-sm leading-relaxed text-slate-400">{profile.bio}</p>}

        {/* Primary Resume Button (tracks downloads) */}
        <a
          href={`${API_URL}/public/${profile.username}/resume`}
          target="_blank"
          rel="noreferrer"
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
        >
          <FileText size={18} />
          View / Download Resume ({profile.activeResume.title})
        </a>

        <div className="mt-2.5 flex gap-2">
          <button
            onClick={() => setShowPreview(true)}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-700 py-2.5 text-xs font-semibold text-slate-200 hover:border-emerald-500/50 hover:text-white"
          >
            <Eye size={15} /> Preview PDF
          </button>
          <button
            onClick={() => setShowQr(true)}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-700 px-4 py-2.5 text-xs font-semibold text-slate-200 hover:border-emerald-500/50 hover:text-white"
          >
            <QrCode size={15} /> QR
          </button>
        </div>

        {/* Optional Social Links */}
        {profile.socialLinks.length > 0 && (
          <div className="mt-4 space-y-2.5">
            {profile.socialLinks.map((link) => (
              <a
                key={link.id}
                href={link.url}
                target="_blank"
                rel="noreferrer"
                className="flex w-full items-center justify-between rounded-xl border border-slate-800 bg-slate-950 px-4 py-3 text-sm font-medium text-slate-200 transition hover:border-emerald-500/50 hover:text-white"
              >
                <span>{link.label || link.platform}</span>
                <ExternalLink size={15} className="text-slate-400" />
              </a>
            ))}
          </div>
        )}
      </div>
      {showPreview && (
        <PdfPreviewModal
          title={profile.activeResume.title}
          url={profile.activeResume.fileUrl}
          onClose={() => setShowPreview(false)}
        />
      )}
      {showQr && (
        <QrShareModal
          username={profile.username}
          url={window.location.href}
          onClose={() => setShowQr(false)}
        />
      )}
    </div>
  );
}