import { useState, useEffect } from 'react';
import { Mail, Trash2, Check, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import '../Dashboard.css';
import './Settings.css';

interface Message {
  id: string;
  name: string;
  email: string;
  message: string;
  read: boolean;
  created_at: string;
}

export default function Messages() {
  const { loading: authLoading } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);

  useEffect(() => {
    if (!authLoading) fetchMessages();
  }, [authLoading]);

  const fetchMessages = async () => {
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false);
      return;
    }
    const { data } = await supabase
      .from('contact_messages')
      .select('*')
      .order('created_at', { ascending: false });
    if (data) setMessages(data);
    setLoading(false);
  };

  const markAsRead = async (id: string) => {
    if (!supabase) return;
    await supabase.from('contact_messages').update({ read: true }).eq('id', id);
    setMessages(messages.map(m => m.id === id ? { ...m, read: true } : m));
  };

  const deleteMessage = async (id: string) => {
    if (!supabase) return;
    await supabase.from('contact_messages').delete().eq('id', id);
    setMessages(messages.filter(m => m.id !== id));
    if (selectedMessage?.id === id) setSelectedMessage(null);
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  };

  const unreadCount = messages.filter(m => !m.read).length;

  if (authLoading || loading) {
    return (
      <div className="dashboard-page">
        <div className="dashboard-header">
          <div><h1>Messages</h1><p>Loading...</p></div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <div>
          <h1>Messages</h1>
          <p>{messages.length} messages {unreadCount > 0 && `(${unreadCount} unread)`}</p>
        </div>
      </div>

      <div className="messages-container">
        <div className="messages-list">
          {messages.length === 0 ? (
            <div className="no-messages">
              <Mail size={48} />
              <p>No messages yet</p>
            </div>
          ) : (
            messages.map(msg => (
              <div
                key={msg.id}
                className={`message-item ${!msg.read ? 'unread' : ''} ${selectedMessage?.id === msg.id ? 'selected' : ''}`}
                onClick={() => {
                  setSelectedMessage(msg);
                  if (!msg.read) markAsRead(msg.id);
                }}
              >
                <div className="message-header">
                  <span className="message-name">{msg.name}</span>
                  <span className="message-date">{formatDate(msg.created_at)}</span>
                </div>
                <p className="message-email">{msg.email}</p>
                <p className="message-preview">{msg.message.substring(0, 80)}...</p>
              </div>
            ))
          )}
        </div>

        {selectedMessage && (
          <div className="message-detail">
            <div className="message-detail-header">
              <div>
                <h3>{selectedMessage.name}</h3>
                <p>{selectedMessage.email}</p>
                <span className="message-time">{formatDate(selectedMessage.created_at)}</span>
              </div>
              <div className="message-actions">
                <button className="close-mobile" onClick={() => setSelectedMessage(null)} title="Close">
                  <X size={18} />
                </button>
                {!selectedMessage.read && (
                  <button onClick={() => markAsRead(selectedMessage.id)} title="Mark as read">
                    <Check size={18} />
                  </button>
                )}
                <button className="delete" onClick={() => deleteMessage(selectedMessage.id)} title="Delete">
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
            <div className="message-body">
              <p>{selectedMessage.message}</p>
            </div>
            <a href={`mailto:${selectedMessage.email}`} className="reply-btn">
              Reply via Email
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
