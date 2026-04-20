import { useNavigate, Link } from 'react-router-dom';

export default function Navbar() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <nav style={styles.nav}>
      <div style={styles.left}>
        <Link to="/research" style={styles.brand}>LexAssist</Link>
        <Link to="/upload" style={styles.link}>Upload</Link>
        <Link to="/research" style={styles.link}>Research</Link>
        <Link to="/history" style={styles.link}>History</Link>
      </div>
      <div style={styles.right}>
        <span style={styles.email}>{user.email}</span>
        <button onClick={logout} style={styles.logoutBtn}>Log out</button>
      </div>
    </nav>
  );
}

const styles = {
  nav: {
    background: '#1a1a2e',
    padding: '0 24px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 56,
    position: 'sticky',
    top: 0,
    zIndex: 100,
  },
  left: { display: 'flex', alignItems: 'center', gap: 24 },
  brand: {
    color: '#fff',
    fontWeight: 700,
    fontSize: 18,
    textDecoration: 'none',
  },
  link: { color: '#aab', fontSize: 14, textDecoration: 'none' },
  right: { display: 'flex', alignItems: 'center', gap: 16 },
  email: { color: '#aab', fontSize: 13 },
  logoutBtn: {
    background: 'transparent',
    border: '1px solid #444',
    color: '#aab',
    padding: '5px 12px',
    borderRadius: 6,
    cursor: 'pointer',
    fontSize: 13,
  },
};
