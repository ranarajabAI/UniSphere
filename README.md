# University ERP

Next.js + Express + Prisma + PostgreSQL, run with Docker.

## Run
```bash
docker-compose up --build
```
- App: http://localhost:3000
- API health: http://localhost:4000/api/health

The database tables and demo data are created automatically on first start.

## Demo logins (password: `password123`)
| Role | Email |
|---|---|
| Admin | admin@uni.edu |
| Faculty | faculty@uni.edu |
| Student | student1@uni.edu |

## Configure
Edit `.env` (copied from `.env.example`): set `CAMPUS_LAT`, `CAMPUS_LNG`, `CAMPUS_RADIUS` to your university,
and change `JWT_SECRET` and `DB_PASSWORD` before any real use. After changing campus coordinates, run `docker-compose up --build`.

## Features
- Role-based login (Admin / Faculty / Student)
- Admin: stats, live campus map, student list
- Faculty: per-course attendance marking, assignments
- Student: courses, assignments, class attendance %, opt-in campus check-in
- Public registration only creates students

## Notes
- Location sharing is opt-in per student. Get consent and follow your local data-protection rules.
- Browser GPS can be spoofed; do not use it alone for official attendance.
