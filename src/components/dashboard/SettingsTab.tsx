import { useState, useEffect } from 'react';
import { X, AlertTriangle } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { SettingsSkeleton } from './Skeleton';
import type { PricingPlan } from '../../types';

interface Project {
  id: string;
  title: string;
  description: string;
  image_url: string;
  tech_stack: string[];
  live_url: string;
  github_url: string;
  featured: boolean;
}

interface PaymentMethod {
  id: string;
  type: string;
  name: string;
  account_number: string;
  account_name: string;
  instructions: string;
  is_active: boolean;
}

interface Stats {
  id: string;
  projects_completed: number;
  clients_served: number;
}

interface DeleteModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
}

function DeleteModal({ isOpen, title, message, onConfirm, onCancel }: DeleteModalProps) {
  if (!isOpen) return null;
  return (
    <div className="delete-modal-overlay" onClick={onCancel}>
      <div className="delete-modal" onClick={e => e.stopPropagation()}>
        <div className="delete-modal-icon"><AlertTriangle size={48} /></div>
        <h3>{title}</h3>
        <p>{message}</p>
        <div className="delete-modal-actions">
          <button className="cancel-btn" onClick={onCancel}>Cancel</button>
          <button className="confirm-btn" onClick={onConfirm}>Delete</button>
        </div>
      </div>
    </div>
  );
}

type SettingsSection = 'pricing' | 'projects' | 'payment' | 'stats';

