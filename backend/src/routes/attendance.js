const express = require('express');
const prisma = require('../prisma');
const auth = require('../middleware/auth');
const router = express.Router();

router.get('/me', auth(['STUDENT']), async (req, res) => {
  const student = await prisma.student.findUnique({ where: { userId: req.user.id } });
  const attendance = await prisma.attendance.findMany({ where: { studentId: student.id }, orderBy: { date: 'desc' } });
  // Percentage is based on class attendance marked by faculty (campus check-ins are excluded).
  const classes = attendance.filter(a => a.courseId !== 'CAMPUS');
  const present = classes.filter(a => a.status === 'PRESENT' || a.status === 'LATE').length;
  res.json({
    attendance,
    percentage: classes.length ? Number(((present / classes.length) * 100).toFixed(1)) : 0
  });
});

// Faculty marks attendance for one of their own courses.
router.post('/mark', auth(['FACULTY']), async (req, res) => {
  try {
    const { courseId, records } = req.body; // records: [{ studentId, status }]
    const faculty = await prisma.faculty.findUnique({ where: { userId: req.user.id } });
    const course = await prisma.course.findUnique({ where: { id: courseId } });
    if (!course || course.facultyId !== faculty.id) return res.status(403).json({ error: 'Not your course' });

    const valid = ['PRESENT', 'ABSENT', 'LATE'];
    const rows = (records || []).filter(r => valid.includes(r.status));
    const today = new Date(); today.setHours(0, 0, 0, 0);

    for (const r of rows) {
      const existing = await prisma.attendance.findFirst({
        where: { studentId: r.studentId, courseId, date: { gte: today } }
      });
      if (existing) await prisma.attendance.update({ where: { id: existing.id }, data: { status: r.status } });
      else await prisma.attendance.create({ data: { studentId: r.studentId, courseId, status: r.status } });
    }
    res.json({ saved: rows.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
