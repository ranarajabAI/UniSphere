'use client';
import { useEffect, useRef, useState } from 'react';
import api, { requireRole } from '../../lib/api';
import Nav from '../components/Nav';

export default function StudentDashboard() {
  const [profile, setProfile] = useState<any>(null);
  const [attendance, setAttendance] = useState<any>(null);
  const [assignments, setAssignments] = useState<any[]>([]);
  const [tracking, setTracking] = useState(false);
  const [status, setStatus] = useState('');
  const watchId = useRef<number | null>(null);

  useEffect(() => {
    if (!requireRole('STUDENT')) return;
    api.get('/students/me').then(async r => {
      setProfile(r.data);
      const lists = await Promise.all(
        r.data.enrollments.map((e: any) =>
          api.get(`/courses/${e.courseId}/assignments`).then(a => a.data.map((x: any) => ({ ...x, course: e.course.code })))
        )
      );
      setAssignments(lists.flat());
    });
    api.get('/attendance/me').then(r => setAttendance(r.data));
    if (localStorage.getItem('trackingConsent') === 'yes') startTracking();
    return () => stopWatch();
  }, []);

  const stopWatch = () => {
    if (watchId.current !== null) navigator.geolocation.clearWatch(watchId.current);
    watchId.current = null;
  };

  // Location is only shared after the student explicitly opts in.
  const startTracking = () => {
    if (!navigator.geolocation) { setStatus('Geolocation not supported'); return; }
    localStorage.setItem('trackingConsent', 'yes');
    setTracking(true); setStatus('Getting location...');
    watchId.current = navigator.geolocation.watchPosition(
      async pos => {
        try {
          const r = await api.post('/gps/update', {
            lat: pos.coords.latitude, lng: pos.coords.longitude, accuracy: pos.coords.accuracy
          });
          setStatus(r.data.isOnCampus ? '✅ On campus' : `📍 Off campus (${r.data.distance} m away)`);
          api.get('/attendance/me').then(a => setAttendance(a.data));
        } catch { setStatus('Could not send location'); }
      },
      err => setStatus(`Location error: ${err.message}`),
      { enableHighAccuracy: true, maximumAge: 10000 }
    );
  };

  const stopTracking = () => {
    stopWatch(); setTracking(false); setStatus('');
    localStorage.setItem('trackingConsent', 'no');
  };

  if (!profile) return <div className="p-8">Loading...</div>;

  return (
    <div className="min-h-screen p-6">
      <Nav title={`🎓 Welcome, ${profile.user.name}`} />

      <div className="bg-white p-4 rounded-xl shadow mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-semibold">Campus check-in (optional)</p>
          <p className="text-sm text-gray-500">Share your location so campus attendance is recorded when you arrive. You can turn it off any time.</p>
        </div>
        <div className="flex items-center gap-3">
          {status && <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm">{status}</span>}
          {tracking
            ? <button onClick={stopTracking} className="bg-gray-200 px-4 py-2 rounded-lg font-semibold">Turn off</button>
            : <button onClick={startTracking} className="bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold">Share location</button>}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Stat label="Roll Number" value={profile.rollNumber} />
        <Stat label="Semester" value={profile.semester} />
        <Stat label="CGPA" value={profile.cgpa.toFixed(2)} color="text-green-600" />
        <Stat label="Class Attendance" value={`${attendance?.percentage ?? 0}%`} color="text-blue-600" />
      </div>

      <div className="bg-white p-6 rounded-xl shadow mb-6">
        <h2 className="text-xl font-bold mb-4">📚 My Courses</h2>
        {profile.enrollments.length === 0 && <p className="text-gray-400">You are not enrolled in any course yet.</p>}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {profile.enrollments.map((e: any) => (
            <div key={e.id} className="border p-4 rounded-lg">
              <h3 className="font-bold">{e.course.code}</h3>
              <p className="text-gray-600">{e.course.name}</p>
              <p className="text-sm text-gray-400">{e.course.credits} credits</p>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl shadow">
        <h2 className="text-xl font-bold mb-4">📝 Assignments</h2>
        {assignments.length === 0 && <p className="text-gray-400">No assignments.</p>}
        <ul className="divide-y">
          {assignments.map(a => (
            <li key={a.id} className="py-3 flex justify-between">
              <span><b>{a.course}</b> — {a.title}</span>
              <span className="text-sm text-gray-500">Due {new Date(a.dueDate).toLocaleDateString()}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function Stat({ label, value, color = '' }: { label: string; value: any; color?: string }) {
  return (
    <div className="bg-white p-6 rounded-xl shadow">
      <p className="text-gray-500">{label}</p>
      <p className={`text-2xl font-bold ${color}`}>{value}</p>
    </div>
  );
}
