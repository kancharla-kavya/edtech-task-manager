const express = require('express');
const Task = require('../models/Task');
const User = require('../models/User');
const auth = require('../middleware/auth');
const { taskValidation } = require('../middleware/validation');

const router = express.Router();

// Get all tasks (with role-based filtering)
router.get('/', auth, async (req, res) => {
  try {
    let query = {};

    if (req.user.role === 'student') {
      // Students can only see their own tasks
      query.userId = req.user._id;
    } else if (req.user.role === 'teacher') {
      // Teachers can see tasks created by them OR tasks of their students
      const studentIds = await User.find({ teacherId: req.user._id }).select('_id');
      const studentObjectIds = studentIds.map(student => student._id);
      
      query = {
        $or: [
          { userId: req.user._id }, // Tasks created by teacher
          { userId: { $in: studentObjectIds } } // Tasks of teacher's students
        ]
      };
    }

    const tasks = await Task.find(query)
      .populate('userId', 'email role')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      tasks
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching tasks'
    });
  }
});

// Create task
router.post('/', auth, taskValidation, async (req, res) => {
  try {
    const task = new Task({
      ...req.body,
      userId: req.user._id // Ensure task belongs to logged-in user
    });

    await task.save();
    await task.populate('userId', 'email role');

    res.status(201).json({
      success: true,
      task
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error creating task'
    });
  }
});

// Update task
router.put('/:id', auth, taskValidation, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    // Check if user owns the task
    if (task.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this task'
      });
    }

    const updatedTask = await Task.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('userId', 'email role');

    res.json({
      success: true,
      task: updatedTask
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating task'
    });
  }
});

// Delete task
router.delete('/:id', auth, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    // Check if user owns the task
    if (task.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this task'
      });
    }

    await Task.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Task deleted successfully'
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting task'
    });
  }
});

module.exports = router;