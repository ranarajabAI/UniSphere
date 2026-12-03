const express = require('express');
const prisma = require('../prisma');
const auth = require('../middleware/auth');
const router = express.Router();

const safeUser = { select: { name: true, email: true, role: true } };

router.get('/', auth(['ADMIN']), async (req, res) => {
  const students = await prisma.student.findMany({
    include: { user: safeUser, enrollments: { include: { course: true } } }
  });
  res.json(students);
});

router.get('/me', auth(['STUDENT']), async (req, res) => {
  const student = await prisma.student.findUnique({
    where: { userId: req.user.id },
    include: { user: safeUser, enrollments: { include: { course: true } } }
  });
  res.json(student);
});

router.get('/stats', auth(['ADMIN']), async (req, res) => {
  const [total, active, avg, faculty, courses] = await Promise.all([
    prisma.student.count(),
    prisma.student.count({ where: { lastSeen: { gte: new Date(Date.now() - 10 * 60 * 1000) } } }),
    prisma.student.aggregate({ _avg: { cgpa: true } }),
    prisma.faculty.count(),
    prisma.course.count()
  ]);
  res.json({ total, activeOnCampus: active, avgCgpa: avg._avg.cgpa || 0, faculty, courses });
});

module.exports = router;
