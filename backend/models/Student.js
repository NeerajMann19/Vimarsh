const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Student = sequelize.define('Student', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    rollNumber: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true
    },
    branch: {
      type: DataTypes.STRING,
      allowNull: false
    },
    semester: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    section: {
      type: DataTypes.STRING,
      allowNull: false
    },
    cgpa: {
      type: DataTypes.FLOAT,
      defaultValue: 0
    },
    totalClasses: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    attendedClasses: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    attendancePercentage: {
      type: DataTypes.FLOAT,
      defaultValue: 0
    },
    status: {
      type: DataTypes.ENUM(
        'Good Standing',
        'Academic Risk', 
        'Attendance Risk',
        'High Risk',
        'Critical'
      ),
      defaultValue: 'Good Standing'
    },
    remark: {
      type: DataTypes.STRING,
      defaultValue: ''
    }
  });

  return Student;
};