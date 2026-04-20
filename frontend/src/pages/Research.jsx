import { useState } from 'react';
import { toast } from 'react-toastify';
import Navbar from '../components/Navbar';
import api from '../api/axios';

export default function Research() {
  const [queryText, setQueryText] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [sessionId, setSessionId] = useState(null);

  const handleQuery = async (e) => {
    e.preventDefault();
    if (!queryText.trim()) {
      toast.error('Please enter a query');
      return;
    }
    setLoading(true);
    setResult(null);
    try {
      const res = await api.post('/query/', {
        query_text: queryText,
        session_id: sessionId,
        top_k: 5,
      });
      setResult(res.data);
      setSessionId(res.data.session_id);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Query failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <Navbar />
      <div style={styles.page}>
        <h2 style={styles.heading}>Legal research</h2>
        <p style={styles.sub}>Ask a question about your uploaded legal documents</p>

        <form onSubmit={handleQuery} style={styles.form}>
          <textarea
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            style={styles.textarea}
            placeholder="e.g. What are the fundamental rights guaranteed under Chapter 4 of the Constitution of Kenya?"
            rows={4}
          />
          <button type="submit" style={styles.btn} disabled={loading}>
            {loading ? 'Analysing...' : 'Analyse'}
          </button>
        </form>

        {loading && (
          <div style={styles.loading}>
            Retrieving documents and generating analysis...
          </div>
        )}

        {result && (
          <div style={styles.results}>
            <div style={styles.resultCard}>
              <div style={styles.cardHeader}>
                <span style={styles.cardTitle}>Summary</span>
                <span style={styles.confidence}>
                  {Math.round((result.confidence || 0) * 100)}% confidence
                </span>
              </div>
              <p style={styles.cardBody}>{result.summary}</p>
            </div>

            {result.entities?.length > 0 && (
              <div style={styles.resultCard}>
                <div style={styles.cardHeader}>
                  <span style={styles.cardTitle}>Legal entities identified</span>
                </div>
                <div style={styles.chips}>
                  {result.entities.map((e, i) => (
                    <span key={i} style={styles.chip}>{e}</span>
                  ))}
                </div>
              </div>
            )}

            {result.arguments && (
              <div style={styles.resultCard}>
                <div style={styles.cardHeader}>
                  <span style={styles.cardTitle}>Key arguments</span>
                </div>
                <p style={styles.cardBody}>{result.arguments}</p>
              </div>
            )}

            {result.insights && (
              <div style={styles.resultCard}>
                <div style={styles.cardHeader}>
                  <span style={styles.cardTitle}>Insights</span>
                </div>
                <p style={styles.cardBody}>{result.insights}</p>
              </div>
            )}

            <p style={styles.sources}>
              {result.sources_used} source{result.sources_used !== 1 ? 's' : ''} used
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  page: { maxWidth: 800, margin: '40px auto', padding: '0 20px' },
  heading: { fontSize: 24, fontWeight: 700, marginBottom: 6 },
  sub: { fontSize: 13, color: '#666', marginBottom: 28 },
  form: { display: 'flex', flexDirection: 'column', gap: 12 },
  textarea: {
    padding: '12px 14px',
    border: '1px solid #ddd',
    borderRadius: 8,
    fontSize: 14,
    fontFamily: 'inherit',
    resize: 'vertical',
    outline: 'none',
  },
  btn: {
    padding: '12px',
    background: '#2563eb',
    color: '#fff',
    border: 'none',
    borderRadius: 8,
    fontSize: 15,
    fontWeight: 600,
    cursor: 'pointer',
    alignSelf: 'flex-start',
    minWidth: 120,
  },
  loading: {
    marginTop: 24,
    padding: 16,
    background: '#eff6ff',
    borderRadius: 8,
    color: '#1d4ed8',
    fontSize: 14,
  },
  results: { marginTop: 32, display: 'flex', flexDirection: 'column', gap: 16 },
  resultCard: {
    background: '#fff',
    border: '1px solid #eee',
    borderRadius: 10,
    overflow: 'hidden',
  },
  cardHeader: {
    background: '#f8fafc',
    padding: '10px 16px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottom: '1px solid #eee',
  },
  cardTitle: { fontWeight: 600, fontSize: 13, color: '#333' },
  confidence: { fontSize: 12, color: '#16a34a', fontWeight: 500 },
  cardBody: { padding: '14px 16px', fontSize: 14, lineHeight: 1.7, color: '#444' },
  chips: { padding: '12px 16px', display: 'flex', flexWrap: 'wrap', gap: 8 },
  chip: {
    padding: '4px 10px',
    background: '#eff6ff',
    color: '#1d4ed8',
    borderRadius: 20,
    fontSize: 12,
    fontWeight: 500,
  },
  sources: { fontSize: 12, color: '#888', textAlign: 'right' },
};
