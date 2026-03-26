const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const { User, Student } = require('../models/index');
const { protect } = require('../middleware/authMiddleware');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

router.post('/register', async (req, res) => {
  try {
    const { name, username, password, role,
            rollNumber, branch, semester, section } = req.body;

    const userExists = await User.findOne({ where: { username } });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const user = await User.create({ name, username, password, role });

    if (role === 'student') {
      await Student.create({
        userId: user.id,
        rollNumber,
        branch,
        semester,
        section
      });
    }

    res.status(201).json({
      id: user.id,
      name: user.name,
      username: user.username,
      role: user.role,
      theme_preference: user.theme_preference,
      token: generateToken(user.id)
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    const user = await User.findOne({ where: { username } });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    res.json({
      id: user.id,
      name: user.name,
      username: user.username,
      role: user.role,
      theme_preference: user.theme_preference,
      token: generateToken(user.id)
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put('/theme', protect, async (req, res) => {
  try {
    const { theme_preference } = req.body;
    await User.update({ theme_preference }, { where: { id: req.user.id } });
    res.json({ theme_preference });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;