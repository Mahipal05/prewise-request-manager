'use client';

import { useEffect, useState } from 'react';
import { RequestItem, RequestStatus, Role } from '@/types/request';
import { ALLOWED_TRANSITIONS } from '@/lib/validation';
import {
  Plus,
  Shield,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Clock,
  Sun,
  Moon,
  Layers,
  Sparkles,
  ArrowRight,
} from 'lucide-react';

const STATUS_STYLES: Record<
  RequestStatus,
  { light: string; dark: string; dot: string }
> = {
  OPEN: {
    light: 'bg-sky-50 text-sky-700 border-sky-200',
    dark: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
    dot: 'bg-sky-500',
  },
  IN_REVIEW: {
    light: 'bg-amber-50 text-amber-700 border-amber-200',
    dark: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    dot: 'bg-amber-500',
  },
  APPROVED: {
    light: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dark: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    dot: 'bg-emerald-500',
  },
  REJECTED: {
    light: 'bg-rose-50 text-rose-700 border-rose-200',
    dark: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
    dot: 'bg-rose-500',
  },
  COMPLETED: {
    light: 'bg-violet-50 text-violet-700 border-violet-200',
    dark: 'bg-violet-500/15 text-violet-300 border-violet-500/30',
    dot: 'bg-violet-500',
  },
};

const PRIORITY_STYLES: Record<
  'LOW' | 'MEDIUM' | 'HIGH',
  { light: string; dark: string }
> = {
  LOW: {
    light: 'bg-slate-100 text-slate-600 border-slate-200',
    dark: 'bg-slate-800 text-slate-300 border-slate-700',
  },
  MEDIUM: {
    light: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    dark: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
  },
  HIGH: {
    light: 'bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200',
    dark: 'bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-500/30',
  },
};

