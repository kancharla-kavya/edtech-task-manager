import React, { useState } from 'react';

const TaskItem = ({ task, onUpdate, onDelete, canEdit }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({
    title: task.title,
    description: task.description,
    progress: task.progress
  });

  const handleSave = () => {
    if (!editData.title.trim()) {
      alert('Please enter a task title');
      return;
    }
    onUpdate(task._id, editData);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditData({
      title: task.title,
      description: task.description,
      progress: task.progress
    });
    setIsEditing(false);
  };

  const handleProgressChange = (newProgress) => {
    onUpdate(task._id, { progress: newProgress });
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'No due date';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const isOverdue = () => {
    if (!task.dueDate) return false;
    return new Date(task.dueDate) < new Date() && task.progress !== 'completed';
  };

  return (
    <div className={`task-item task-${task.progress}`}>
      {isEditing ? (
        <div className="task-edit">
          <input
            type="text"
            value={editData.title}
            onChange={(e) => setEditData({...editData, title: e.target.value})}
            placeholder="Task title"
          />
          <textarea
            value={editData.description}
            onChange={(e) => setEditData({...editData, description: e.target.value})}
            placeholder="Task description"
          />
          <select
            value={editData.progress}
            onChange={(e) => setEditData({...editData, progress: e.target.value})}
          >
            <option value="not-started">Not Started</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
          <div className="task-actions">
            <button onClick={handleSave}>Save</button>
            <button onClick={handleCancel}>Cancel</button>
          </div>
        </div>
      ) : (
        <div className="task-view">
          <div className="task-header">
            <h3>{task.title}</h3>
            <div style={{display: 'flex', alignItems: 'center', gap: '1rem'}}>
              {canEdit && (
                <select 
                  value={task.progress} 
                  onChange={(e) => handleProgressChange(e.target.value)}
                  style={{padding: '0.25rem', borderRadius: '4px', border: '1px solid #ddd'}}
                >
                  <option value="not-started">Not Started</option>
                  <option value="in-progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>
              )}
              <span className={`progress-badge ${task.progress}`}>
                {task.progress}
              </span>
            </div>
          </div>
          
          {task.description && (
            <p className="task-description">{task.description}</p>
          )}
          
          <div className="task-meta">
            <span style={{color: isOverdue() ? '#e74c3c' : '#7f8c8d'}}>
              Due: {formatDate(task.dueDate)}
              {isOverdue() && ' ⚠️ Overdue'}
            </span>
            <span>Created by: {task.userId.email}</span>
            <span>Role: {task.userId.role}</span>
            <span>Created: {new Date(task.createdAt).toLocaleDateString()}</span>
          </div>

          {canEdit && (
            <div className="task-actions">
              <button onClick={() => setIsEditing(true)}>Edit</button>
              <button 
                onClick={() => onDelete(task._id)}
                className="btn-danger"
              >
                Delete
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default TaskItem;