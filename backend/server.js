const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { sequelize } = require('./models/index');
const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/auth', require('./routes/auth'));
app.use('/api/student', require('./routes/student'));
app.use('/api/teacher', require('./routes/teacher'));
app.use('/api/ai', require('./routes/ai'));
app.use('/api/notes', require('./routes/notes').router);
app.use('/api/timetable', require('./routes/timetable').router);

app.get('/', (req, res) => {
  res.send('VIMARSH API is running!');
});

sequelize.sync({ alter: false })
  .then(() => {
    console.log('✅ MySQL Database Connected & Synced!');
    app.listen(process.env.PORT, () => {
      console.log(`✅ Server running on port ${process.env.PORT}`);
    });
  })
  .catch((err) => {
    console.log('❌ Database error:', err);
  });