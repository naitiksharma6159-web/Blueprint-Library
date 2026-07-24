import React, { useState, useEffect } from 'react';
import { getAdminUsersApi } from '../../api/admin';
import { LoadingSkeleton } from '../../components/common/LoadingSkeleton';
import { useToast } from '../../hooks/useToast';
import {
  Users,
  Search,
  Mail,
  Shield,
  UserCheck,
  Clock,
  RefreshCw,
  Copy,
  Check,
  Calendar
} from 'lucide-react';

export const AdminUsersPage = () => {
  const { showSuccess, showError } = useToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [copiedId, setCopiedId] = useState(null);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const data = await getAdminUsersApi({ search: searchTerm });
      setUsers(data);
    } catch (err) {
      showError(err.response?.data?.detail || 'Failed to fetch users list.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [searchTerm]);

  const handleCopyEmail = (email, id) => {
    navigator.clipboard.writeText(email);
    setCopiedId(id);
    showSuccess('Email copied to clipboard!');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const formatLastLogin = (dateString) => {
    if (!dateString) return <span className="text-slate-500 italic">Never logged in</span>;
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    let relativeTime = '';
    if (diffMins < 2) relativeTime = 'Just now';
    else if (diffMins < 60) relativeTime = `${diffMins} mins ago`;
    else if (diffHours < 24) relativeTime = `${diffHours} ${diffHours === 1 ? 'hour' : 'hours'} ago`;
    else relativeTime = `${diffDays} ${diffDays === 1 ? 'day' : 'days'} ago`;

    return (
      <div className="flex flex-col">
        <span className="font-semibold text-emerald-400 flex items-center gap-1.5">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          {relativeTime}
        </span>
        <span className="text-[11px] text-slate-400">{date.toLocaleString()}</span>
      </div>
    );
  };

  const totalUsers = users.length;
  const loggedInUsers = users.filter((u) => u.last_login_at).length;
  const adminUsers = users.filter((u) => u.role === 'ADMIN').length;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 glass-card rounded-3xl p-6 border border-slate-800 bg-gradient-to-r from-violet-900/10 via-slate-900/40 to-indigo-900/10">
        <div>
          <div className="flex items-center gap-2 text-violet-400 font-bold text-xs uppercase tracking-wider mb-1">
            <Shield className="w-4 h-4 text-violet-400" /> Admin Console
          </div>
          <h1 className="text-2xl font-extrabold text-slate-100 flex items-center gap-2">
            <Users className="w-6 h-6 text-violet-400" /> Logged In & Registered Users
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            View all users logging into the system along with their email address, account status, and login timestamps.
          </p>
        </div>

        <button
          onClick={fetchUsers}
          className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs flex items-center gap-2 border border-slate-700 transition-all"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> Refresh Users
        </button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-card rounded-2xl p-5 border border-slate-800 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-violet-600/20 text-violet-400 flex items-center justify-center font-bold">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase">Total Registered</p>
            <p className="text-2xl font-black text-slate-100">{loading ? '...' : totalUsers}</p>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-5 border border-slate-800 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase">Logged In Users</p>
            <p className="text-2xl font-black text-slate-100">{loading ? '...' : loggedInUsers}</p>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-5 border border-slate-800 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase">System Admins</p>
            <p className="text-2xl font-black text-slate-100">{loading ? '...' : adminUsers}</p>
          </div>
        </div>
      </div>

      {/* Search Filter Bar */}
      <div className="glass-card rounded-2xl p-4 border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-96">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search user by Email or Name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900/80 border border-slate-800 text-slate-100 text-sm placeholder-slate-500 focus:outline-none focus:border-violet-500 transition-colors"
          />
        </div>
        <span className="text-xs text-slate-400 font-medium">
          Showing <strong className="text-slate-200">{users.length}</strong> user records
        </span>
      </div>

      {/* Main Users Table */}
      {loading ? (
        <LoadingSkeleton type="table" count={4} />
      ) : users.length === 0 ? (
        <div className="glass-card rounded-3xl p-12 text-center border border-slate-800 space-y-3">
          <Users className="w-12 h-12 text-slate-600 mx-auto" />
          <h3 className="text-lg font-bold text-slate-300">No Users Found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            {searchTerm ? `No users match the search filter "${searchTerm}".` : 'No registered users in the database yet.'}
          </p>
        </div>
      ) : (
        <div className="glass-card rounded-3xl border border-slate-800 overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/70 text-xs font-bold text-slate-400 uppercase tracking-wider">
                  <th className="p-4">User</th>
                  <th className="p-4">Email Address</th>
                  <th className="p-4">Role</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Last Login</th>
                  <th className="p-4">Joined Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-sm">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-800/40 transition-colors">
                    {/* User Info */}
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-violet-600/20 text-violet-400 flex items-center justify-center font-bold text-sm border border-violet-500/20">
                          {u.full_name ? u.full_name.charAt(0).toUpperCase() : 'U'}
                        </div>
                        <div>
                          <p className="font-bold text-slate-100">{u.full_name}</p>
                          <p className="text-[11px] text-slate-500 font-mono">ID: #{u.id}</p>
                        </div>
                      </div>
                    </td>

                    {/* Email with copy button */}
                    <td className="p-4">
                      <div className="inline-flex items-center gap-2 bg-slate-900/90 border border-slate-800 px-3 py-1.5 rounded-xl group">
                        <Mail className="w-3.5 h-3.5 text-violet-400" />
                        <span className="font-mono text-xs font-semibold text-slate-200 select-all">{u.email}</span>
                        <button
                          onClick={() => handleCopyEmail(u.email, u.id)}
                          className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
                          title="Copy Email"
                        >
                          {copiedId === u.id ? (
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100 transition-opacity" />
                          )}
                        </button>
                      </div>
                    </td>

                    {/* Role */}
                    <td className="p-4">
                      {u.role === 'ADMIN' ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-500/10 text-amber-400 border border-amber-500/30">
                          <Shield className="w-3 h-3" /> ADMIN
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-violet-500/10 text-violet-300 border border-violet-500/20">
                          READER
                        </span>
                      )}
                    </td>

                    {/* Status */}
                    <td className="p-4">
                      {u.is_active ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          <UserCheck className="w-3 h-3" /> Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-rose-500/10 text-rose-400 border border-rose-500/20">
                          Inactive
                        </span>
                      )}
                    </td>

                    {/* Last Login */}
                    <td className="p-4">{formatLastLogin(u.last_login_at)}</td>

                    {/* Joined Date */}
                    <td className="p-4 text-xs text-slate-400">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-500" />
                        {new Date(u.created_at).toLocaleDateString()}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminUsersPage;
