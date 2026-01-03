import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { UsersSkeleton } from '../../components/dashboard/Skeleton';
import '../Dashboard.css';
import './Users.css';
import './Skeleton.css';

interface UserRecord {
  id: string;
  email: string;
  user_metadata: {
    full_name?: string;
    avatar_url?: string;
    user_name?: string;
  };
  created_at: string;
  last_sign_in_at: string;
}

export default function Users() {
  const { loading: authLoading } = useAuth();
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [dataLoading, setDataLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (isSupabaseConfigured) fetchUsers();
    else setDataLoading(false);
  }, [authLoading]);

  const fetchUsers = async () => {
    if (!supabase) return;
    const { data } = await supabase.from('user_profiles').select('*').order('created_at', { ascending: false });
    if (data) setUsers(data);
    setDataLoading(false);
  };

  const formatDate = (date: string) => {
    if (!date) return 'Never';
    return new Date(date).toLocaleDateString('en-US', { 
      month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  };

  const getAvatar = (user: UserRecord) => {
    if (user.user_metadata?.avatar_url) return user.user_metadata.avatar_url;
    const seed = user.user_metadata?.user_name || user.email || user.id;
    return `https://api.dicebear.com/7.x/identicon/svg?seed=${encodeURIComponent(seed)}&backgroundColor=f0f0f0`;
  };

  const loading = authLoading || dataLoading;

  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <div>
          <h1>Users</h1>
          <p>{loading ? '...' : `${users.length} registered users`}</p>
        </div>
      </div>

      {loading ? (
        <UsersSkeleton />
      ) : users.length === 0 ? (
        <div className="no-orders"><p>No users registered yet.</p></div>
      ) : (
        <div className="users-list">
          {users.map(user => (
            <div key={user.id} className="user-card">
              <div className="user-avatar">
                <img src={getAvatar(user)} alt="" />
              </div>
              <div className="user-info">
                <h4>{user.user_metadata?.full_name || user.user_metadata?.user_name || 'Unknown'}</h4>
                <p>{user.email}</p>
              </div>
              <div className="user-meta">
                <span className="user-date">Joined: {formatDate(user.created_at)}</span>
                <span className="user-date">Last login: {formatDate(user.last_sign_in_at)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
