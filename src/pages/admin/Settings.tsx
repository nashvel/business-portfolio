import { useAuth } from '../../context/AuthContext';
import SettingsTab from '../../components/dashboard/SettingsTab';
import { SettingsSkeleton } from '../../components/dashboard/Skeleton';
import '../Dashboard.css';
import './Settings.css';
import './Skeleton.css';

export default function Settings() {
  const { loading: authLoading } = useAuth();

  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <div>
          <h1>Settings</h1>
          <p>Manage pricing plans and projects</p>
        </div>
      </div>

      {authLoading ? <SettingsSkeleton /> : <SettingsTab />}
    </div>
  );
}
