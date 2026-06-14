import { useEffect, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import * as userService from '../services/userService';
import type { User } from '../types';
import { User as UserIcon, Users as UsersIcon } from 'lucide-react';
import { Link } from 'react-router-dom';

const roleOptions: Array<{ label: string; value: User['role'] }> = [
  { label: 'Manager', value: 'manager' },
  { label: 'Team Lead', value: 'teamLead' },
  { label: 'Developer', value: 'developer' },
];

const Team = () => {
  const { user } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingRoleId, setUpdatingRoleId] = useState<string | null>(null);
  const [roleMessage, setRoleMessage] = useState<string | null>(null);
  const [pendingRoleChange, setPendingRoleChange] = useState<{ userId: string; newRole: User['role'] } | null>(null);
  const [selectedTeamLeadId, setSelectedTeamLeadId] = useState<string>('');

  useEffect(() => {
    const fetchTeam = async () => {
      if (!user) return;

      setLoading(true);
      setError(null);
      setRoleMessage(null);

      try {
        const fetchedUsers = await userService.getUsers();
        setUsers(fetchedUsers);
      } catch (err: any) {
        setError(err.response?.data?.error || 'Failed to load team members.');
      } finally {
        setLoading(false);
      }
    };

    fetchTeam();
  }, [user]);

  const teamLeads = users.filter((employee) => employee.role === 'teamLead');
  const developers = users.filter((employee) => employee.role === 'developer');

  const developerGroups = teamLeads.reduce<Record<string, User[]>>((acc, lead) => {
    acc[lead._id] = developers.filter((developer) => {
      return typeof developer.teamLeadId === 'string'
        ? developer.teamLeadId === lead._id
        : developer.teamLeadId?._id === lead._id;
    });
    return acc;
  }, {});

  const currentDeveloperLead = user?.role === 'developer'
    ? users.find((employee) => employee._id === (typeof user.teamLeadId === 'string' ? user.teamLeadId : user.teamLeadId?._id))
    : undefined;

  const handleRoleChange = async (targetUserId: string, newRole: User['role'], teamLeadId?: string) => {
    setUpdatingRoleId(targetUserId);
    setRoleMessage(null);

    try {
      const updated = await userService.changeUserRole(targetUserId, newRole, teamLeadId);
      setUsers((prev) => prev.map((employee) => (employee._id === updated._id ? updated : employee)));
      setRoleMessage(`Role updated for ${updated.name}.`);
      setPendingRoleChange(null);
      setSelectedTeamLeadId('');
    } catch (err: any) {
      setRoleMessage(err.response?.data?.error || 'Failed to update user role.');
    } finally {
      setUpdatingRoleId(null);
    }
  };

  const handleRoleSelect = (targetUserId: string, newRole: User['role']) => {
    if (newRole === 'developer') {
      // Show team lead picker for developer role
      setPendingRoleChange({ userId: targetUserId, newRole });
      setSelectedTeamLeadId('');
    } else {
      // Directly update for other roles
      handleRoleChange(targetUserId, newRole);
    }
  };

  const confirmDeveloperRoleChange = () => {
    if (pendingRoleChange && selectedTeamLeadId) {
      handleRoleChange(pendingRoleChange.userId, pendingRoleChange.newRole, selectedTeamLeadId);
    }
  };

  const cancelPendingRoleChange = () => {
    setPendingRoleChange(null);
    setSelectedTeamLeadId('');
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold text-white">Team</h1>
        <p className="text-sm text-slate-400">
          {user?.role === 'manager'
            ? 'Manage teams and understand your reporting structure.'
            : user?.role === 'teamLead'
            ? 'Review your developers and current assignments.'
            : 'See your reporting relationship and team information.'}
        </p>
      </header>

      {loading && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-400">
          Loading team members...
        </div>
      )}

      {error && (
        <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-6 text-red-300">
          {error}
        </div>
      )}

      {roleMessage && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4 text-sm text-slate-300">
          {roleMessage}
        </div>
      )}

      {pendingRoleChange && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-md rounded-3xl border border-slate-800 bg-slate-900 p-6 shadow-xl">
            <h3 className="mb-4 text-lg font-semibold text-white">Assign Team Lead</h3>
            <p className="mb-4 text-sm text-slate-400">
              Select a team lead to assign to this developer:
            </p>
            <select
              value={selectedTeamLeadId}
              onChange={(event) => setSelectedTeamLeadId(event.target.value)}
              className="mb-4 w-full rounded-lg bg-slate-800 border border-slate-700 px-4 py-2.5 text-white focus:border-indigo-500 focus:outline-none"
            >
              <option value="">-- Select a Team Lead --</option>
              {teamLeads.map((lead) => (
                <option key={lead._id} value={lead._id}>
                  {lead.name}
                </option>
              ))}
            </select>
            <div className="flex gap-3">
              <button
                onClick={confirmDeveloperRoleChange}
                disabled={!selectedTeamLeadId}
                className="flex-1 rounded-lg bg-indigo-600 px-4 py-2.5 font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
              >
                Confirm
              </button>
              <button
                onClick={cancelPendingRoleChange}
                className="flex-1 rounded-lg bg-slate-800 border border-slate-700 px-4 py-2.5 font-semibold text-white hover:bg-slate-700"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {!loading && !error && user?.role === 'manager' && (
        <div className="space-y-6">
          {teamLeads.length === 0 ? (
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-400">
              No team leads found.
            </div>
          ) : (
            teamLeads.map((lead) => (
              <div key={lead._id} className="rounded-3xl border border-slate-800 bg-slate-900 p-6 shadow-xl">
                <div className="mb-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500/15 text-indigo-300">
                      <UsersIcon size={24} />
                    </div>
                    <div>
                      <p className="text-lg font-semibold text-white">{lead.name}</p>
                      <p className="text-sm text-slate-400">Team Lead</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="rounded-full border border-slate-700 bg-slate-800 px-3 py-1 text-xs uppercase tracking-[0.24em] text-slate-400">
                      {developerGroups[lead._id]?.length ?? 0} Developers
                    </span>
                    <select
                      value={lead.role}
                      onChange={(event) => handleRoleSelect(lead._id, event.target.value as User['role'])}
                      disabled={updatingRoleId === lead._id || pendingRoleChange?.userId === lead._id}
                      className="rounded-2xl bg-slate-800 border border-slate-700 px-3 py-2 text-sm text-white"
                    >
                      {roleOptions.map((option) => (
                        <option key={option.value} value={option.value} className="bg-slate-950 text-white">
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {developerGroups[lead._id]?.length ? (
                  <div className="grid gap-4 sm:grid-cols-2">
                    {developerGroups[lead._id].map((developer) => (
                      <div key={developer._id} className="rounded-3xl border border-slate-800 bg-slate-950 p-4">
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-800 text-slate-200">
                              <UserIcon size={18} />
                            </div>
                            <div>
                              <p className="font-medium text-white">{developer.name}</p>
                              <p className="text-sm text-slate-400">{developer.email}</p>
                            </div>
                          </div>
                          <select
                            value={developer.role}
                            onChange={(event) => handleRoleSelect(developer._id, event.target.value as User['role'])}
                            disabled={updatingRoleId === developer._id || pendingRoleChange?.userId === developer._id}
                            className="rounded-2xl bg-slate-800 border border-slate-700 px-3 py-2 text-sm text-white"
                          >
                            {roleOptions.map((option) => (
                              <option key={option.value} value={option.value} className="bg-slate-950 text-white">
                                {option.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-slate-400">No developers assigned to this team lead yet.</p>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {!loading && !error && user?.role === 'teamLead' && (
        <div className="space-y-6">
          <div className="rounded-3xl border border-slate-800 bg-slate-900 p-6 shadow-xl">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500/15 text-indigo-300">
                <UserIcon size={24} />
              </div>
              <div>
                <p className="text-lg font-semibold text-white">{user.name}</p>
                <p className="text-sm text-slate-400">Team Lead</p>
              </div>
            </div>
            <p className="text-slate-400">Your developers are shown below.</p>
          </div>

          {developers.length === 0 ? (
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-400">
              No developers found under your team yet.
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {developers.map((developer) => (
                <div key={developer._id} className="rounded-3xl border border-slate-800 bg-slate-950 p-5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-800 text-slate-200">
                      <UserIcon size={18} />
                    </div>
                    <div>
                      <p className="font-semibold text-white">{developer.name}</p>
                      <p className="text-sm text-slate-400">{developer.email}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {!loading && !error && user?.role === 'developer' && (
        <div className="space-y-6">
          <div className="rounded-3xl border border-slate-800 bg-slate-900 p-6 shadow-xl">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500/15 text-indigo-300">
                <UserIcon size={24} />
              </div>
              <div>
                <p className="text-lg font-semibold text-white">{user.name}</p>
                <p className="text-sm text-slate-400">Developer</p>
              </div>
            </div>
            <div className="space-y-2 text-slate-400">
              <p>Email: {user.email}</p>
              {currentDeveloperLead ? <p>Team Lead: {currentDeveloperLead.name}</p> : <p>No team lead assigned.</p>}
            </div>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-400">
            <p>Your tasks are available on the Tasks page.</p>
            <Link to="/tasks" className="text-indigo-300 hover:text-indigo-200">
              Go to Tasks
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

export default Team;
