const express = require('express');
const prisma = require('../prisma');
const auth = require('../middleware/auth');
const router = express.Router();

router.get('/', auth(), async (req, res) => {
  const courses = await prisma.course.findMany({
    include: { faculty: { include: { user: { select: { name: true } } } } }
  });
  res.json(courses);
});

router.post('/', auth(['ADMIN']), async (req, res) => {
  try {
    const { code, name, credits, facultyId } = req.body;
    res.json(await prisma.course.create({ data: { code, name, credits: Number(credits), facultyId } }));
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.post('/:id/enroll', auth(['STUDENT']), async (req, res) => {
  try {
    const student = await prisma.student.findUnique({ where: { userId: req.user.id } });
    res.json(await prisma.enrollment.create({ data: { studentId: student.id, courseId: req.params.id } }));
  } catch (err) {
    res.status(400).json({ error: 'Already enrolled or invalid course' });
  }
});

router.get('/:id/assignments', auth(), async (req, res) => {
  res.json(await prisma.assignment.findMany({ where: { courseId: req.params.id }, orderBy: { dueDate: 'asc' } }));
});

router.post('/:id/assignments', auth(['FACULTY']), async (req, res) => {
  try {
    const faculty = await prisma.faculty.findUnique({ where: { userId: req.user.id } });
    const course = await prisma.course.findUnique({ where: { id: req.params.id } });
    if (!course || course.facultyId !== faculty.id) return res.status(403).json({ error: 'Not your course' });
    const { title, description, dueDate } = req.body;
    res.json(await prisma.assignment.create({
      data: { courseId: req.params.id, title, description: description || '', dueDate: new Date(dueDate) }
    }));
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
