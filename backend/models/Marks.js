const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Marks = sequelize.define('Marks', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    studentId: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    subject: {
      type: DataTypes.STRING,
      allowNull: false
    },
    examType: {
      type: DataTypes.ENUM('Assignment', 'Mid Term', 'Final', 'Quiz', 'Practical'),
      allowNull: false
    },
    marksObtained: {
      type: DataTypes.FLOAT,
      allowNull: false
    },
    totalMarks: {
      type: DataTypes.FLOAT,
      allowNull: false
    },
    percentage: {
      type: DataTypes.FLOAT
    },
    grade: {
      type: DataTypes.STRING
    },
    semester: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    markedBy: {
      type: DataTypes.INTEGER,
      allowNull: true
    }
  });

  Marks.beforeCreate((marks) => {
    marks.percentage = (marks.marksObtained / marks.totalMarks) * 100;
    if (marks.percentage >= 90) marks.grade = 'A+';
    else if (marks.percentage >= 80) marks.grade = 'A';
    else if (marks.percentage >= 70) marks.grade = 'B';
    else if (marks.percentage >= 60) marks.grade = 'C';
    else if (marks.percentage >= 50) marks.grade = 'D';
    else marks.grade = 'F';
  });

  return Marks;
};