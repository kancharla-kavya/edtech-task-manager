import React, { useState, useEffect } from 'react';
import { taskService } from '../services/taskService';
import TaskForm from './TaskForm';
import TaskList from './TaskList';

const Dashboard = ({ user, onLogout }) => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    loadTasks();
  }, []);

  const loadTasks = async () => {
    try {
      setLoading(true);
      const result = await taskService.getTasks();
      if (result.success) {
        setTasks(result.tasks);
      } else {
        setError(result.message || 'Failed to load tasks');
      }
    } catch (error) {
      setError('Failed to load tasks. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTask = async (taskData) => {
    try {
      const result = await taskService.createTask(taskData);
      if (result.success) {
        setTasks([result.task, ...tasks]);
        setShowTaskForm(false);
        setError('');
      } else {
        setError(result.message || 'Failed to create task');
      }
    } catch (error) {
      setError('Failed to create task. Please try again.');
    }
  };

  const handleUpdateTask = async (id, updates) => {
    try {
      const result = await taskService.updateTask(id, updates);
      if (result.success) {
        setTasks(tasks.map(task => 
          task._id === id ? result.task : task
        ));
        setError('');
      } else {
        setError(result.message || 'Failed to update task');
      }
    } catch (error) {
      setError('Failed to update task. Please try again.');
    }
  };

  const handleDeleteTask = async (id) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        const result = await taskService.deleteTask(id);
        if (result.success) {
          setTasks(tasks.filter(task => task._id !== id));
          setError('');
        } else {
          setError(result.message || 'Failed to delete task');
        }
      } catch (error) {
        setError('Failed to delete task. Please try again.');
      }
    }
  };

  const filteredTasks = tasks.filter(task => {
    if (filter === 'all') return true;
    return task.progress === filter;
  });

  const getTaskStats = () => {
    const total = tasks.length;
    const completed = tasks.filter(task => task.progress === 'completed').length;
    const inProgress = tasks.filter(task => task.progress === 'in-progress').length;
    const notStarted = tasks.filter(task => task.progress === 'not-started').length;
    
    return { total, completed, inProgress, notStarted };
  };

  const stats = getTaskStats();

  if (loading) {
    return (
      <div className="dashboard">
        <div className="dashboard-header">
          <div>
            <h1>Learning Task Manager</h1>
            <p>Loading...</p>
          </div>
        </div>
        <div style={{padding: '2rem', textAlign: 'center'}}>
          Loading your tasks...
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div>
          <h1>Learning Task Manager</h1>
          <p>
            Welcome, {user.email} ({user.role})
            {user.teacherId && ` - Teacher ID: ${user.teacherId}`}
          </p>
          <div style={{marginTop: '0.5rem', fontSize: '0.9rem', opacity: 0.8}}>
            Total: {stats.total} | Completed: {stats.completed} | In Progress: {stats.inProgress} | Not Started: {stats.notStarted}
          </div>
        </div>
        <button onClick={onLogout}>Logout</button>
      </header>

      {error && (
        <div style={{padding: '1rem 2rem'}}>
          <div className="error">{error}</div>
        </div>
      )}

      <div className="dashboard-controls">
        <button 
          onClick={() => setShowTaskForm(true)}
          className="btn-primary"
        >
          + Add New Task
        </button>

        <div style={{display: 'flex', alignItems: 'center', gap: '0.5rem'}}>
          <label htmlFor="filter">Filter by progress:</label>
          <select 
            id="filter"
            value={filter} 
            onChange={(e) => setFilter(e.target.value)}
            className="filter-select"
          >
            <option value="all">All Tasks</option>
            <option value="not-started">Not Started</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
        </div>
      </div>

      {showTaskForm && (
        <TaskForm
          onSubmit={handleCreateTask}
          onCancel={() => setShowTaskForm(false)}
        />
      )}

      <TaskList
        tasks={filteredTasks}
        onUpdateTask={handleUpdateTask}
        onDeleteTask={handleDeleteTask}
        currentUserId={user.id}
      />
    </div>
  );
};

export default Dashboard;