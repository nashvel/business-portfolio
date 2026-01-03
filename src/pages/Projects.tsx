import { useState, useEffect } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import type { Project } from '../types';
import './Projects.css';

const demoProjects: Project[] = [
  {
    id: '1',
    title: 'E-Commerce Platform',
    description: 'A full-stack e-commerce solution with cart, checkout, and payment integration.',
    image_url: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=600',
    tech_stack: ['React', 'Node.js', 'PostgreSQL', 'Stripe'],
    live_url: 'https://example.com',
    github_url: 'https://github.com',
    featured: true,
    created_at: new Date().toISOString(),
  },
  {
    id: '2',
    title: 'Task Management App',
    description: 'A collaborative task management tool with real-time updates and team features.',
    image_url: 'https://images.unsplash.com/photo-1611224923853-80b023f02d71?w=600',
    tech_stack: ['React', 'TypeScript', 'Supabase', 'Tailwind'],
    live_url: 'https://example.com',
    github_url: 'https://github.com',
    featured: true,
    created_at: new Date().toISOString(),
  },
  {
    id: '3',
    title: 'Weather Dashboard',
    description: 'A beautiful weather app with forecasts, maps, and location-based alerts.',
    image_url: 'https://images.unsplash.com/photo-1504608524841-42fe6f032b4b?w=600',
    tech_stack: ['React', 'OpenWeather API', 'Chart.js'],
    live_url: 'https://example.com',
    github_url: 'https://github.com',
    featured: false,
    created_at: new Date().toISOString(),
  },
];

export default function Projects() {
  const [projects, setProjects] = useState<Project[]>(demoProjects);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState<'all' | 'featured'>('all');

  useEffect(() => {
    if (isSupabaseConfigured) {
      fetchProjects();
    }
  }, []);

  const fetchProjects = async () => {
    if (!supabase) return;
    setLoading(true);
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) {
      setProjects(data);
    }
    setLoading(false);
  };

  const filteredProjects = filter === 'featured' 
    ? projects.filter(p => p.featured) 
    : projects;

  return (
    <div className="projects-page">
      <div className="projects-header">
        <h1>My Projects</h1>
        <p>A collection of work I've done over the years</p>
        <div className="filter-buttons">
          <button 
            className={filter === 'all' ? 'active' : ''} 
            onClick={() => setFilter('all')}
          >
            All
          </button>
          <button 
            className={filter === 'featured' ? 'active' : ''} 
            onClick={() => setFilter('featured')}
          >
            Featured
          </button>
        </div>
      </div>

      {loading ? (
        <div className="loading">Loading projects...</div>
      ) : (
        <div className="projects-grid">
          {filteredProjects.map((project) => (
            <article key={project.id} className="project-card">
              <div className="project-image">
                <img src={project.image_url} alt={project.title} />
                {project.featured && <span className="featured-badge">Featured</span>}
              </div>
              <div className="project-content">
                <h3>{project.title}</h3>
                <p>{project.description}</p>
                <div className="tech-stack">
                  {project.tech_stack.map((tech) => (
                    <span key={tech} className="tech-tag">{tech}</span>
                  ))}
                </div>
                <div className="project-links">
                  {project.live_url && (
                    <a href={project.live_url} target="_blank" rel="noopener noreferrer">
                      Live Demo →
                    </a>
                  )}
                  {project.github_url && (
                    <a href={project.github_url} target="_blank" rel="noopener noreferrer">
                      GitHub →
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
