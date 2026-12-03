const express = require('express');
const prisma = require('../prisma');
const auth = require('../middleware/auth');
const router = express.Router();

const CAMPUS = {
  lat: parseFloat(process.env.CAMPUS_LAT || '33.6844'),
  lng: parseFloat(process.env.CAMPUS_LNG || '73.0479'),
  radius: parseFloat(process.env.CAMPUS_RADIUS || '500')
};

function distance(lat1, lng1, lat2, lng2) {
  const R = 6371e3, rad = x => (x * Math.PI) / 180;
  const dLat = rad(lat2 - lat1), dLng = rad(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

router.get('/campus', auth(), (req, res) => res.json(CAMPUS));

router.post('/update', auth(['STUDENT']), async (req, res) => {
  try {
    const { lat, lng, accuracy } = req.body;
    if (typeof lat !== 'number' || typeof lng !== 'number') return res.status(400).json({ error: 'lat/lng required' });

    const student = await prisma.student.update({
      where: { userId: req.user.id },
      data: { currentLat: lat, currentLng: lng, lastSeen: new Date() }
    });
    await prisma.gPSLog.create({ data: { studentId: student.id, lat, lng, accuracy } });

    const dist = distance(lat, lng, CAMPUS.lat, CAMPUS.lng);
    const isOnCampus = dist <= CAMPUS.radius;

    if (isOnCampus) {
      const today = new Date(); today.setHours(0, 0, 0, 0);
      const existing = await prisma.attendance.findFirst({
        where: { studentId: student.id, courseId: 'CAMPUS', date: { gte: today } }
      });
      if (!existing) {
        await prisma.attendance.create({
          data: { studentId: student.id, courseId: 'CAMPUS', status: 'PRESENT', lat, lng }
        });
      }
    }
    res.json({ isOnCampus, distance: Math.round(dist) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/live', auth(['ADMIN']), async (req, res) => {
  try {
    const students = await prisma.student.findMany({
      where: { lastSeen: { gte: new Date(Date.now() - 10 * 60 * 1000) } },
      include: { user: { select: { name: true, email: true } } }
    });
    const result = students.map(s => ({
      id: s.id, name: s.user.name, rollNumber: s.rollNumber, department: s.department,
      lat: s.currentLat, lng: s.currentLng, lastSeen: s.lastSeen,
      isOnCampus: s.currentLat != null && distance(s.currentLat, s.currentLng, CAMPUS.lat, CAMPUS.lng) <= CAMPUS.radius
    }));
    res.json({ count: result.length, students: result });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/heatmap', auth(['ADMIN']), async (req, res) => {
  const logs = await prisma.gPSLog.findMany({
    where: { timestamp: { gte: new Date(Date.now() - 60 * 60 * 1000) } },
    take: 1000, orderBy: { timestamp: 'desc' }
  });
  res.json({ points: logs.map(l => ({ lat: l.lat, lng: l.lng, time: l.timestamp })) });
});

module.exports = router;
