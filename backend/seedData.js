const { sequelize, User, Student, Attendance, Marks } = require('./models/index');

const branches = ['Computer Science', 'Mechanical', 'Electrical', 'Civil', 'Electronics'];
const sections = ['A', 'B', 'C'];
const subjects = ['Mathematics', 'Physics', 'Chemistry', 'English', 'Programming', 'Data Structures'];
const examTypes = ['Assignment', 'Mid Term', 'Final', 'Quiz', 'Practical'];

const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const randomItem = (arr) => arr[Math.floor(Math.random() * arr.length)];

// Controlled profiles to guarantee all status types
const profiles = [
  // 25 Good Standing - high CGPA, high attendance
  ...Array(25).fill({ cgpaRange: [7, 10], attendanceRange: [76, 100] }),
  // 20 Academic Risk - low CGPA, high attendance
  ...Array(20).fill({ cgpaRange: [5, 6.4], attendanceRange: [76, 100] }),
  // 20 Attendance Risk - high CGPA, low attendance
  ...Array(20).fill({ cgpaRange: [7, 10], attendanceRange: [61, 74] }),
  // 20 High Risk - low CGPA, low attendance
  ...Array(20).fill({ cgpaRange: [5, 6.4], attendanceRange: [61, 74] }),
  // 15 Critical - very low CGPA or very low attendance
  ...Array(15).fill({ cgpaRange: [3, 4.9], attendanceRange: [40, 59] }),
];

const getStatus = (cgpa, attendance) => {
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

  return { status, remark };
};

const seedDatabase = async () => {
  try {
    console.log('🌱 Starting database seeding...');

    for (let i = 0; i < profiles.length; i++) {
      const profile = profiles[i];
      const branch = randomItem(branches);
      const semester = randomInt(1, 8);
      const section = randomItem(sections);
      const studentNum = i + 3;

      const user = await User.create({
        name: `Student ${studentNum}`,
        username: `student${studentNum}`,
        password: 'student123',
        role: 'student',
        theme_preference: 'light'
      });

      const student = await Student.create({
        userId: user.id,
        rollNumber: `CS2024${String(studentNum).padStart(3, '0')}`,
        branch,
        semester,
        section,
        cgpa: 0,
        totalClasses: 0,
        attendedClasses: 0,
        attendancePercentage: 0,
        status: 'Good Standing',
        remark: ''
      });

      // Generate marks based on profile
      const targetCgpa = profile.cgpaRange[0] + 
        Math.random() * (profile.cgpaRange[1] - profile.cgpaRange[0]);
      
      let totalPercentage = 0;
      let marksCount = 0;

      for (const subject of subjects) {
        const numExams = randomInt(3, 5);
        for (let j = 0; j < numExams; j++) {
          const targetPercentage = targetCgpa * 10;
          const variance = randomInt(-5, 5);
          const percentage = Math.min(100, Math.max(35, targetPercentage + variance));
          const marksObtained = Math.round(percentage);
          const totalMarks = 100;

          let grade;
          if (percentage >= 90) grade = 'A+';
          else if (percentage >= 80) grade = 'A';
          else if (percentage >= 70) grade = 'B';
          else if (percentage >= 60) grade = 'C';
          else if (percentage >= 50) grade = 'D';
          else grade = 'F';

          await Marks.create({
            studentId: student.id,
            subject,
            examType: randomItem(examTypes),
            marksObtained,
            totalMarks,
            percentage,
            grade,
            semester,
            markedBy: 1
          });

          totalPercentage += percentage;
          marksCount++;
        }
      }

      const cgpa = parseFloat(((totalPercentage / marksCount) / 10).toFixed(2));

      // Generate attendance based on profile
      const targetAttendance = profile.attendanceRange[0] + 
        Math.random() * (profile.attendanceRange[1] - profile.attendanceRange[0]);

      let totalClasses = 0;
      let attendedClasses = 0;

      for (const subject of subjects) {
        for (let k = 0; k < 30; k++) {
          const date = new Date();
          date.setDate(date.getDate() - k);
          const status = Math.random() * 100 < targetAttendance ? 'Present' : 'Absent';

          await Attendance.create({
            studentId: student.id,
            subject,
            date: date.toISOString().split('T')[0],
            status,
            markedBy: 1
          });

          totalClasses++;
          if (status === 'Present') attendedClasses++;
        }
      }

      const attendancePercentage = parseFloat(
        ((attendedClasses / totalClasses) * 100).toFixed(1)
      );

      const { status, remark } = getStatus(cgpa, attendancePercentage);

      await Student.update({
        cgpa,
        totalClasses,
        attendedClasses,
        attendancePercentage,
        status,
        remark
      }, { where: { id: student.id } });

      console.log(`✅ ${i + 1}/100 - ${user.name} | CGPA: ${cgpa} | Attendance: ${attendancePercentage}% | Status: ${status}`);
    }

    console.log('🎉 Done! 100 students added with all status types.');
    process.exit(0);

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

seedDatabase();