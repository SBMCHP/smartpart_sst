import React, { useState, useEffect } from 'react';
import { Auth } from './components/Auth';
import { AdminDashboard } from './components/AdminDashboard';
import { UserDashboard } from './components/UserDashboard';
import { User } from './types';

function App() {
  const [user, setUser] = useState<User | null>(null);

  // Simple session persistence using localStorage for demo convenience
  useEffect(() => {
    const storedUser = localStorage.getItem('sst_current_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const handleLogin = (loggedInUser: User) => {
    setUser(loggedInUser);
    localStorage.setItem('sst_current_user', JSON.stringify(loggedInUser));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('sst_current_user');
  };

  if (!user) {
    return <Auth onLogin={handleLogin} />;
  }

  if (user.role === 'ADMIN') {
    return (
        <>
            <AdminDashboard />
            <div className="fixed bottom-4 right-4 z-50">
                 <button onClick={handleLogout} className="bg-red-600 text-white px-4 py-2 rounded shadow hover:bg-red-700 text-sm font-bold">Logout Admin</button>
            </div>
        </>
    );
  }

  return <UserDashboard user={user} onLogout={handleLogout} />;
}

export default App;
