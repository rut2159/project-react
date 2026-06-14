import TaskList from '../components/TaskList';
import { useAuth } from '../hooks/useAuth';

const Tasks = () => {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold text-white">{user?.role === 'developer' ? 'My Tasks' : 'Tasks'}</h1>
        <p className="text-sm text-slate-400">Review and update your assigned work.</p>
      </header>

      <section>
        <TaskList isMyTasks={user?.role === 'developer'} />
      </section>
    </div>
  );
};

export default Tasks;
