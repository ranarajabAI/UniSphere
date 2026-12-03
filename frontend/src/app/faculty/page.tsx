'use client';
import { useEffect, useState } from 'react';
import api, { requireRole } from '../../lib/api';
import Nav from '../components/Nav';

export default function FacultyDashboard() {
  const [courses, setCourses] = useState<any[]>([]);
  const [selected, setSelected] = useState<any>(null);
  const [marks, setMarks] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState('');
  const [aTitle, setATitle] = useState('');
  const [aDue, setADue] = useState('');

  const load = () => api.get('/faculty/courses').then(r => {
    setCourses(r.data);
    if (selected) setSelected(r.data.find((c: any) => c.id === selected.id) || null);
  });

  useEffect(() => { if (requireRole('FACULTY')) load(); }, []);

  const pick = (c: any) => {
    setSelected(c); setMsg('');
    const m: Record<string, string> = {};
    c.enrollments.forEach((e: any) => (m[e.studentId] = 'PRESENT'));
    setMarks(m);
  };

  const save = async () => {
    const records = Object.entries(marks).map(([studentId, status]) => ({ studentId, status }));
    const r = await api.post('/attendance/mark', { courseId: selected.id, records });
    setMsg(`Saved attendance for ${r.data.saved} students`);
  };

  const addAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.post(`/courses/${selected.id}/assignments`, { title: aTitle, dueDate: aDue });
    setATitle(''); setADue(''); load();
  };

  return (
    <div className="min-h-screen p-6">
      <Nav title="👩‍🏫 Faculty Dashboard" />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {courses.map(c => (
          <button key={c.id} onClick={() => pick(c)}
            className={`text-left bg-white p-5 rounded-xl shadow border-2 ${selected?.id === c.id ? 'border-blue-500' : 'border-transparent'}`}>
            <p className="font-bold">{c.code}</p>
            <p className="text-gray-600">{c.name}</p>
            <p className="text-sm text-gray-400">{c.enrollments.length} students</p>
          </button>
        ))}
      </div>

      {selected && (
        <>
          <div className="bg-white p-6 rounded-xl shadow mb-6">
            <h2 className="text-xl font-bold mb-4">✅ Mark attendance — {selected.code} (today)</h2>
            <div className="divide-y">
              {selected.enrollments.map((e: any) => (
                <div key={e.id} className="py-3 flex items-center justify-between">
                  <span>{e.student.user.name} <span className="text-gray-400 text-sm">({e.student.rollNumber})</span></span>
                  <select value={marks[e.studentId] || 'PRESENT'} onChange={ev => setMarks({ ...marks, [e.studentId]: ev.target.value })}
                    className="border rounded-lg p-2">
                    <option value="PRESENT">Present</option>
                    <option value="LATE">Late</option>
                    <option value="ABSENT">Absent</option>
                  </select>
                </div>
              ))}
            </div>
            <div className="mt-4 flex items-center gap-4">
              <button onClick={save} className="bg-blue-600 text-white px-5 py-2 rounded-lg font-semibold">Save attendance</button>
              {msg && <span className="text-green-600">{msg}</span>}
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow">
            <h2 className="text-xl font-bold mb-4">📝 Assignments — {selected.code}</h2>
            <ul className="mb-4 divide-y">
              {selected.assignments.map((a: any) => (
                <li key={a.id} className="py-2 flex justify-between">
                  <span>{a.title}</span>
                  <span className="text-sm text-gray-500">Due {new Date(a.dueDate).toLocaleDateString()}</span>
                </li>
              ))}
            </ul>
            <form onSubmit={addAssignment} className="flex flex-wrap gap-3">
              <input placeholder="Title" value={aTitle} onChange={e => setATitle(e.target.value)} className="border rounded-lg p-2 flex-1" required />
              <input type="date" value={aDue} onChange={e => setADue(e.target.value)} className="border rounded-lg p-2" required />
              <button className="bg-purple-600 text-white px-4 py-2 rounded-lg font-semibold">Add</button>
            </form>
          </div>
        </>
      )}
    </div>
  );
}
