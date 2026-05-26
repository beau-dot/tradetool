import { Routes, Route } from 'react-router';
import Home from './sections/Home';
import Dashboard from './sections/Dashboard';
import Login from './pages/Login';
import Member from './pages/Member';
import NotFound from './pages/NotFound';

export default function App() {
  return (
    <div style={{ backgroundColor: 'var(--bg-base)' }}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/login" element={<Login />} />
        <Route path="/member" element={<Member />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </div>
  );
}
