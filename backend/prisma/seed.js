// Idempotent seed: creates demo admin, faculty, students and courses.
const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  if (await prisma.user.findUnique({ where: { email: 'admin@uni.edu' } })) {
    console.log('Seed: already seeded');
    return;
  }
  const hash = await bcrypt.hash('password123', 10);

  await prisma.user.create({ data: { email: 'admin@uni.edu', password: hash, name: 'Admin', role: 'ADMIN' } });

  const fUser = await prisma.user.create({
    data: { email: 'faculty@uni.edu', password: hash, name: 'Dr. Sara Khan', role: 'FACULTY' }
  });
  const faculty = await prisma.faculty.create({
    data: { userId: fUser.id, department: 'CS', designation: 'Associate Professor' }
  });

  const courses = [];
  for (const [code, name, credits] of [
    ['CS101', 'Programming Fundamentals', 3],
    ['CS201', 'Data Structures', 3],
    ['CS301', 'Database Systems', 3]
  ]) {
    courses.push(await prisma.course.create({ data: { code, name, credits, facultyId: faculty.id } }));
  }

  const names = ['Ali Raza', 'Ayesha Malik', 'Hamza Tariq'];
  for (let i = 0; i < names.length; i++) {
    const u = await prisma.user.create({
      data: { email: `student${i + 1}@uni.edu`, password: hash, name: names[i], role: 'STUDENT' }
    });
    const s = await prisma.student.create({
      data: { userId: u.id, rollNumber: `CS-2024-00${i + 1}`, department: 'CS', semester: 3, cgpa: 3.0 + i * 0.3 }
    });
    for (const c of courses) await prisma.enrollment.create({ data: { studentId: s.id, courseId: c.id } });
  }

  for (const c of courses) {
    await prisma.assignment.create({
      data: { courseId: c.id, title: `${c.code} Assignment 1`, description: 'First assignment', dueDate: new Date(Date.now() + 7 * 864e5) }
    });
  }
  console.log('Seed: done. Logins -> admin@uni.edu / faculty@uni.edu / student1@uni.edu (password: password123)');
}

main().catch(e => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
