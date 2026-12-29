import { useEffect, useState, type FormEvent, type DragEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  FileText,
  LogOut,
  Plus,
  Shield,
  Trash2,
  Upload,
  Eye,
  QrCode,
  UploadCloud,
} from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { toast } from 'sonner';
import { PdfPreviewModal } from '../components/PdfPreviewModal';
import { QrShareModal } from '../components/QrShareModal';

type Platform = 'LINKEDIN' | 'GITHUB' | 'PORTFOLIO' | 'LEETCODE' | 'TWITTER' | 'OTHER';

interface ResumeItem {
  id: string;
  title: string;
  fileName: string;
  fileUrl: string;
  fileSize: number;
  isActive: boolean;
  downloadCount: number;
  createdAt: string;
}

interface SocialLinkItem {
  platform: Platform;
  label?: string;
  url: string;
}

const PLATFORMS: Platform[] = ['LINKEDIN', 'GITHUB', 'PORTFOLIO', 'LEETCODE', 'TWITTER', 'OTHER'];

export function DashboardPage() {
  const { user, logout, refreshUser } = useAuth();
  const [resumes, setResumes] = useState<ResumeItem[]>([]);
  const [fullName, setFullName] = useState('');
  const [headline, setHeadline] = useState('');
  const [bio, setBio] = useState('');
  const [socialLinks, setSocialLinks] = useState<SocialLinkItem[]>([]);

  const [resumeTitle, setResumeTitle] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const [dragging, setDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [previewPdf, setPreviewPdf] = useState<{ title: string; url: string } | null>(null);
  const [showQr, setShowQr] = useState(false);

  const loadProfile = async () => {
    const { data } = await api.get('/profile/me');
    setFullName(data.fullName || '');
    setHeadline(data.headline || '');
    setBio(data.bio || '');
    setResumes(data.resumes || []);
    setSocialLinks(
      (data.socialLinks || []).map((l: any) => ({
        platform: l.platform,
        label: l.label || '',
        url: l.url,
      })),
    );
  };

  useEffect(() => {
    loadProfile();
  }, []);

  async function handleUpload(e: FormEvent) {
    e.preventDefault();
    if (!file) return;
    setUploading(true);
    setUploadProgress(0);
    try {
      const formData = new FormData();
      formData.append('file', file);
      if (resumeTitle.trim()) formData.append('title', resumeTitle.trim());

      await api.post('/resumes', formData, {
        onUploadProgress: (evt) => {
          if (evt.total) setUploadProgress(Math.round((evt.loaded * 100) / evt.total));
        },
      });
      setResumeTitle('');
      setFile(null);
      await loadProfile();
      await refreshUser();
      toast.success('Resume uploaded and set as active!');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  }

  function handleDrop(e: DragEvent<HTMLLabelElement>) {
    e.preventDefault();
    setDragging(false);
    const dropped = e.dataTransfer.files?.[0];
    if (!dropped) return;
    if (dropped.type !== 'application/pdf') {
      toast.error('Please drop a PDF file only');
      return;
    }
    setFile(dropped);
  }

  async function handleActivate(id: string) {
    await api.patch(`/resumes/${id}/activate`);
    await loadProfile();
  }

  async function handleDeleteResume(id: string) {
    setError('');
    try {
      await api.delete(`/resumes/${id}`);
      await loadProfile();
      await refreshUser();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Could not delete resume');
    }
  }

  async function handleSaveProfile(e: FormEvent) {
    e.preventDefault();
    setError('');
    setMessage('');
    setSavingProfile(true);
    try {
      const cleanedLinks = socialLinks
        .filter((l) => l.url.trim() !== '')
        .map((l) => ({
          platform: l.platform,
          label: l.label?.trim() || undefined,
          url: l.url.trim(),
        }));

      await api.patch('/profile/me', {
        fullName,
        headline,
        bio,
        socialLinks: cleanedLinks,
      });
      setMessage('Profile & social links saved!');
    } catch (err: any) {
      const msg = err.response?.data?.message;
      setError(Array.isArray(msg) ? msg[0] : msg || 'Failed to save profile');
    } finally {
      setSavingProfile(false);
    }
  }

  const publicUrl = `${window.location.origin}/u/${user?.username}`;

  function copyPublicUrl() {
    navigator.clipboard.writeText(publicUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Top Bar */}
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-4">
          <div className="flex items-center gap-3">
            <img src="/logo.png" alt="CareerHub logo" className="h-8 w-8 rounded-lg" />
            <span className="text-lg font-bold text-white">
              Career<span className="text-emerald-400">Hub</span>
            </span>
            <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-xs text-slate-300">
              @{user?.username}
            </span>
          </div>

          <div className="flex items-center gap-3">
            {user?.role === 'ADMIN' && (
              <Link
                to="/admin"
                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20"
              >
                <Shield size={14} /> Admin Panel
              </Link>
            )}
            {resumes.length > 0 && (
              <Link
                to={`/u/${user?.username}`}
                target="_blank"
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
              >
                Public Page <ExternalLink size={14} />
              </Link>
            )}
            <button
              onClick={() => {
                logout();
                window.location.replace('/');
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-300 hover:border-slate-500"
            >
              <LogOut size={14} /> Logout
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-8 px-4 py-8">
        {/* Mandatory Resume Gate Banner */}
        {resumes.length === 0 ? (
          <div className="flex items-start gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-amber-200">
            <AlertTriangle size={20} className="mt-0.5 shrink-0 text-amber-400" />
            <div>
              <p className="font-semibold">Resume upload is required</p>
              <p className="text-xs text-amber-200/80">
                Upload at least one PDF resume below to activate your public profile link. Social links are optional.
              </p>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4">
            <div className="text-sm">
              <span className="font-semibold text-emerald-300">Your public profile is live: </span>
              <span className="text-slate-200">{publicUrl}</span>
            </div>
            <button
              onClick={copyPublicUrl}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800"
            >
              {copied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
              {copied ? 'Copied!' : 'Copy Link'}
            </button>
            <button
              onClick={() => setShowQr(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-slate-900 px-3 py-1.5 text-xs font-medium text-emerald-300 hover:bg-slate-800"
            >
              <QrCode size={14} /> QR Code
            </button>
          </div>
        )}

        {message && <p className="rounded-lg bg-emerald-500/10 p-3 text-xs text-emerald-300">{message}</p>}
        {error && <p className="rounded-lg bg-red-500/10 p-3 text-xs text-red-400">{error}</p>}

        {/* Section 1: Resumes (Mandatory) */}
        <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
          <h2 className="text-lg font-bold text-white">Your Resumes (Required)</h2>
          <p className="mt-1 text-xs text-slate-400">
            Upload PDF resumes (max 5 MB). Keep multiple versions and mark one as Active.
          </p>

          <form onSubmit={handleUpload} className="mt-5 space-y-3">
            <label
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
              className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center transition ${dragging
                  ? 'border-emerald-400 bg-emerald-500/10'
                  : 'border-slate-700 bg-slate-950/60 hover:border-slate-500'
                }`}
            >
              <UploadCloud size={28} className="text-emerald-400" />
              <p className="mt-2 text-sm font-medium text-white">
                {file ? file.name : 'Drag & drop your PDF resume here, or click to browse'}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                {file ? `${(file.size / 1024).toFixed(0)} KB selected` : 'PDF only · Max 5 MB'}
              </p>
              <input
                type="file"
                accept="application/pdf"
                className="hidden"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
              />
            </label>

            {uploading && (
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full bg-emerald-500 transition-all duration-150"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            )}

            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                type="text"
                value={resumeTitle}
                onChange={(e) => setResumeTitle(e.target.value)}
                placeholder="Version title (e.g., Node.js Backend Resume)"
                className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
              <button
                disabled={uploading || !file}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-500 px-5 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-50"
              >
                <Upload size={16} />
                {uploading ? `Uploading ${uploadProgress}%` : 'Upload PDF'}
              </button>
            </div>
          </form>

          <div className="mt-6 space-y-3">
            {resumes.map((r) => (
              <div
                key={r.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/70 p-4"
              >
                <div className="flex items-center gap-3">
                  <FileText size={20} className="text-emerald-400" />
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-white">{r.title}</p>
                      {r.isActive && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-medium text-emerald-300">
                          <CheckCircle2 size={12} /> Active
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400">
                      {(r.fileSize / 1024).toFixed(0)} KB · {r.downloadCount} downloads
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setPreviewPdf({ title: r.title, url: r.fileUrl })}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-200 hover:border-slate-500"
                  >
                    <Eye size={13} /> Preview
                  </button>
                  {!r.isActive && (
                    <button
                      onClick={() => handleActivate(r.id)}
                      className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs text-emerald-300 hover:bg-slate-700"
                    >
                      Set Active
                    </button>
                  )}
                  <button
                    onClick={() => handleDeleteResume(r.id)}
                    disabled={resumes.length <= 1}
                    title={resumes.length <= 1 ? 'At least one resume is required' : 'Delete resume'}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-red-500/10 hover:text-red-400 disabled:opacity-30"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Section 2: Profile & Optional Social Links */}
        <form
          onSubmit={handleSaveProfile}
          className="space-y-5 rounded-2xl border border-slate-800 bg-slate-900/60 p-6"
        >
          <div>
            <h2 className="text-lg font-bold text-white">Profile &amp; Optional Social Links</h2>
            <p className="mt-1 text-xs text-slate-400">
              Add LinkedIn, GitHub, Portfolio, or coding profiles—all optional.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs text-slate-300">Full Name</label>
              <input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300">Headline</label>
              <input
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder="Node.js & NestJS Backend Developer"
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-slate-300">Short Bio</label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="A brief summary for recruiters..."
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
            />
          </div>

          {/* Optional Social Links Builder */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-300">Social &amp; Profile Links (Optional)</label>
              <button
                type="button"
                onClick={() => setSocialLinks([...socialLinks, { platform: 'LINKEDIN', label: '', url: '' }])}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-2.5 py-1 text-xs text-emerald-400 hover:border-emerald-500"
              >
                <Plus size={14} /> Add Link
              </button>
            </div>

            {socialLinks.map((link, idx) => (
              <div key={idx} className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                <select
                  value={link.platform}
                  onChange={(e) => {
                    const next = [...socialLinks];
                    next[idx].platform = e.target.value as Platform;
                    setSocialLinks(next);
                  }}
                  className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-white sm:col-span-3"
                >
                  {PLATFORMS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
                <input
                  type="url"
                  required
                  value={link.url}
                  onChange={(e) => {
                    const next = [...socialLinks];
                    next[idx].url = e.target.value;
                    setSocialLinks(next);
                  }}
                  placeholder="https://linkedin.com/in/..."
                  className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white sm:col-span-8"
                />
                <button
                  type="button"
                  onClick={() => setSocialLinks(socialLinks.filter((_, i) => i !== idx))}
                  className="inline-flex items-center justify-center rounded-lg border border-slate-800 p-2 text-slate-400 hover:text-red-400 sm:col-span-1"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>

          <button
            disabled={savingProfile}
            className="rounded-lg bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-60"
          >
            {savingProfile ? 'Saving...' : 'Save Profile'}
          </button>
        </form>
      </main>
      {previewPdf && (
        <PdfPreviewModal
          title={previewPdf.title}
          url={previewPdf.url}
          onClose={() => setPreviewPdf(null)}
        />
      )}
      {showQr && user && (
        <QrShareModal username={user.username} url={publicUrl} onClose={() => setShowQr(false)} />
      )}
    </div>
  );
}