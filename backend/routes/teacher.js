const express = require('express');
const router = express.Router();
const { User, Student, Attendance, Marks } = require('../models/index');
const { protect, authorizeRole } = require('../middleware/authMiddleware');

// Helper to recalculate student status
const updateStudentStatus = async (studentId) => {
  const student = await Student.findByPk(studentId);
  const cgpa = parseFloat(student.cgpa) || 0;
  const attendance = parseFloat(student.attendancePercentage) || 0;

  let status = 'Good Standing';
  let remark = '';

  if (cgpa < 5 || attendance < 60) {
    status = 'Critical';
    remark = 'Academic failure imminent. Immediate escalation to HOD recommended.';
  } else if (cgpa < 6.5 && attendance < 75) {
    status = 'High Risk';
    remark = 'Critical case. Poor academics AND attendance. Intervention is urgent.';
  } else if (cgpa < 6.5) {
    status = 'Academic Risk';
    remark = 'Consistently underperforming in assessments. Immediate academic intervention required.';
  } else if (attendance < 75) {
    status = 'Attendance Risk';
    remark = 'Chronic absenteeism detected. At this rate, semester eligibility is at risk.';
  }

  await Student.update({ status, remark }, { where: { id: studentId } });
  return { status, remark };
};

// Get all students
router.get('/students', protect, authorizeRole('teacher'), async (req, res) => {
  try {
    const students = await Student.findAll({
      include: [{ model: User, attributes: { exclude: ['password'] } }]
    });
    res.json(students);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Mark attendance
router.post('/attendance', protect, authorizeRole('teacher'), async (req, res) => {
  try {
    const { studentId, subject, date, status } = req.body;
    const attendance = await Attendance.create({
      studentId, subject, date, status, markedBy: req.user.id
    });

    const allAttendance = await Attendance.findAll({ where: { studentId } });
    const totalClasses = allAttendance.length;
    const attendedClasses = allAttendance.filter(
      a => a.status === 'Present').length;
    const attendancePercentage = (
      (attendedClasses / totalClasses) * 100).toFixed(1);

    await Student.update(
      { totalClasses, attendedClasses, attendancePercentage },
      { where: { id: studentId } }
    );

    await updateStudentStatus(studentId);

    res.status(201).json(attendance);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Add marks
router.post('/marks', protect, authorizeRole('teacher'), async (req, res) => {
  try {
    const { studentId, subject, examType,
            marksObtained, totalMarks, semester } = req.body;

    const marks = await Marks.create({
      studentId, subject, examType,
      marksObtained, totalMarks, semester,
      markedBy: req.user.id
    });

    const allMarks = await Marks.findAll({ where: { studentId } });
    const totalPercentage = allMarks.reduce((sum, m) => sum + m.percentage, 0);
    const cgpa = ((totalPercentage / allMarks.length) / 10).toFixed(2);

    await Student.update({ cgpa }, { where: { id: studentId } });
    await updateStudentStatus(studentId);

    res.status(201).json(marks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get teacher dashboard
router.get('/dashboard', protect, authorizeRole('teacher'), async (req, res) => {
  try {
    const { Op } = require('sequelize');
    const totalStudents = await Student.count();
    
    const atRiskStudents = await Student.findAll({
      where: { status: { [Op.in]: ['Academic Risk', 'Attendance Risk', 'High Risk'] } },
      include: [{ model: User, attributes: { exclude: ['password'] } }]
    });
    
    const criticalStudents = await Student.findAll({
      where: { status: 'Critical' },
      include: [{ model: User, attributes: { exclude: ['password'] } }]
    });
    
    const allStudents = await Student.findAll({
      include: [{ model: User, attributes: { exclude: ['password'] } }]
    });

    res.json({
      totalStudents,
      atRiskCount: atRiskStudents.length,
      criticalCount: criticalStudents.length,
      atRiskStudents,
      criticalStudents,
      allStudents
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Recalculate all students status
router.post('/recalculate-status', protect,
  authorizeRole('teacher'), async (req, res) => {
  try {
    const students = await Student.findAll();
    for (const student of students) {
      await updateStudentStatus(student.id);
    }
    res.json({ message: '✅ All student statuses recalculated!' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;