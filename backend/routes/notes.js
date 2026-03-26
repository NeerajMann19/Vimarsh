const express = require('express');
const router = express.Router();
const { protect, authorizeRole } = require('../middleware/authMiddleware');
const { sequelize } = require('../models/index');
const { DataTypes } = require('sequelize');

const Note = sequelize.define('Note', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  title: { type: DataTypes.STRING, allowNull: false },
  content: { type: DataTypes.TEXT, allowNull: false },
  postedBy: { type: DataTypes.INTEGER, allowNull: false },
  teacherName: { type: DataTypes.STRING, allowNull: false },
  subject: { type: DataTypes.STRING, allowNull: false },
  important: { type: DataTypes.BOOLEAN, defaultValue: false }
});

// Get all notes
router.get('/', protect, async (req, res) => {
  try {
    const notes = await Note.findAll({ order: [['createdAt', 'DESC']] });
    res.json(notes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Post a note (teacher only)
router.post('/', protect, authorizeRole('teacher'), async (req, res) => {
  try {
    const { title, content, subject, important } = req.body;
    const note = await Note.create({
      title,
      content,
      subject,
      important,
      postedBy: req.user.id,
      teacherName: req.user.name
    });
    res.status(201).json(note);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete a note (teacher only)
router.delete('/:id', protect, authorizeRole('teacher'), async (req, res) => {
  try {
    await Note.destroy({ where: { id: req.params.id } });
    res.json({ message: 'Note deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = { router, Note };