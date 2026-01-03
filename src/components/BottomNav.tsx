import { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { LayoutGrid, ClipboardList, Gift, Users, Settings, Mail } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import './BottomNav.css';

export default function BottomNav() {
  const { user } = useAuth();
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');
  const [pendingCount, setPendingCount] = useState(0);
  const [unreadMessages, setUnreadMessages] = useState(0);

  useEffect(() => {
    if (!user || !isSupabaseConfigured || !supabase) return;
    
    const fetchPendingOrders = async () => {
      const { count } = await supabase!
        .from('orders')
        .select('*', { count: 'exact', head: true })
        .in('status', ['pending_payment', 'pending_review']);
      setPendingCount(count || 0);
    };

    const fetchUnreadMessages = async () => {
      const { count } = await supabase!
        .from('contact_messages')
        .select('*', { count: 'exact', head: true })
        .eq('read', false);
      setUnreadMessages(count || 0);
    };

    fetchPendingOrders();
    fetchUnreadMessages();
    
    const ordersChannel = supabase!.channel('orders-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, fetchPendingOrders)
      .subscribe();

    const messagesChannel = supabase!.channel('messages-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'contact_messages' }, fetchUnreadMessages)
      .subscribe();

    return () => { 
      supabase?.removeChannel(ordersChannel);
      supabase?.removeChannel(messagesChannel);
    };
  }, [user]);

  if (!user || !isAdmin) return null;

  return (
    <nav className="bottom-nav">
      <NavLink to="/admin" end className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
        <LayoutGrid size={22} />
        <span>Overview</span>
      </NavLink>
      
      <NavLink to="/admin/orders" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
        <div className="nav-icon-wrapper">
          <ClipboardList size={22} />
          {pendingCount > 0 && <span className="nav-badge">{pendingCount}</span>}
        </div>
        <span>Orders</span>
      </NavLink>
      
      <NavLink to="/admin/coupons" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
        <Gift size={22} />
        <span>Coupons</span>
      </NavLink>
      
      <NavLink to="/admin/users" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
        <Users size={22} />
        <span>Users</span>
      </NavLink>

      <NavLink to="/admin/messages" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
        <div className="nav-icon-wrapper">
          <Mail size={22} />
          {unreadMessages > 0 && <span className="nav-badge">{unreadMessages}</span>}
        </div>
        <span>Messages</span>
      </NavLink>
      
      <NavLink to="/admin/settings" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
        <Settings size={22} />
        <span>Settings</span>
      </NavLink>
    </nav>
  );
}
