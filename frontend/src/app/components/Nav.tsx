'use client';
import { logout } from '../../lib/api';

export default function Nav({ title, name }: { title: string; name?: string }) {
  return (
    <div className="flex justify-between items-center mb-6">
      <h1 className="text-2xl md:text-3xl font-bold">{title}</h1>
      <div className="flex items-center gap-3">
        {name && <span className="text-gray-600 hidden md:inline">{name}</span>}
        <button onClick={logout} className="bg-gray-200 hover:bg-gray-300 px-4 py-2 rounded-lg text-sm font-semibold">
          Logout
        </button>
      </div>
    </div>
  );
}
