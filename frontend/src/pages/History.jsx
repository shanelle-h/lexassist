import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import api from '../api/axios';

export default function History() {
  const [history, setHistory] = useState([]);
  const [expanded, setExpanded] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await api.get('/history/');
        setHistory(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  return (
    <div>
      <Navbar />
      <div style={styles.page}>
        <h2 style={styles.heading}>Research history</h2>
        <p style={styles.sub}>Your last 50 queries</p>

        {loading && <p style={styles.empty}>Loading...</p>}
        {!loading && history.length === 0 && (
          <p style={styles.empty}>No queries yet. Head to Research to get started.</p>
        )}

        {history.map((item) => (
          <div key={item.query_id} style={styles.card}>
            <div
              style={styles.cardTop}
              onClick={() => setExpanded(expanded === item.query_id ? null : item.query_id)}
            >
              <div>
                <p style={styles.queryText}>{item.query_text}</p>
                <p style={styles.meta}>
                  {new Date(item.created_at).toLocaleString()}
                </p>
              </div>
              <span style={styles.toggle}>
                {expanded === item.query_id ? '▲' : '▼'}
              </span>
            </div>

            {expanded === item.query_id && item.response && (
              <div style={styles.cardBody}>
                <p style={styles.label}>Summary</p>
                <p style={styles.text}>{item.response.summary}</p>
                {item.response.entities?.length > 0 && (
                  <>
                    <p style={styles.label}>Entities</p>
                    <div style={styles.chips}>
                      {item.response.entities.map((e, i) => (
                        <span key={i} style={styles.chip}>{e}</span>
                      ))}
                    </div>
                  </>
                )}
                {item.response.arguments && (
                  <>
                    <p style={styles.label}>Arguments</p>
                    <p style={styles.text}>{item.response.arguments}</p>
                  </>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

const styles = {
  page: { maxWidth: 800, margin: '40px auto', padding: '0 20px' },
  heading: { fontSize: 24, fontWeight: 700, marginBottom: 6 },
  sub: { fontSize: 13, color: '#666', marginBottom: 28 },
  empty: { color: '#888', fontSize: 14, marginTop: 20 },
  card: {
    background: '#fff',
    border: '1px solid #eee',
    borderRadius: 10,
    marginBottom: 12,
    overflow: 'hidden',
  },
  cardTop: {
    padding: '14px 16px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    cursor: 'pointer',
  },
  queryText: { fontSize: 14, fontWeight: 500, color: '#222', marginBottom: 4 },
  meta: { fontSize: 11, color: '#999' },
  toggle: { fontSize: 12, color: '#888' },
  cardBody: {
    padding: '14px 16px',
    borderTop: '1px solid #eee',
    background: '#fafafa',
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
  },
  label: { fontSize: 11, fontWeight: 600, color: '#666', textTransform: 'uppercase' },
  text: { fontSize: 13, color: '#444', lineHeight: 1.6 },
  chips: { display: 'flex', flexWrap: 'wrap', gap: 6 },
  chip: {
    padding: '3px 9px',
    background: '#eff6ff',
    color: '#1d4ed8',
    borderRadius: 20,
    fontSize: 11,
  },
};
