'use client';
import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import api, { requireRole } from '../../lib/api';
import Nav from '../components/Nav';

const CampusMap = dynamic(() => import('../components/Map'), { ssr: false });

export default function AdminDashboard() {
  const [stats, setStats] = useState<any>(null);
  const [live, setLive] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);

  const load = () => {
    api.get('/students/stats').then(r => setStats(r.data)).catch(() => {});
    api.get('/gps/live').then(r => setLive(r.data.students)).catch(() => {});
  };

  useEffect(() => {
    if (!requireRole('ADMIN')) return;
    load();
    api.get('/students').then(r => setStudents(r.data)).catch(() => {});
    const t = setInterval(load, 15000);
    return () => clearInterval(t);
  }, []);

  const card = (label: string, value: any, color: string) => (
    <div className="bg-white p-6 rounded-xl shadow">
      <p className="text-gray-500">{label}</p>
      <p className={`text-4xl font-bold ${color}`}>{value}</p>
    </div>
  );

  return (
    <div className="min-h-screen p-6">
      <Nav title="📊 Admin Dashboard" />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {card('Total Students', stats?.total ?? 0, 'text-blue-600')}
        {card('On Campus Now', stats?.activeOnCampus ?? 0, 'text-green-600')}
        {card('Faculty', stats?.faculty ?? 0, 'text-orange-600')}
        {card('Average CGPA', (stats?.avgCgpa ?? 0).toFixed(2), 'text-purple-600')}
      </div>

      <div className="bg-white p-6 rounded-xl shadow mb-6">
        <h2 className="text-xl font-bold mb-4">📍 Live Campus Map</h2>
        <CampusMap students={live} />
        <p className="text-xs text-gray-400 mt-2">Shows students who opted in to location sharing, seen in the last 10 minutes. Refreshes every 15s.</p>
      </div>

      <div className="bg-white p-6 rounded-xl shadow mb-6">
        <h2 className="text-xl font-bold mb-4">👨‍🎓 Students Currently on Campus</h2>
        <Table head={['Name', 'Roll No', 'Department', 'Last Seen']}
          rows={live.filter(s => s.isOnCampus).map(s => [s.name, s.rollNumber, s.department, new Date(s.lastSeen).toLocaleString()])} />
      </div>

      <div className="bg-white p-6 rounded-xl shadow">
        <h2 className="text-xl font-bold mb-4">📋 All Students</h2>
        <Table head={['Name', 'Roll No', 'Department', 'Semester', 'CGPA', 'Courses']}
          rows={students.map(s => [s.user.name, s.rollNumber, s.department, s.semester, s.cgpa.toFixed(2), s.enrollments.length])} />
      </div>
    </div>
  );
}

function Table({ head, rows }: { head: string[]; rows: any[][] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead className="bg-gray-100">
          <tr>{head.map(h => <th key={h} className="p-3 text-left">{h}</th>)}</tr>
        </thead>
        <tbody>
          {rows.length === 0 && <tr><td className="p-3 text-gray-400" colSpan={head.length}>Nothing to show yet</td></tr>}
          {rows.map((r, i) => (
            <tr key={i} className="border-t">{r.map((c, j) => <td key={j} className="p-3">{c}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
