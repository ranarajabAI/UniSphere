const express = require('express');
const prisma = require('../prisma');
const auth = require('../middleware/auth');
const router = express.Router();

router.get('/courses', auth(['FACULTY']), async (req, res) => {
  const faculty = await prisma.faculty.findUnique({ where: { userId: req.user.id } });
  const courses = await prisma.course.findMany({
    where: { facultyId: faculty.id },
    include: {
      assignments: true,
      enrollments: { include: { student: { include: { user: { select: { name: true } } } } } }
    }
  });
  res.json(courses);
});

module.exports = router;
