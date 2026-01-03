import FallingText from './FallingText';
import './Footer.css';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer-falling">
        <FallingText
          text={`Nacht © ${currentYear} Full Stack Developer React TypeScript Laravel PHP Node.js Flutter PostgreSQL Supabase`}
          highlightWords={['Nacht', 'React', 'TypeScript', 'Laravel', 'Node.js', 'Flutter', 'PostgreSQL', 'Supabase']}
          trigger="scroll"
          backgroundColor="transparent"
          gravity={0.5}
          fontSize="1.5rem"
          mouseConstraintStiffness={0.3}
        />
      </div>
    </footer>
  );
}
