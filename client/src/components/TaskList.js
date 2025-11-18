import React from 'react';
import TaskItem from './TaskItem';

const TaskList = ({ tasks, onUpdateTask, onDeleteTask, currentUserId }) => {
  if (tasks.length === 0) {
    return (
      <div className="no-tasks">
        <h3>No tasks found</h3>
        <p>Create your first task to get started!</p>
      </div>
    );
  }

  return (
    <div className="task-list">
      {tasks.map(task => (
        <TaskItem
          key={task._id}
          task={task}
          onUpdate={onUpdateTask}
          onDelete={onDeleteTask}
          canEdit={task.userId._id === currentUserId}
        />
      ))}
    </div>
  );
};

export default TaskList;