import { Routes, Route, Outlet } from 'react-router-dom';
import AppTemplate from './components/templates/AppTemplate.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import LearnerDetailPage from './pages/LearnerDetailPage.jsx';
import SettingsPage from './pages/SettingsPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<AppTemplate><Outlet /></AppTemplate>}>
        <Route index element={<DashboardPage />} />
        <Route path="learners/:learnerId" element={<LearnerDetailPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
