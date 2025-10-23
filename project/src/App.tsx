import { useAuth } from './contexts/AuthContext';
import LoginPage from './components/LoginPage';
import AdminDashboard from './components/dashboards/AdminDashboard';
import DirectorDashboard from './components/dashboards/DirectorDashboard';
import HODDashboard from './components/dashboards/HODDashboard';
import InchargeDashboard from './components/dashboards/InchargeDashboard';
import CounsellorDashboard from './components/dashboards/CounsellorDashboard';
import StudentDashboard from './components/dashboards/StudentDashboard';

function App() {
  const { user, profile, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user || !profile) {
    return <LoginPage />;
  }

  switch (profile.role) {
    case 'admin':
      return <AdminDashboard />;
    case 'director':
    case 'principal':
      return <DirectorDashboard />;
    case 'hod':
      return <HODDashboard />;
    case 'incharge':
      return <InchargeDashboard />;
    case 'counsellor':
      return <CounsellorDashboard />;
    case 'student':
      return <StudentDashboard />;
    default:
      return (
        <div className="min-h-screen bg-gray-100 flex items-center justify-center">
          <div className="bg-white rounded-lg shadow-sm p-8 text-center">
            <p className="text-red-600">Invalid user role</p>
          </div>
        </div>
      );
  }
}

export default App;
