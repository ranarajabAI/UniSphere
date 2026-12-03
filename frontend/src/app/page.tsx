'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '../lib/api';

export default function Home() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isRegister, setIsRegister] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const router = useRouter();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setInfo('');
    try {
      if (isRegister) {
        await api.post('/auth/register', { email, password, name });
        setInfo('Registered! Please log in.');
        setIsRegister(false);
        return;
      }
      const res = await api.post('/auth/login', { email, password });
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      const role = res.data.user.role;
      router.push(role === 'ADMIN' ? '/admin' : role === 'FACULTY' ? '/faculty' : '/student');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Cannot reach the server');
    }
  };

  const demo = (em: string) => { setEmail(em); setPassword('password123'); setIsRegister(false); };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
        <h1 className="text-3xl font-bold text-center mb-1">🎓 University ERP</h1>
        <p className="text-center text-gray-500 mb-6">{isRegister ? 'Create student account' : 'Welcome back'}</p>

        {error && <div className="bg-red-50 text-red-700 p-3 rounded-lg mb-3 text-sm">{error}</div>}
        {info && <div className="bg-green-50 text-green-700 p-3 rounded-lg mb-3 text-sm">{info}</div>}

        <form onSubmit={submit} className="space-y-4">
          {isRegister && (
            <input placeholder="Full name" value={name} onChange={e => setName(e.target.value)}
              className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500" required />
          )}
          <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)}
            className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500" required />
          <input type="password" placeholder="Password (6+ chars)" value={password} onChange={e => setPassword(e.target.value)}
            className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500" required />
          <button type="submit" className="w-full bg-blue-600 text-white p-3 rounded-lg hover:bg-blue-700 font-semibold">
            {isRegister ? 'Register' : 'Login'}
          </button>
        </form>

        <p className="text-center mt-4 text-sm">
          {isRegister ? 'Already have an account?' : "Don't have an account?"}
          <button onClick={() => setIsRegister(!isRegister)} className="text-blue-600 ml-1 font-semibold">
            {isRegister ? 'Login' : 'Register'}
          </button>
        </p>

        {!isRegister && (
          <div className="mt-6 pt-4 border-t text-sm text-gray-500">
            <p className="mb-2">Demo logins (password: password123)</p>
            <div className="flex gap-2 flex-wrap">
              <button onClick={() => demo('admin@uni.edu')} className="px-3 py-1 bg-gray-100 rounded-full hover:bg-gray-200">Admin</button>
              <button onClick={() => demo('faculty@uni.edu')} className="px-3 py-1 bg-gray-100 rounded-full hover:bg-gray-200">Faculty</button>
              <button onClick={() => demo('student1@uni.edu')} className="px-3 py-1 bg-gray-100 rounded-full hover:bg-gray-200">Student</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
