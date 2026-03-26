const express = require('express');
const router = express.Router();
const { protect, authorizeRole } = require('../middleware/authMiddleware');
const { sequelize } = require('../models/index');
const { DataTypes } = require('sequelize');

const Timetable = sequelize.define('Timetable', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  day: { 
    type: DataTypes.ENUM('Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'),
    allowNull: false 
  },
  subject: { type: DataTypes.STRING, allowNull: false },
  teacherName: { type: DataTypes.STRING, allowNull: false },
  startTime: { type: DataTypes.STRING, allowNull: false },
  endTime: { type: DataTypes.STRING, allowNull: false },
  room: { type: DataTypes.STRING, allowNull: false },
  branch: { type: DataTypes.STRING, allowNull: false },
  semester: { type: DataTypes.INTEGER, allowNull: false },
  section: { type: DataTypes.STRING, allowNull: false }
});

// Get timetable
router.get('/', protect, async (req, res) => {
  try {
    const { branch, semester, section } = req.query;
    const where = {};
    if (branch) where.branch = branch;
    if (semester) where.semester = semester;
    if (section) where.section = section;

    const timetable = await Timetable.findAll({ 
      where,
      order: [['day', 'ASC'], ['startTime', 'ASC']] 
    });
    res.json(timetable);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Add timetable entry (teacher only)
router.post('/', protect, authorizeRole('teacher'), async (req, res) => {
  try {
    const { day, subject, startTime, endTime, room, branch, semester, section } = req.body;
    const entry = await Timetable.create({
      day, subject, startTime, endTime, room,
      branch, semester, section,
      teacherName: req.user.name
    });
    res.status(201).json(entry);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete timetable entry (teacher only)
router.delete('/:id', protect, authorizeRole('teacher'), async (req, res) => {
  try {
    await Timetable.destroy({ where: { id: req.params.id } });
    res.json({ message: 'Entry deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = { router, Timetable };