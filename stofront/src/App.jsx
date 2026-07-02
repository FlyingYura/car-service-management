import { Navigate, Route, Routes } from 'react-router-dom'
import HomePage from './pages/Home/Home.jsx'
import TrackingPage from './pages/Tracking/Tracking.jsx'
import AdminPage from './pages/Admin/Admin.jsx'
import NotFoundPage from './pages/NotFound/NotFound.jsx'
import LoginPage from './pages/Login/Login.jsx'
import RegisterPage from './pages/Register/Register.jsx'
import ProtectedRoute from './components/routing/ProtectedRoute.jsx'
import ProfilePage from './pages/Profile/Profile.jsx'
import ServicesPage from './pages/Services/Services.jsx'
import TrackerPage from './pages/Tracker/Tracker.jsx'
import ContactsPage from './pages/Contacts/Contacts.jsx'
import DamageDetectorPage from './pages/DamageDetector/DamageDetector.jsx'

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/services" element={<ServicesPage />} />
      <Route path="/tracker" element={<TrackerPage />} />
      <Route path="/contacts" element={<ContactsPage />} />
      <Route path="/damage-detector" element={<DamageDetectorPage />} />
      <Route path="/track/:orderId" element={<TrackingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
      <Route path="/admin" element={<ProtectedRoute requireAdmin><AdminPage /></ProtectedRoute>} />
      <Route path="/home" element={<Navigate to="/" replace />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

export default App
