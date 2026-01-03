import './About.css';

const skills = [
  { name: 'React', category: 'frontend', level: 90 },
  { name: 'TypeScript', category: 'frontend', level: 85 },
  { name: 'Node.js', category: 'backend', level: 80 },
  { name: 'PostgreSQL', category: 'backend', level: 75 },
  { name: 'Python', category: 'backend', level: 70 },
  { name: 'Git', category: 'tools', level: 85 },
];

export default function About() {
  return (
    <div className="about-page">
      <section className="about-hero">
        <div className="about-content">
          <h1>About Me</h1>
          <p className="intro">
            I'm a passionate full-stack developer with a love for creating 
            elegant solutions to complex problems. With years of experience 
            in web development, I specialize in building modern, scalable 
            applications.
          </p>
        </div>
        <div className="about-image">
          <div className="image-placeholder">
            <span>👨‍💻</span>
          </div>
        </div>
      </section>

      <section className="skills-section">
        <h2>Skills & Technologies</h2>
        <div className="skills-grid">
          {skills.map((skill) => (
            <div key={skill.name} className="skill-item">
              <div className="skill-header">
                <span className="skill-name">{skill.name}</span>
                <span className="skill-level">{skill.level}%</span>
              </div>
              <div className="skill-bar">
                <div 
                  className="skill-progress" 
                  style={{ width: `${skill.level}%` }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="experience-section">
        <h2>Experience</h2>
        <div className="timeline">
          <div className="timeline-item">
            <div className="timeline-marker"></div>
            <div className="timeline-content">
              <span className="timeline-date">2022 - Present</span>
              <h3>Senior Developer</h3>
              <p className="company">Tech Company Inc.</p>
              <p>Leading development of web applications and mentoring junior developers.</p>
            </div>
          </div>
          <div className="timeline-item">
            <div className="timeline-marker"></div>
            <div className="timeline-content">
              <span className="timeline-date">2020 - 2022</span>
              <h3>Full Stack Developer</h3>
              <p className="company">Startup XYZ</p>
              <p>Built and maintained multiple client projects using React and Node.js.</p>
            </div>
          </div>
          <div className="timeline-item">
            <div className="timeline-marker"></div>
            <div className="timeline-content">
              <span className="timeline-date">2018 - 2020</span>
              <h3>Junior Developer</h3>
              <p className="company">Web Agency</p>
              <p>Started my journey in web development, learning the fundamentals.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
