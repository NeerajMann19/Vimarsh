const express = require('express');
const router = express.Router();
const { User, Student, Attendance, Marks } = require('../models/index');
const { protect, authorizeRole } = require('../middleware/authMiddleware');

router.get('/profile', protect, authorizeRole('student'), async (req, res) => {
  try {
    const student = await Student.findOne({
      where: { userId: req.user.id },
      include: [{ model: User, attributes: { exclude: ['password'] } }]
    });
    if (!student) {
      return res.status(404).json({ message: 'Student profile not found' });
    }
    res.json(student);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/attendance', protect, authorizeRole('student'), async (req, res) => {
  try {
    const student = await Student.findOne({ where: { userId: req.user.id } });
    const attendance = await Attendance.findAll({
      where: { studentId: student.id },
      order: [['date', 'DESC']]
    });
    res.json(attendance);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/marks', protect, authorizeRole('student'), async (req, res) => {
  try {
    const student = await Student.findOne({ where: { userId: req.user.id } });
    const marks = await Marks.findAll({
      where: { studentId: student.id },
      order: [['createdAt', 'DESC']]
    });
    res.json(marks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/dashboard', protect, authorizeRole('student'), async (req, res) => {
  try {
    const student = await Student.findOne({
      where: { userId: req.user.id },
      include: [{ model: User, attributes: { exclude: ['password'] } }]
    });
    const attendance = await Attendance.findAll({ where: { studentId: student.id } });
    const marks = await Marks.findAll({ where: { studentId: student.id } });

    const totalClasses = attendance.length;
    const attendedClasses = attendance.filter(a => a.status === 'Present').length;
    const attendancePercentage = totalClasses > 0
      ? ((attendedClasses / totalClasses) * 100).toFixed(1) : 0;

    const totalPercentage = marks.reduce((sum, m) => sum + m.percentage, 0);
    const cgpa = marks.length > 0
      ? ((totalPercentage / marks.length) / 10).toFixed(2) : 0;

    res.json({
      student,
      attendancePercentage,
      totalClasses,
      attendedClasses,
      cgpa,
      recentMarks: marks.slice(0, 5),
      recentAttendance: attendance.slice(0, 10)
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;  