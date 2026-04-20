import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import Navbar from '../components/Navbar';
import api from '../api/axios';

export default function Upload() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [documents, setDocuments] = useState([]);

  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    try {
      const res = await api.get('/documents/');
      setDocuments(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpload = async (e) => {
  e.preventDefault();
  if (!file || file.length === 0) {
    toast.error('Please select at least one file');
    return;
  }
  setLoading(true);
  const formData = new FormData();
  file.forEach((f) => formData.append('files', f));
  try {
    const res = await api.post('/documents/upload/batch', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    const indexed = res.data.results.filter(r => r.status === 'indexed').length;
    toast.success(`Successfully indexed ${indexed} of ${res.data.total} documents`);
    setFile([]);
    fetchDocuments();
  } catch (err) {
    toast.error(err.response?.data?.error || 'Upload failed');
  } finally {
    setLoading(false);
  }
};

  return (
    <div>
      <Navbar />
      <div style={styles.page}>
        <h2 style={styles.heading}>Upload legal documents</h2>
        <p style={styles.sub}>Supported formats: PDF, DOCX, TXT — max 20MB</p>
        <form onSubmit={handleUpload} style={styles.form}>
          <div style={styles.dropzone}>
           <input
  type="file"
  accept=".pdf,.docx,.txt"
  multiple
  onChange={(e) => setFile(Array.from(e.target.files))}
  style={{ marginBottom: 10 }}
/>
{file?.length > 0 && (
  <p style={styles.fileName}>{file.length} file(s) selected</p>
)}
            {file && <p style={styles.fileName}>{file.name}</p>}
          </div>
          <button type="submit" style={styles.btn} disabled={loading}>
            {loading ? 'Processing...' : 'Upload and index'}
          </button>
        </form>

        {documents.length > 0 && (
          <div style={styles.docList}>
            <h3 style={styles.docTitle}>Indexed documents</h3>
            {documents.map((doc) => (
              <div key={doc.doc_id} style={styles.docRow}>
                <span style={styles.docName}>{doc.file_name}</span>
                <span style={styles.docMeta}>{doc.chunk_count} chunks</span>
                <span style={{
                  ...styles.badge,
                  background: doc.status === 'indexed' ? '#dcfce7' : '#fef3c7',
                  color: doc.status === 'indexed' ? '#166534' : '#92400e',
                }}>
                  {doc.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  page: { maxWidth: 720, margin: '40px auto', padding: '0 20px' },
  heading: { fontSize: 24, fontWeight: 700, marginBottom: 6 },
  sub: { fontSize: 13, color: '#666', marginBottom: 28 },
  form: { display: 'flex', flexDirection: 'column', gap: 16 },
  dropzone: {
    border: '2px dashed #ddd',
    borderRadius: 10,
    padding: 28,
    textAlign: 'center',
    background: '#fafafa',
  },
  fileName: { fontSize: 13, color: '#2563eb', marginTop: 6 },
  btn: {
    padding: '12px',
    background: '#2563eb',
    color: '#fff',
    border: 'none',
    borderRadius: 8,
    fontSize: 15,
    fontWeight: 600,
    cursor: 'pointer',
  },
  docList: { marginTop: 36 },
  docTitle: { fontSize: 16, fontWeight: 600, marginBottom: 12 },
  docRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    padding: '10px 14px',
    background: '#fff',
    borderRadius: 8,
    marginBottom: 8,
    border: '1px solid #eee',
  },
  docName: { flex: 1, fontSize: 13, fontWeight: 500 },
  docMeta: { fontSize: 12, color: '#888' },
  badge: { padding: '2px 10px', borderRadius: 20, fontSize: 11, fontWeight: 500 },
};
