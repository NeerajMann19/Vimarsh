const { Sequelize } = require('sequelize');
const path = require('path');
require('dotenv').config();

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    dialect: 'mysql',
    logging: false,
  }
);

const User = require('./User')(sequelize);
const Student = require('./Student')(sequelize);
const Attendance = require('./Attendance')(sequelize);
const Marks = require('./Marks')(sequelize);

// Associations
User.hasOne(Student, { foreignKey: 'userId' });
Student.belongsTo(User, { foreignKey: 'userId' });

Student.hasMany(Attendance, { foreignKey: 'studentId' });
Attendance.belongsTo(Student, { foreignKey: 'studentId' });

Student.hasMany(Marks, { foreignKey: 'studentId' });
Marks.belongsTo(Student, { foreignKey: 'studentId' });

module.exports = { sequelize, User, Student, Attendance, Marks };