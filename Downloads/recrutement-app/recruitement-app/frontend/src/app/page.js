'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export default function HomePage() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    // Vérifie si déjà connecté
    fetch(`${API}/auth/status`, { credentials: 'include' })
      .then(r => r.json())
      .then(data => {
        if (data.connected) router.push('/dashboard');
        else setChecking(false);
      })
      .catch(() => setChecking(false));
  }, []);

  if (checking) return <div style={styles.loading}>Chargement...</div>;

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.logo}>📬</div>
        <h1 style={styles.title}>RecrutAuto</h1>
        <p style={styles.subtitle}>
          Gérez vos candidatures automatiquement.<br />
          Zéro bannissement. Zéro coût.
        </p>

        <div style={styles.features}>
          {['Lecture Gmail automatique', 'IA extrait nom & poste', 'Réponses personnalisées', 'Validation avant envoi'].map(f => (
            <div key={f} style={styles.feature}>
              <span style={styles.check}>✓</span> {f}
            </div>
          ))}
        </div>

        <a href={`${API}/auth/google`} style={styles.btn}>
          <GoogleIcon />
          Connecter Gmail de l'entreprise
        </a>

        <p style={styles.note}>
          Connexion sécurisée via Google OAuth 2.0<br />
          Aucun mot de passe partagé
        </p>
      </div>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" style={{ marginRight: 8 }}>
      <path fill="#4285F4" d="M16.51 8H8.98v3h4.3c-.18 1-.74 1.48-1.6 2.04v2.01h2.6a7.8 7.8 0 002.38-5.88c0-.57-.05-.66-.15-1.18z"/>
      <path fill="#34A853" d="M8.98 17c2.16 0 3.97-.72 5.3-1.94l-2.6-2a4.8 4.8 0 01-7.18-2.54H1.83v2.07A8 8 0 008.98 17z"/>
      <path fill="#FBBC05" d="M4.5 10.52a4.8 4.8 0 010-3.04V5.41H1.83a8 8 0 000 7.18l2.67-2.07z"/>
      <path fill="#EA4335" d="M8.98 4.18c1.17 0 2.23.4 3.06 1.2l2.3-2.3A8 8 0 001.83 5.4L4.5 7.49a4.77 4.77 0 014.48-3.31z"/>
    </svg>
  );
}

const styles = {
  page: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f0f4ff', fontFamily: "'Segoe UI', sans-serif" },
  card: { background: '#fff', borderRadius: 20, padding: '48px 40px', maxWidth: 420, width: '100%', boxShadow: '0 8px 40px rgba(26,86,160,0.12)', textAlign: 'center' },
  logo: { fontSize: 48, marginBottom: 12 },
  title: { fontSize: 28, fontWeight: 800, color: '#1a2e5a', margin: '0 0 8px' },
  subtitle: { color: '#667', fontSize: 15, lineHeight: 1.6, margin: '0 0 28px' },
  features: { textAlign: 'left', margin: '0 0 32px', background: '#f7f9ff', borderRadius: 12, padding: '16px 20px' },
  feature: { color: '#334', fontSize: 14, padding: '4px 0', display: 'flex', alignItems: 'center', gap: 8 },
  check: { color: '#1a7a2e', fontWeight: 700 },
  btn: { display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#1a56a0', color: '#fff', padding: '14px 24px', borderRadius: 12, fontWeight: 600, fontSize: 15, textDecoration: 'none', transition: 'background 0.2s', cursor: 'pointer' },
  note: { color: '#999', fontSize: 12, marginTop: 16, lineHeight: 1.5 },
  loading: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#667', fontFamily: 'sans-serif' }
};