export default function SettingsTab() {
  const [section, setSection] = useState<SettingsSection>('pricing');
  const [plans, setPlans] = useState<PricingPlan[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [stats, setStats] = useState<Stats>({ id: 'main', projects_completed: 0, clients_served: 0 });
  const [editingPlan, setEditingPlan] = useState<PricingPlan | null>(null);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [editingPayment, setEditingPayment] = useState<PaymentMethod | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ type: 'plan' | 'project' | 'payment'; id: string; name: string } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    if (!supabase) return;
    setLoading(true);
    const [plansRes, projectsRes, paymentRes, statsRes] = await Promise.all([
      supabase.from('pricing_plans').select('*').order('price'),
      supabase.from('projects').select('*').order('created_at', { ascending: false }),
      supabase.from('payment_methods').select('*').order('created_at'),
      supabase.from('site_stats').select('*').single()
    ]);
    if (plansRes.data) setPlans(plansRes.data);
    if (projectsRes.data) setProjects(projectsRes.data);
    if (paymentRes.data) setPaymentMethods(paymentRes.data);
    if (statsRes.data) setStats(statsRes.data);
    setLoading(false);
  };

  const closePlan = async () => {
    if (supabase && editingPlan && editingPlan.id && editingPlan.name) {
      await supabase.from('pricing_plans').upsert(editingPlan);
      fetchData();
    }
    setEditingPlan(null);
  };

  const closeProject = async () => {
    if (supabase && editingProject && editingProject.title) {
      const { id, ...data } = editingProject;
      if (id) await supabase.from('projects').update(data).eq('id', id);
      else await supabase.from('projects').insert(data);
      fetchData();
    }
    setEditingProject(null);
  };

  const closePayment = async () => {
    if (supabase && editingPayment && editingPayment.name) {
      const { id, ...data } = editingPayment;
      if (id) await supabase.from('payment_methods').update(data).eq('id', id);
      else await supabase.from('payment_methods').insert(data);
      fetchData();
    }
    setEditingPayment(null);
  };

  const handleDelete = async () => {
    if (!supabase || !deleteTarget) return;
    const table = deleteTarget.type === 'plan' ? 'pricing_plans' : deleteTarget.type === 'project' ? 'projects' : 'payment_methods';
    await supabase.from(table).delete().eq('id', deleteTarget.id);
    setDeleteTarget(null);
    fetchData();
  };

  const updateStats = async (field: keyof Stats, delta: number) => {
    if (!supabase) return;
    const newValue = Math.max(0, (stats[field] as number) + delta);
    await supabase.from('site_stats').upsert({ id: 'main', [field]: newValue });
    setStats({ ...stats, [field]: newValue });
  };

  if (loading) return <SettingsSkeleton />;

  return (
    <div className="settings-tab">
      <div className="settings-nav">
        <button className={section === 'pricing' ? 'active' : ''} onClick={() => setSection('pricing')}>Pricing</button>
        <button className={section === 'projects' ? 'active' : ''} onClick={() => setSection('projects')}>Projects</button>
        <button className={section === 'payment' ? 'active' : ''} onClick={() => setSection('payment')}>Payment</button>
        <button className={section === 'stats' ? 'active' : ''} onClick={() => setSection('stats')}>Stats</button>
      </div>

      {section === 'pricing' && (
        <div className="settings-section">
          <div className="section-header">
            <h3>Pricing Plans</h3>
            <button className="add-btn" onClick={() => setEditingPlan({ id: '', name: '', description: '', price: 0, features: [], delivery_days: 7, revisions: 2 })}>+ Add Plan</button>
          </div>
          <div className="items-list">
            {plans.map(plan => (
              <div key={plan.id} className="item-card">
                <div className="item-info">
                  <h4>{plan.name} {plan.popular && <span className="popular-badge">Popular</span>}</h4>
                  <p>₱{plan.price.toLocaleString()} • {plan.delivery_days} days • {plan.revisions} revisions</p>
                </div>
                <div className="item-actions">
                  <button onClick={() => setEditingPlan(plan)}>Edit</button>
                  <button className="delete" onClick={() => setDeleteTarget({ type: 'plan', id: plan.id, name: plan.name })}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {section === 'projects' && (
        <div className="settings-section">
          <div className="section-header">
            <h3>Projects</h3>
            <button className="add-btn" onClick={() => setEditingProject({ id: '', title: '', description: '', image_url: '', tech_stack: [], live_url: '', github_url: '', featured: false })}>+ Add Project</button>
          </div>
          <div className="items-list">
            {projects.map(project => (
              <div key={project.id} className="item-card">
                <div className="item-info">
                  <h4>{project.title} {project.featured && <span className="featured-badge">Featured</span>}</h4>
                  <p>{project.tech_stack?.join(', ')}</p>
                </div>
                <div className="item-actions">
                  <button onClick={() => setEditingProject(project)}>Edit</button>
                  <button className="delete" onClick={() => setDeleteTarget({ type: 'project', id: project.id, name: project.title })}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {section === 'payment' && (
        <div className="settings-section">
          <div className="section-header">
            <h3>Payment Methods</h3>
            <button className="add-btn" onClick={() => setEditingPayment({ id: '', type: 'gcash', name: '', account_number: '', account_name: '', instructions: '', is_active: true })}>+ Add Method</button>
          </div>
          <div className="items-list">
            {paymentMethods.map(pm => (
              <div key={pm.id} className="item-card">
                <div className="item-info">
                  <h4>{pm.name} <span className={`status-badge ${pm.is_active ? 'active' : 'inactive'}`}>{pm.is_active ? 'Active' : 'Inactive'}</span></h4>
                  <p>{pm.type.toUpperCase()} • {pm.account_number} • {pm.account_name}</p>
                </div>
                <div className="item-actions">
                  <button onClick={() => setEditingPayment(pm)}>Edit</button>
                  <button className="delete" onClick={() => setDeleteTarget({ type: 'payment', id: pm.id, name: pm.name })}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {section === 'stats' && (
        <div className="settings-section">
          <div className="section-header"><h3>Site Statistics</h3></div>
          <p className="stats-note">These stats are shown on your portfolio. Auto-increments when orders are completed.</p>
          <div className="stats-grid">
            <div className="stat-control">
              <label>Projects Completed</label>
              <div className="stat-counter">
                <button onClick={() => updateStats('projects_completed', -1)}>−</button>
                <span>{stats.projects_completed}</span>
                <button onClick={() => updateStats('projects_completed', 1)}>+</button>
              </div>
            </div>
            <div className="stat-control">
              <label>Clients Served</label>
              <div className="stat-counter">
                <button onClick={() => updateStats('clients_served', -1)}>−</button>
                <span>{stats.clients_served}</span>
                <button onClick={() => updateStats('clients_served', 1)}>+</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Plan Bottom Sheet */}
      <div className={`bottom-sheet-overlay ${editingPlan ? 'active' : ''}`} onClick={closePlan}>
        <div className={`bottom-sheet ${editingPlan ? 'active' : ''}`} onClick={e => e.stopPropagation()}>
          <div className="bottom-sheet-header">
            <h3>{editingPlan?.id && plans.find(p => p.id === editingPlan.id) ? 'Edit Plan' : 'New Plan'}</h3>
            <button className="close-btn" onClick={closePlan}><X size={20} /></button>
          </div>
          {editingPlan && (
            <div className="bottom-sheet-content">
              <div className="form-grid">
                <input placeholder="Plan ID" value={editingPlan.id} onChange={e => setEditingPlan({ ...editingPlan, id: e.target.value })} disabled={!!plans.find(p => p.id === editingPlan.id)} />
                <input placeholder="Name" value={editingPlan.name} onChange={e => setEditingPlan({ ...editingPlan, name: e.target.value })} />
                <input type="number" placeholder="Price" value={editingPlan.price} onChange={e => setEditingPlan({ ...editingPlan, price: Number(e.target.value) })} />
                <input type="number" placeholder="Delivery Days" value={editingPlan.delivery_days} onChange={e => setEditingPlan({ ...editingPlan, delivery_days: Number(e.target.value) })} />
                <input type="number" placeholder="Revisions" value={editingPlan.revisions} onChange={e => setEditingPlan({ ...editingPlan, revisions: Number(e.target.value) })} />
                <label className="checkbox-label"><input type="checkbox" checked={editingPlan.popular || false} onChange={e => setEditingPlan({ ...editingPlan, popular: e.target.checked })} /> Popular</label>
              </div>
              <textarea placeholder="Description" value={editingPlan.description} onChange={e => setEditingPlan({ ...editingPlan, description: e.target.value })} />
              <textarea placeholder="Features (one per line)" value={editingPlan.features?.join('\n')} onChange={e => setEditingPlan({ ...editingPlan, features: e.target.value.split('\n').filter(f => f.trim()) })} rows={5} />
            </div>
          )}
        </div>
      </div>

      {/* Project Bottom Sheet */}
      <div className={`bottom-sheet-overlay ${editingProject ? 'active' : ''}`} onClick={closeProject}>
        <div className={`bottom-sheet ${editingProject ? 'active' : ''}`} onClick={e => e.stopPropagation()}>
          <div className="bottom-sheet-header">
            <h3>{editingProject?.id ? 'Edit Project' : 'New Project'}</h3>
            <button className="close-btn" onClick={closeProject}><X size={20} /></button>
          </div>
          {editingProject && (
            <div className="bottom-sheet-content">
              <div className="form-grid">
                <input placeholder="Title" value={editingProject.title} onChange={e => setEditingProject({ ...editingProject, title: e.target.value })} />
                <input placeholder="Image URL" value={editingProject.image_url} onChange={e => setEditingProject({ ...editingProject, image_url: e.target.value })} />
                <input placeholder="Live URL" value={editingProject.live_url} onChange={e => setEditingProject({ ...editingProject, live_url: e.target.value })} />
                <input placeholder="GitHub URL" value={editingProject.github_url} onChange={e => setEditingProject({ ...editingProject, github_url: e.target.value })} />
                <label className="checkbox-label"><input type="checkbox" checked={editingProject.featured} onChange={e => setEditingProject({ ...editingProject, featured: e.target.checked })} /> Featured</label>
              </div>
              <textarea placeholder="Description" value={editingProject.description} onChange={e => setEditingProject({ ...editingProject, description: e.target.value })} />
              <textarea placeholder="Tech Stack (comma separated)" value={editingProject.tech_stack?.join(', ')} onChange={e => setEditingProject({ ...editingProject, tech_stack: e.target.value.split(',').map(t => t.trim()).filter(t => t) })} />
            </div>
          )}
        </div>
      </div>

      {/* Payment Method Bottom Sheet */}
      <div className={`bottom-sheet-overlay ${editingPayment ? 'active' : ''}`} onClick={closePayment}>
        <div className={`bottom-sheet ${editingPayment ? 'active' : ''}`} onClick={e => e.stopPropagation()}>
          <div className="bottom-sheet-header">
            <h3>{editingPayment?.id ? 'Edit Payment Method' : 'New Payment Method'}</h3>
            <button className="close-btn" onClick={closePayment}><X size={20} /></button>
          </div>
          {editingPayment && (
            <div className="bottom-sheet-content">
              <div className="form-grid">
                <select value={editingPayment.type} onChange={e => setEditingPayment({ ...editingPayment, type: e.target.value })}>
                  <option value="gcash">GCash</option>
                  <option value="bank">Bank Transfer</option>
                  <option value="meetup">Meet Up</option>
                </select>
                <input placeholder="Display Name" value={editingPayment.name} onChange={e => setEditingPayment({ ...editingPayment, name: e.target.value })} />
                <input placeholder="Account Number" value={editingPayment.account_number} onChange={e => setEditingPayment({ ...editingPayment, account_number: e.target.value })} />
                <input placeholder="Account Name" value={editingPayment.account_name} onChange={e => setEditingPayment({ ...editingPayment, account_name: e.target.value })} />
                <label className="checkbox-label"><input type="checkbox" checked={editingPayment.is_active} onChange={e => setEditingPayment({ ...editingPayment, is_active: e.target.checked })} /> Active</label>
              </div>
              <textarea placeholder="Instructions for customers" value={editingPayment.instructions} onChange={e => setEditingPayment({ ...editingPayment, instructions: e.target.value })} rows={3} />
            </div>
          )}
        </div>
      </div>

      <DeleteModal isOpen={!!deleteTarget} title="Delete Confirmation" message={`Are you sure you want to delete "${deleteTarget?.name}"?`} onConfirm={handleDelete} onCancel={() => setDeleteTarget(null)} />
    </div>
  );
}