export default function RequestDashboard() {
  const [darkMode, setDarkMode] = useState<boolean>(true);
  const [role, setRole] = useState<Role>('MANAGER');
  const [requests, setRequests] = useState<RequestItem[]>([]);
  const [allRequests, setAllRequests] = useState<RequestItem[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Create form state
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<'IT' | 'HR' | 'FINANCE' | 'OPERATIONS'>('IT');
  const [priority, setPriority] = useState<'LOW' | 'MEDIUM' | 'HIGH'>('MEDIUM');
  const [createdBy, setCreatedBy] = useState('');

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const [filteredRes, allRes] = await Promise.all([
        fetch(`/api/requests${statusFilter !== 'ALL' ? `?status=${statusFilter}` : ''}`, {
          headers: { 'x-user-role': role },
        }),
        fetch('/api/requests', {
          headers: { 'x-user-role': role },
        }),
      ]);
      const filteredJson = await filteredRes.json();
      const allJson = await allRes.json();
      setRequests(filteredJson.data || []);
      setAllRequests(allJson.data || []);
    } catch {
      setError('Failed to fetch requests.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, [statusFilter]);

  const showNotice = (msg: string, isError = false) => {
    if (isError) {
      setError(msg);
      setSuccess(null);
    } else {
      setSuccess(msg);
      setError(null);
    }
    setTimeout(() => {
      setError(null);
      setSuccess(null);
    }, 4500);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/requests', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-user-role': role,
      },
      body: JSON.stringify({ title, description, category, priority, createdBy }),
    });
    const json = await res.json();
    if (!res.ok) {
      const detailMsg = json.details
        ? Object.values(json.details).flat().join(' ')
        : json.error;
      showNotice(detailMsg || 'Failed to create request', true);
      return;
    }
    setTitle('');
    setDescription('');
    setCreatedBy('');
    setShowForm(false);
    showNotice(`Created ${json.data.id} successfully`);
    fetchRequests();
  };

  const handleTransition = async (id: string, nextStatus: RequestStatus) => {
    const res = await fetch(`/api/requests/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'x-user-role': role,
      },
      body: JSON.stringify({
        status: nextStatus,
        comment: `Transitioned to ${nextStatus} by ${role}`,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      showNotice(json.error || 'Transition failed', true);
      return;
    }
    showNotice(`${id} moved to ${nextStatus}`);
    fetchRequests();
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/requests/${id}`, {
      method: 'DELETE',
      headers: { 'x-user-role': role },
    });
    const json = await res.json();
    if (!res.ok) {
      showNotice(json.error || 'Delete failed', true);
      return;
    }
    showNotice(`Deleted ${id}`);
    fetchRequests();
  };

  const counts = {
    TOTAL: allRequests.length,
    OPEN: allRequests.filter((r) => r.status === 'OPEN').length,
    IN_REVIEW: allRequests.filter((r) => r.status === 'IN_REVIEW').length,
    APPROVED: allRequests.filter((r) => r.status === 'APPROVED').length,
    COMPLETED: allRequests.filter((r) => r.status === 'COMPLETED').length,
  };

  const roleBadgeColor =
    role === 'ADMIN'
      ? darkMode
        ? 'bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-500/40'
        : 'bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200'
      : role === 'MANAGER'
        ? darkMode
          ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40'
          : 'bg-indigo-50 text-indigo-700 border-indigo-200'
        : darkMode
          ? 'bg-sky-500/20 text-sky-300 border-sky-500/40'
          : 'bg-sky-50 text-sky-700 border-sky-200';

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${darkMode
        ? 'bg-[#090d16] text-slate-100'
        : 'bg-gradient-to-br from-slate-50 via-indigo-50/40 to-fuchsia-50/30 text-slate-900'
        }`}
    >
      {/* Subtle Top Gradient Accent Bar */}
      <div className="h-1 w-full bg-gradient-to-r from-sky-500 via-indigo-500 to-fuchsia-500" />

      {/* Header */}
      <header
        className={`sticky top-0 z-20 backdrop-blur-xl border-b transition-colors duration-300 ${darkMode
          ? 'bg-[#0f1623]/80 border-slate-800/80'
          : 'bg-white/80 border-slate-200/80'
          }`}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500 text-white shadow-lg shadow-indigo-500/25">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500 bg-clip-text text-transparent">
                Prewise Request Manager
              </h1>
              <p
                className={`text-xs flex items-center gap-1 ${darkMode ? 'text-slate-400' : 'text-slate-500'
                  }`}
              >
                <Sparkles className="w-3 h-3 text-indigo-400" />
                Role-based workflow with backend Zod validation
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            {/* Dark/Light Toggle */}
            <button
              onClick={() => setDarkMode((v) => !v)}
              title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className={`p-2 rounded-xl border transition cursor-pointer ${darkMode
                ? 'bg-slate-800/80 border-slate-700 text-amber-300 hover:bg-slate-700'
                : 'bg-white border-slate-200 text-indigo-600 hover:bg-indigo-50'
                }`}
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Role Switcher */}
            <div
              className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border ${roleBadgeColor}`}
            >
              <Shield className="w-4 h-4 shrink-0" />
              <span className="text-xs font-medium opacity-80">Role:</span>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as Role)}
                className="bg-transparent text-sm font-bold focus:outline-none cursor-pointer"
              >
                <option value="USER" className="text-slate-900 bg-white">
                  USER
                </option>
                <option value="MANAGER" className="text-slate-900 bg-white">
                  MANAGER
                </option>
                <option value="ADMIN" className="text-slate-900 bg-white">
                  ADMIN
                </option>
              </select>
            </div>

            {/* New Request Button */}
            <button
              onClick={() => setShowForm((v) => !v)}
              className="flex items-center gap-1.5 bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 hover:from-indigo-500 hover:via-violet-500 hover:to-fuchsia-500 text-white text-sm font-semibold px-4 py-2 rounded-xl shadow-md shadow-indigo-500/25 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              New Request
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-7 space-y-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3.5">
          {[
            { label: 'Total', value: counts.TOTAL, gradient: 'from-indigo-500 to-violet-500' },
            { label: 'Open', value: counts.OPEN, gradient: 'from-sky-500 to-cyan-500' },
            { label: 'In Review', value: counts.IN_REVIEW, gradient: 'from-amber-500 to-orange-500' },
            { label: 'Approved', value: counts.APPROVED, gradient: 'from-emerald-500 to-teal-500' },
            { label: 'Completed', value: counts.COMPLETED, gradient: 'from-fuchsia-500 to-pink-500' },
          ].map((stat) => (
            <div
              key={stat.label}
              className={`rounded-2xl p-4 border transition-all ${darkMode
                ? 'bg-[#111827]/90 border-slate-800 hover:border-slate-700'
                : 'bg-white/90 border-slate-200 shadow-sm hover:shadow-md'
                }`}
            >
              <div className={`h-1.5 w-10 rounded-full bg-gradient-to-r ${stat.gradient} mb-3`} />
              <p
                className={`text-xs font-medium ${darkMode ? 'text-slate-400' : 'text-slate-500'
                  }`}
              >
                {stat.label}
              </p>
              <p className="text-2xl font-bold mt-0.5">{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Notifications */}
        {error && (
          <div
            className={`flex items-center gap-2.5 px-4 py-3 rounded-xl border text-sm font-medium ${darkMode
              ? 'bg-rose-500/10 border-rose-500/30 text-rose-300'
              : 'bg-rose-50 border-rose-200 text-rose-700'
              }`}
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
        {success && (
          <div
            className={`flex items-center gap-2.5 px-4 py-3 rounded-xl border text-sm font-medium ${darkMode
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
              : 'bg-emerald-50 border-emerald-200 text-emerald-700'
              }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        {/* Create New Request Form */}
        {showForm && (
          <form
            onSubmit={handleCreate}
            className={`rounded-2xl p-6 border shadow-xl space-y-5 ${darkMode
              ? 'bg-[#111827] border-indigo-500/30'
              : 'bg-white border-indigo-200'
              }`}
          >
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-lg bg-gradient-to-r from-indigo-400 to-fuchsia-400 bg-clip-text text-transparent">
                Create New Request
              </h2>
              <span className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                Submitting as <strong>{role}</strong>
              </span>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label
                  className={`block text-xs font-semibold mb-1.5 ${darkMode ? 'text-slate-300' : 'text-slate-600'
                    }`}
                >
                  Title
                </label>
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., VPN access for remote work"
                  className={`w-full rounded-xl px-3.5 py-2.5 text-sm border focus:ring-2 focus:ring-indigo-500 focus:outline-none ${darkMode
                    ? 'bg-slate-900 border-slate-700 text-slate-100 placeholder-slate-500'
                    : 'bg-slate-50 border-slate-300 text-slate-900'
                    }`}
                />
              </div>
              <div>
                <label
                  className={`block text-xs font-semibold mb-1.5 ${darkMode ? 'text-slate-300' : 'text-slate-600'
                    }`}
                >
                  Your Name
                </label>
                <input
                  required
                  value={createdBy}
                  onChange={(e) => setCreatedBy(e.target.value)}
                  placeholder="e.g., Srinivasa Rao"
                  className={`w-full rounded-xl px-3.5 py-2.5 text-sm border focus:ring-2 focus:ring-indigo-500 focus:outline-none ${darkMode
                    ? 'bg-slate-900 border-slate-700 text-slate-100 placeholder-slate-500'
                    : 'bg-slate-50 border-slate-300 text-slate-900'
                    }`}
                />
              </div>
              <div>
                <label
                  className={`block text-xs font-semibold mb-1.5 ${darkMode ? 'text-slate-300' : 'text-slate-600'
                    }`}
                >
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value as 'IT' | 'HR' | 'FINANCE' | 'OPERATIONS')
                  }
                  className={`w-full rounded-xl px-3.5 py-2.5 text-sm border focus:ring-2 focus:ring-indigo-500 focus:outline-none ${darkMode
                    ? 'bg-slate-900 border-slate-700 text-slate-100'
                    : 'bg-slate-50 border-slate-300 text-slate-900'
                    }`}
                >
                  <option value="IT">IT</option>
                  <option value="HR">HR</option>
                  <option value="FINANCE">FINANCE</option>
                  <option value="OPERATIONS">OPERATIONS</option>
                </select>
              </div>
              <div>
                <label
                  className={`block text-xs font-semibold mb-1.5 ${darkMode ? 'text-slate-300' : 'text-slate-600'
                    }`}
                >
                  Priority
                </label>
                <select
                  value={priority}
                  onChange={(e) =>
                    setPriority(e.target.value as 'LOW' | 'MEDIUM' | 'HIGH')
                  }
                  className={`w-full rounded-xl px-3.5 py-2.5 text-sm border focus:ring-2 focus:ring-indigo-500 focus:outline-none ${darkMode
                    ? 'bg-slate-900 border-slate-700 text-slate-100'
                    : 'bg-slate-50 border-slate-300 text-slate-900'
                    }`}
                >
                  <option value="LOW">LOW</option>
                  <option value="MEDIUM">MEDIUM</option>
                  <option value="HIGH">HIGH</option>
                </select>
              </div>
            </div>

            <div>
              <label
                className={`block text-xs font-semibold mb-1.5 ${darkMode ? 'text-slate-300' : 'text-slate-600'
                  }`}
              >
                Description
              </label>
              <textarea
                required
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Provide clear details (min 10 characters)..."
                className={`w-full rounded-xl px-3.5 py-2.5 text-sm border focus:ring-2 focus:ring-indigo-500 focus:outline-none ${darkMode
                  ? 'bg-slate-900 border-slate-700 text-slate-100 placeholder-slate-500'
                  : 'bg-slate-50 border-slate-300 text-slate-900'
                  }`}
              />
            </div>

            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className={`px-4 py-2 text-sm font-medium rounded-xl border transition cursor-pointer ${darkMode
                  ? 'border-slate-700 text-slate-300 hover:bg-slate-800'
                  : 'border-slate-300 text-slate-600 hover:bg-slate-100'
                  }`}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-sm font-semibold rounded-xl bg-gradient-to-r from-indigo-600 to-fuchsia-600 text-white hover:from-indigo-500 hover:to-fuchsia-500 shadow-md transition cursor-pointer"
              >
                Submit Request
              </button>
            </div>
          </form>
        )}

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {['ALL', 'OPEN', 'IN_REVIEW', 'APPROVED', 'REJECTED', 'COMPLETED'].map((st) => {
            const active = statusFilter === st;
            return (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${active
                  ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white border-transparent shadow-sm shadow-indigo-500/30'
                  : darkMode
                    ? 'bg-[#111827] text-slate-400 border-slate-800 hover:text-slate-200 hover:border-slate-700'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
              >
                {st}
              </button>
            );
          })}
        </div>

        {/* Requests List */}
        {loading ? (
          <div className="py-12 text-center text-sm text-slate-400 animate-pulse">
            Loading requests...
          </div>
        ) : requests.length === 0 ? (
          <div
            className={`border border-dashed rounded-2xl p-12 text-center text-sm ${darkMode
              ? 'bg-[#111827]/50 border-slate-800 text-slate-400'
              : 'bg-white/60 border-slate-300 text-slate-500'
              }`}
          >
            No requests found for this filter.
          </div>
        ) : (
          <div className="space-y-4">
            {requests.map((item) => {
              const nextOptions = ALLOWED_TRANSITIONS[item.status];
              const statusStyle = STATUS_STYLES[item.status];
              const priorityStyle = PRIORITY_STYLES[item.priority];

              return (
                <div
                  key={item.id}
                  className={`rounded-2xl p-5 sm:p-6 border transition-all duration-200 space-y-4 ${darkMode
                    ? 'bg-[#111827] border-slate-800 hover:border-indigo-500/40 shadow-lg shadow-black/20'
                    : 'bg-white border-slate-200 hover:border-indigo-300 shadow-sm hover:shadow-md'
                    }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="space-y-2 flex-1 min-w-[240px]">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`text-xs font-mono font-semibold px-2 py-0.5 rounded-md ${darkMode
                            ? 'bg-slate-800 text-slate-300'
                            : 'bg-slate-100 text-slate-600'
                            }`}
                        >
                          {item.id}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-0.5 rounded-full border ${darkMode ? statusStyle.dark : statusStyle.light
                            }`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${statusStyle.dot}`} />
                          {item.status}
                        </span>
                        <span
                          className={`text-xs font-medium px-2 py-0.5 rounded-md border ${darkMode
                            ? 'bg-slate-800/80 text-slate-300 border-slate-700'
                            : 'bg-slate-50 text-slate-600 border-slate-200'
                            }`}
                        >
                          {item.category}
                        </span>
                        <span
                          className={`text-xs font-semibold px-2 py-0.5 rounded-md border ${darkMode ? priorityStyle.dark : priorityStyle.light
                            }`}
                        >
                          {item.priority}
                        </span>
                      </div>

                      <h3 className="font-bold text-base sm:text-lg leading-snug">
                        {item.title}
                      </h3>
                      <p
                        className={`text-sm leading-relaxed ${darkMode ? 'text-slate-300' : 'text-slate-600'
                          }`}
                      >
                        {item.description}
                      </p>
                      <p
                        className={`text-xs ${darkMode ? 'text-slate-500' : 'text-slate-400'
                          }`}
                      >
                        Submitted by{' '}
                        <span
                          className={`font-semibold ${darkMode ? 'text-slate-300' : 'text-slate-700'
                            }`}
                        >
                          {item.createdBy}
                        </span>
                      </p>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      {nextOptions.map((target) => (
                        <button
                          key={target}
                          onClick={() => handleTransition(item.id, target)}
                          className={`inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-xl border transition-all cursor-pointer ${darkMode
                            ? 'border-indigo-500/40 bg-indigo-500/15 text-indigo-300 hover:bg-indigo-500/25'
                            : 'border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
                            }`}
                        >
                          <ArrowRight className="w-3 h-3" />
                          {target}
                        </button>
                      ))}
                      <button
                        onClick={() => handleDelete(item.id)}
                        title="Delete (ADMIN only)"
                        className={`p-2 rounded-xl border transition-all cursor-pointer ${darkMode
                          ? 'border-slate-700 text-slate-400 hover:text-rose-400 hover:border-rose-500/40 hover:bg-rose-500/10'
                          : 'border-slate-200 text-slate-400 hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50'
                          }`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Audit History */}
                  <div
                    className={`pt-3.5 border-t ${darkMode ? 'border-slate-800' : 'border-slate-100'
                      }`}
                  >
                    <p
                      className={`text-[11px] font-semibold uppercase tracking-wider mb-2 flex items-center gap-1.5 ${darkMode ? 'text-slate-500' : 'text-slate-400'
                        }`}
                    >
                      <Clock className="w-3.5 h-3.5" /> Audit History
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {item.history.map((h, i) => (
                        <span
                          key={i}
                          className={`text-[11px] rounded-lg px-2.5 py-1 border ${darkMode
                            ? 'bg-slate-900 border-slate-800 text-slate-300'
                            : 'bg-slate-50 border-slate-200 text-slate-600'
                            }`}
                        >
                          <span className="font-semibold">{h.status}</span> by{' '}
                          <span className="text-indigo-400 font-semibold">
                            {h.changedBy}
                          </span>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}