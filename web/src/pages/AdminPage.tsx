import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Download,
  ExternalLink,
  FileText,
  Search,
  ShieldCheck,
  Trash2,
  Users,
} from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';

interface AdminStats {
  totalUsers: number;
  activeUsers: number;
  totalResumes: number;
  totalDownloads: number;
}

interface AdminUser {
  id: string;
  fullName: string;
  username: string;
  email: string;
  role: 'USER' | 'ADMIN';
  isActive: boolean;
  createdAt: string;
  _count: { resumes: number; socialLinks: number };
}

interface AdminResume {
  id: string;
  title: string;
  fileUrl: string;
  fileSize: number;
  downloadCount: number;
  createdAt: string;
  user: { username: string; fullName: string; email: string };
}

export function AdminPage() {
  const { user: currentAdmin } = useAuth();
  const [tab, setTab] = useState<'users' | 'resumes'>('users');
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [resumes, setResumes] = useState<AdminResume[]>([]);
  const [search, setSearch] = useState('');

  const loadStats = async () => {
    const { data } = await api.get<AdminStats>('/admin/stats');
    setStats(data);
  };

  const loadUsers = async (query = '') => {
    const { data } = await api.get('/admin/users', { params: { search: query || undefined } });
    setUsers(data.items || []);
  };

  const loadResumes = async () => {
    const { data } = await api.get<AdminResume[]>('/admin/resumes');
    setResumes(data);
  };

  useEffect(() => {
    loadStats();
    loadUsers();
    loadResumes();
  }, []);

  async function toggleStatus(target: AdminUser) {
    await api.patch(`/admin/users/${target.id}/status`, { isActive: !target.isActive });
    await Promise.all([loadStats(), loadUsers(search)]);
  }

  async function deleteUser(target: AdminUser) {
    if (!window.confirm(`Permanently delete @${target.username} and all their resumes?`)) return;
    await api.delete(`/admin/users/${target.id}`);
    await Promise.all([loadStats(), loadUsers(search), loadResumes()]);
  }

  async function deleteResume(resume: AdminResume) {
    if (!window.confirm(`Delete resume "${resume.title}" from @${resume.user.username}?`)) return;
    await api.delete(`/admin/resumes/${resume.id}`);
    await Promise.all([loadStats(), loadResumes(), loadUsers(search)]);
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-2.5">
            <ShieldCheck size={20} className="text-emerald-400" />
            <h1 className="text-lg font-bold text-white">CareerHub Admin</h1>
          </div>
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-300 hover:border-slate-500"
          >
            <ArrowLeft size={14} /> Back to Dashboard
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-8 px-4 py-8">
        {/* Stats Row */}
        {stats && (
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5">
              <div className="flex items-center justify-between text-xs text-slate-400">
                Total Users <Users size={16} className="text-emerald-400" />
              </div>
              <p className="mt-2 text-2xl font-bold text-white">{stats.totalUsers}</p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5">
              <div className="flex items-center justify-between text-xs text-slate-400">
                Active Users <Users size={16} className="text-emerald-400" />
              </div>
              <p className="mt-2 text-2xl font-bold text-white">{stats.activeUsers}</p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5">
              <div className="flex items-center justify-between text-xs text-slate-400">
                Resumes Uploaded <FileText size={16} className="text-emerald-400" />
              </div>
              <p className="mt-2 text-2xl font-bold text-white">{stats.totalResumes}</p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5">
              <div className="flex items-center justify-between text-xs text-slate-400">
                Total Downloads <Download size={16} className="text-emerald-400" />
              </div>
              <p className="mt-2 text-2xl font-bold text-white">{stats.totalDownloads}</p>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="flex items-center gap-3 border-b border-slate-800 pb-3">
          <button
            onClick={() => setTab('users')}
            className={`rounded-lg px-4 py-2 text-xs font-semibold ${
              tab === 'users' ? 'bg-emerald-500 text-slate-950' : 'bg-slate-900 text-slate-300'
            }`}
          >
            Users ({users.length})
          </button>
          <button
            onClick={() => setTab('resumes')}
            className={`rounded-lg px-4 py-2 text-xs font-semibold ${
              tab === 'resumes' ? 'bg-emerald-500 text-slate-950' : 'bg-slate-900 text-slate-300'
            }`}
          >
            Resumes ({resumes.length})
          </button>
        </div>

        {/* Users Management Tab */}
        {tab === 'users' && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 sm:max-w-sm">
              <Search size={16} className="text-slate-400" />
              <input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  loadUsers(e.target.value);
                }}
                placeholder="Search name, username, or email..."
                className="w-full bg-transparent text-sm text-white focus:outline-none"
              />
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900/60">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-800 text-xs text-slate-400 uppercase">
                  <tr>
                    <th className="px-4 py-3">User</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3">Data</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {users.map((u) => {
                    const isSelf = u.id === currentAdmin?.id;
                    return (
                      <tr key={u.id}>
                        <td className="px-4 py-3">
                          <p className="font-semibold text-white">{u.fullName}</p>
                          <p className="text-xs text-slate-400">
                            @{u.username} · {u.email}
                          </p>
                        </td>
                        <td className="px-4 py-3 text-xs">{u.role}</td>
                        <td className="px-4 py-3 text-xs text-slate-300">
                          {u._count.resumes} resumes · {u._count.socialLinks} links
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                              u.isActive
                                ? 'bg-emerald-500/15 text-emerald-300'
                                : 'bg-red-500/15 text-red-400'
                            }`}
                          >
                            {u.isActive ? 'Active' : 'Suspended'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              disabled={isSelf}
                              onClick={() => toggleStatus(u)}
                              className="rounded-lg border border-slate-700 px-2.5 py-1 text-xs text-slate-200 hover:border-slate-500 disabled:opacity-30"
                            >
                              {u.isActive ? 'Suspend' : 'Activate'}
                            </button>
                            <button
                              disabled={isSelf}
                              onClick={() => deleteUser(u)}
                              className="rounded-lg p-1.5 text-slate-400 hover:bg-red-500/10 hover:text-red-400 disabled:opacity-30"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Resumes Moderation Tab */}
        {tab === 'resumes' && (
          <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900/60">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-800 text-xs text-slate-400 uppercase">
                <tr>
                  <th className="px-4 py-3">Resume</th>
                  <th className="px-4 py-3">Owner</th>
                  <th className="px-4 py-3">Downloads</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {resumes.map((r) => (
                  <tr key={r.id}>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-white">{r.title}</p>
                      <p className="text-xs text-slate-400">{(r.fileSize / 1024).toFixed(0)} KB</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-300">
                      {r.user.fullName} (@{r.user.username})
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-300">{r.downloadCount}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <a
                          href={r.fileUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-2.5 py-1 text-xs text-slate-200 hover:border-slate-500"
                        >
                          View <ExternalLink size={12} />
                        </a>
                        <button
                          onClick={() => deleteResume(r)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-red-500/10 hover:text-red-400"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}