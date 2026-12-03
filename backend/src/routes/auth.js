const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../prisma');
const router = express.Router();

// Public registration always creates a STUDENT. Admin/faculty are created by an admin or the seed.
router.post('/register', async (req, res) => {
  try {
    const { email, password, name, rollNumber, department } = req.body;
    if (!email || !password || password.length < 6) {
      return res.status(400).json({ error: 'Email and a password of 6+ characters are required' });
    }
    const hashed = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: {
        email, password: hashed, name: name || email.split('@')[0], role: 'STUDENT',
        student: {
          create: {
            rollNumber: rollNumber || `STU${Date.now()}`,
            department: department || 'CS',
            semester: 1
          }
        }
      }
    });
    res.json({ message: 'Registered', userId: user.id });
  } catch (err) {
    res.status(400).json({ error: err.code === 'P2002' ? 'Email or roll number already exists' : err.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    const token = jwt.sign({ id: user.id, role: user.role, name: user.name }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { id: user.id, name: user.name, role: user.role, email: user.email } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
