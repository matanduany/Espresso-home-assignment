import { Routes, Route, Navigate } from 'react-router-dom';
import { NavBar } from './components/ui/NavBar.js';
import { IssuesPage } from './pages/IssuesPage.js';
import { DashboardPage } from './pages/DashboardPage.js';

export default function App() {
  return (
    <div className="min-h-screen bg-gray-50">
      <NavBar />
      <main className="mx-auto max-w-7xl px-4 py-8">
        <Routes>
          <Route path="/" element={<Navigate to="/issues" replace />} />
          <Route path="/issues" element={<IssuesPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
        </Routes>
      </main>
    </div>
  );
}
