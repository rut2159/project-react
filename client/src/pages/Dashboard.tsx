import { useEffect, useMemo, useState } from 'react';
import { CheckCircle, Clock, AlertCircle, Users } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import TeamOverview from '../components/TeamOverview';
import EmployeeList from '../components/EmployeeList';
import AddEmployeeForm from '../components/AddEmployeeForm';
import AddTaskForm from '../components/AddTaskForm';
import * as taskService from '../services/taskService';
import * as userService from '../services/userService';
import type { Task, User } from '../types';

const Dashboard = () => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [employees, setEmployees] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [taskRefreshKey, setTaskRefreshKey] = useState(0);

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;

      setLoading(true);
      setError(null);
// ... בתוך ה-useEffect של fetchData
try {
  const [taskResults, userResults] = await Promise.all([
    taskService.getAllTasks(), // כאן הבעיה
    userService.getUsers(),
  ]);

  // תיקון: חילוץ המערך מתוך התוצאה (תלוי איך השרת מחזיר את זה)
  // אם השרת מחזיר { tasks: [...] } תשתמשי ב-taskResults.tasks
  // אם השרת עדיין מחזיר מערך, הקוד הקודם היה עובד
  const tasksArray = Array.isArray(taskResults) ? taskResults : (taskResults as any).tasks;
  
  setTasks(tasksArray || []);
  setEmployees(userResults);
} catch (err: any) {
// // ...
//       try {
//         const [taskResults, userResults] = await Promise.all([
//           taskService.getAllTasks(),
//           userService.getUsers(),
//         ]);

//         setTasks(taskResults);
//         setEmployees(userResults);
//       } catch (err: any) {
        setError(err.response?.data?.error || 'Failed to load dashboard data.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user, taskRefreshKey]);

  const stats = useMemo(() => {
    const completed = tasks.filter((task) => task.status === 'completed').length;
    const inProgress = tasks.filter((task) => task.status === 'in-progress').length;
    const pending = tasks.filter((task) => task.status === 'pending').length;

    const baseStats = [
      { label: 'Completed Tasks', value: `${completed}`, icon: CheckCircle, color: 'emerald' as const },
      { label: 'In Progress', value: `${inProgress}`, icon: Clock, color: 'amber' as const },
      { label: 'Pending Review', value: `${pending}`, icon: AlertCircle, color: 'orange' as const },
    ];

    if (user?.role !== 'developer') {
      const teamCount = employees.length;
      return [
        { label: 'Total Team Members', value: `${teamCount}`, icon: Users, color: 'indigo' as const },
        ...baseStats,
      ];
    }

    return baseStats;
  }, [tasks, employees, user?.role]);

  if (!user) {
    return null;
  }

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-400">Loading dashboard...</div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-6 text-red-300">{error}</div>
    );
  }

  const titleByRole = {
    manager: 'Manager Dashboard',
    teamLead: 'Team Lead Dashboard',
    developer: 'My Tasks',
  } as const;

  const descriptionByRole = {
    manager: 'Full system overview - manage teams, employees, and all tasks.',
    teamLead: 'Manage your team members and assign work.',
    developer: 'A focused view of your assigned work and next actions.',
  } as const;

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold text-white">{titleByRole[user.role]}</h1>
        <p className="text-sm text-slate-400">{descriptionByRole[user.role]}</p>
      </header>

      <section>
        <TeamOverview stats={stats} />
      </section>

      {user.role === 'manager' && (
        <section className="grid gap-6 lg:grid-cols-[1.8fr_1fr]">
          <EmployeeList employees={employees} />
          <AddEmployeeForm />
        </section>
      )}

      {user.role === 'teamLead' && (
        <section>
          <EmployeeList employees={employees} />
        </section>
      )}

      {user.role !== 'developer' && (
        <section>
          <AddTaskForm onTaskCreated={() => setTaskRefreshKey((prev) => prev + 1)} />
        </section>
      )}
    </div>
  );
};

export default Dashboard;