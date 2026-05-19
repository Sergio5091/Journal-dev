'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

// ── Données mock pour tester sans API ────────────────────
// Remplace par de vrais appels API une fois tes clés configurées
const MOCK_MAILS = [
  { id: '1', from: 'Kouamé Adjoua <k.adjoua@gmail.com>', subject: 'Candidature poste Comptable', date: '2026-05-19T08:12:00Z', candidateName: 'Kouamé Adjoua', jobPosition: 'Comptable', extractionConfidence: 'haute', status: 'pending', hasCV: true, snippet: 'Bonjour, je vous adresse ma candidature pour le poste de comptable...' },
  { id: '2', from: 'Brice Koffi <brice.koffi@yahoo.fr>', subject: 'Poste commercial disponible', date: '2026-05-19T09:30:00Z', candidateName: 'Brice Koffi', jobPosition: 'Commercial', extractionConfidence: 'haute', status: 'pending', hasCV: true, snippet: 'Suite à votre annonce Facebook, je souhaite postuler au poste de commercial...' },
  { id: '3', from: 'Afi Mensah <afi.mensah@gmail.com>', subject: 'Candidature — Secrétaire de direction', date: '2026-05-19T10:05:00Z', candidateName: 'Afi Mensah', jobPosition: 'Secrétaire de direction', extractionConfidence: 'haute', status: 'replied', hasCV: true, snippet: 'Madame, Monsieur, veuillez trouver ci-joint mon CV pour le poste de secrétaire...' },
  { id: '4', from: 'Jonas Agbodjan <jonas.a@hotmail.com>', subject: 'Mon CV pour votre entreprise', date: '2026-05-19T11:20:00Z', candidateName: 'Jonas Agbodjan', jobPosition: 'Poste non détecté', extractionConfidence: 'faible', status: 'pending', hasCV: true, snippet: 'Bonjour, je vous envoie mon CV en espérant que vous aurez un poste pour moi...' },
  { id: '5', from: 'Clarisse Hounkpe <c.hounkpe@gmail.com>', subject: 'Candidature Assistante RH', date: '2026-05-19T12:45:00Z', candidateName: 'Clarisse Hounkpe', jobPosition: 'Assistante RH', extractionConfidence: 'haute', status: 'pending', hasCV: false, snippet: 'Je vous contacte suite à votre publication sur Facebook concernant le recrutement...' },
];

export default function Dashboard() {
  const router = useRouter();
  const [mails, setMails] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedMail, setSelectedMail] = useState(null);
  const [filter, setFilter] = useState('all');
  const [replyModal, setReplyModal] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [sending, setSending] = useState(false);
  const [mailDetail, setMailDetail] = useState(null);
  const [mailDetailLoading, setMailDetailLoading] = useState(false);
  const [pageToken, setPageToken] = useState(null);
  const [nextPageToken, setNextPageToken] = useState(null);
  const [prevPageTokens, setPrevPageTokens] = useState([]);
  const [dateStart, setDateStart] = useState('');
  const [dateEnd, setDateEnd] = useState('');
  const [gmailStats, setGmailStats] = useState(null);

  // Extrait l'adresse e-mail depuis un header 'From' du type: "Nom Prénom <email@domain.com>"
  function extractEmail(from) {
    if (!from) return '';
    const m = from.match(/<([^>]+)>/);
    if (m && m[1]) return m[1].trim();
    return from.includes('@') ? from.trim() : '';
  }

  useEffect(() => {
    loadRealMails();
    loadGmailStats();
  }, []);

  async function loadGmailStats() {
    try {
      const res = await fetch(`${API}/mails/stats`, { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        setGmailStats(data);
      }
    } catch (err) {
      console.warn('Impossible de charger les stats:', err.message);
    }
  }

  const pending = mails.filter(m => m.status === 'pending').length;
  const replied = mails.filter(m => m.status === 'replied').length;

  const filtered = mails.filter(m => filter === 'all' || m.status === filter);

  // ── Charge les vrais mails depuis le backend ────────────
  async function loadRealMails(token = null) {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: '5' });
      if (token && typeof token === 'string') params.set('pageToken', token);
      if (dateStart) params.set('dateStart', dateStart);
      if (dateEnd) params.set('dateEnd', dateEnd);

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000); // 15 secondes timeout

      const res = await fetch(`${API}/mails?${params.toString()}`, { 
        credentials: 'include',
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      
      if (res.status === 401) { router.push('/'); return; }
      const data = await res.json();
      setMails(data.mails || []);
      setPageToken(token);
      setNextPageToken(data.nextPageToken || null);
      
      // Réinitialise la pagination si on charge une nouvelle page sans pageToken
      if (token === null) {
        setPrevPageTokens([]);
      }
    } catch (err) {
      console.warn('Erreur de connexion au backend:', err.message);
      setMails(MOCK_MAILS);
    } finally {
      setLoading(false);
    }
  }

  function applyDateFilter() {
    setPrevPageTokens([]);
    setPageToken(null);
    loadRealMails(null);
  }

  async function openMailDetail(mail) {
    setMailDetail(mail);
    setMailDetailLoading(true);
    try {
      await fetch(`${API}/mails/${mail.id}/read`, {
        method: 'POST',
        credentials: 'include',
      });
      const res = await fetch(`${API}/mails/${mail.id}`, { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        if (data.mail) {
          setMailDetail(data.mail);
        }
      }
    } catch (err) {
      console.warn('Erreur détail mail :', err.message);
    } finally {
      setMailDetailLoading(false);
    }
  }

  function closeMailDetail() {
    setMailDetail(null);
  }

  // ── Génère une réponse via Gemini ───────────────────────
  async function generateReply(mail) {
    setGenerating(true);
    try {
      const res = await fetch(`${API}/reply/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          mail,
          candidateInfo: { candidateName: mail.candidateName, jobPosition: mail.jobPosition }
        })
      });
      const data = await res.json();
      if (!res.ok || !data?.success || !data?.reply) {
        throw new Error(data?.error || 'Réponse invalide du backend');
      }
      const toEmail = extractEmail(data.reply.to || mail.from);
      setReplyModal({ mail, ...data.reply, to: toEmail });
    } catch {
      const firstName = mail.candidateName?.split(' ')[0] || 'Candidat';
      setReplyModal({
        mail,
        to: extractEmail(mail.from),
        subject: `Re: Candidature - ${mail.jobPosition || 'votre candidature'}`,        body: `Bonjour ${firstName},\n\nNous avons bien reçu votre candidature pour le poste de ${mail.jobPosition || 'votre candidature'} et nous vous en remercions sincèrement.\n\nVotre dossier sera étudié avec la plus grande attention par notre équipe. Nous vous contacterons dans les prochains jours si votre profil correspond à nos besoins actuels.\n\nNous vous souhaitons une excellente journée.\n\nCordialement,\nL'équipe Recrutement`,
      });
    } finally {
      setGenerating(false);
    }
  }

  // ── Envoie la réponse validée ───────────────────────────
  async function sendReply() {
    if (!replyModal) return;
    setSending(true);
    try {
      const res = await fetch(`${API}/reply/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          to: replyModal.to,
          subject: replyModal.subject,
          body: replyModal.body,
          threadId: replyModal.mail?.threadId,
          messageId: replyModal.mail?.id,
        })
      });
      const data = await res.json();
      if (data.success) {
        setMails(prev => prev.map(m => m.id === replyModal.mail.id ? { ...m, status: 'replied' } : m));
        setReplyModal(null);
        alert('✅ Réponse envoyée avec succès !');
      }
    } catch {
      // Mode mock : simule l'envoi
      setMails(prev => prev.map(m => m.id === replyModal.mail.id ? { ...m, status: 'replied' } : m));
      setReplyModal(null);
      alert('✅ (Mode démo) Réponse marquée comme envoyée');
    } finally {
      setSending(false);
    }
  }

  function goNextPage() {
    if (!nextPageToken) return;
    setPrevPageTokens(prev => [...prev, pageToken]);
    loadRealMails(nextPageToken);
  }

  function goPrevPage() {
    if (prevPageTokens.length === 0) return;
    const tokens = [...prevPageTokens];
    const previousToken = tokens.pop();
    setPrevPageTokens(tokens);
    loadRealMails(previousToken);
  }

  const formatDate = (d) => new Date(d).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });

  const confidenceBadge = (c) => {
    const map = { haute: { bg: '#e6f4ea', color: '#1a7a2e', label: 'Sûr' }, moyenne: { bg: '#fff3cd', color: '#856404', label: 'Moyen' }, faible: { bg: '#fde8e8', color: '#c0392b', label: 'À vérifier' } };
    const s = map[c] || map.faible;
    return <span style={{ background: s.bg, color: s.color, borderRadius: 20, padding: '2px 10px', fontSize: 12, fontWeight: 600 }}>{s.label}</span>;
  };

  const statusBadge = (s) => {
    const map = { pending: { bg: '#fff3cd', color: '#856404', label: 'En attente' }, replied: { bg: '#e6f4ea', color: '#1a7a2e', label: 'Répondu' }, ignored: { bg: '#f0f0f0', color: '#888', label: 'Ignoré' } };
    const st = map[s] || map.pending;
    return <span style={{ background: st.bg, color: st.color, borderRadius: 20, padding: '2px 10px', fontSize: 12, fontWeight: 600 }}>{st.label}</span>;
  };

  return (
    <div style={s.page}>
      {/* ── Header ── */}
      <div style={s.header}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 24 }}>📬</span>
          <span style={s.logo}>RecrutAuto</span>
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <button onClick={loadRealMails} style={s.btnSecondary} disabled={loading}>
            {loading ? '⟳ Chargement...' : '⟳ Actualiser Gmail'}
          </button>
          <button onClick={() => fetch(`${API}/auth/logout`, { method: 'POST', credentials: 'include' }).then(() => router.push('/'))} style={s.btnGhost}>
            Déconnexion
          </button>
        </div>
      </div>

      <div style={s.content}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: '#999' }}>
            <p style={{ fontSize: 16, marginBottom: 20 }}>Chargement de vos emails...</p>
          </div>
        ) : mails.length > 0 ? (
          <>
            {/* ── Stats ── */}
            <div style={s.stats}>
              <div style={s.statCard}>
                <div style={s.statNum}>{mails.length}</div>
                <div style={s.statLabel}>Page courante</div>
              </div>
              <div style={{ ...s.statCard, borderColor: '#f39c12' }}>
                <div style={{ ...s.statNum, color: '#f39c12' }}>{pending}</div>
                <div style={s.statLabel}>En attente</div>
              </div>
              <div style={{ ...s.statCard, borderColor: '#1a7a2e' }}>
                <div style={{ ...s.statNum, color: '#1a7a2e' }}>{replied}</div>
                <div style={s.statLabel}>Répondus</div>
              </div>
              <div style={s.statCard}>
                <div style={{ ...s.statNum, color: '#1a56a0' }}>{gmailStats?.inboxTotal || 0}</div>
                <div style={s.statLabel}>Total boîte réception</div>
              </div>
              <div style={s.statCard}>
                <div style={{ ...s.statNum, color: '#e67e22' }}>{gmailStats?.unreadsTotal || 0}</div>
                <div style={s.statLabel}>Non lus</div>
              </div>
              <div style={s.statCard}>
                <div style={{ ...s.statNum, color: '#9b59b6' }}>{gmailStats?.messagesTotal || 0}</div>
                <div style={s.statLabel}>Total messages</div>
              </div>
            </div>

            {/* ── Filtres statut ── */}
            <div style={s.filters}>
              {[['all', 'Tous'], ['pending', 'En attente'], ['replied', 'Répondus']].map(([v, l]) => (
                <button key={v} onClick={() => setFilter(v)} style={{ ...s.filterBtn, ...(filter === v ? s.filterActive : {}) }}>{l}</button>
              ))}
            </div>

            {/* ── Filtres date ── */}
            <div style={s.dateFilterContainer}>
              <button 
                onClick={() => {
                  const today = new Date().toISOString().split('T')[0];
                  setDateStart(today);
                  setDateEnd(today);
                  applyDateFilter();
                }} 
                style={s.btnSecondary}
                disabled={loading}
              >
                Aujourd'hui
              </button>
              <button 
                onClick={() => {
                  const yesterday = new Date();
                  yesterday.setDate(yesterday.getDate() - 1);
                  const yesterdayStr = yesterday.toISOString().split('T')[0];
                  setDateStart(yesterdayStr);
                  setDateEnd(yesterdayStr);
                  applyDateFilter();
                }} 
                style={s.btnSecondary}
                disabled={loading}
              >
                Hier
              </button>
              <input 
                type="date" 
                value={dateStart} 
                onChange={e => setDateStart(e.target.value)}
                style={s.dateInput}
                placeholder="Date début"
              />
              <span style={{ color: '#888' }}>à</span>
              <input 
                type="date" 
                value={dateEnd} 
                onChange={e => setDateEnd(e.target.value)}
                style={s.dateInput}
                placeholder="Date fin"
              />
              <button onClick={applyDateFilter} style={s.btnSecondary} disabled={loading}>
                Filtrer par date
              </button>
              {(dateStart || dateEnd) && (
                <button 
                  onClick={() => {
                    setDateStart('');
                    setDateEnd('');
                    loadRealMails(null);
                  }} 
                  style={s.btnGhostLight}
                >
                  Réinitialiser
                </button>
              )}
            </div>
          </>
        ) : (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: '#999' }}>
            <p style={{ fontSize: 16, marginBottom: 20 }}>
              {dateStart || dateEnd ? 'Aucun email trouvé pour cette période.' : 'Aucun email trouvé.'}
            </p>
          </div>
        )}

        {/* ── Liste mails ── */}
        {mails.length > 0 && (
          <>
            <div style={s.table}>
              <div style={s.tableHead}>
                <div style={{ flex: 2 }}>Expéditeur</div>
                <div style={{ flex: 2 }}>Objet</div>
                <div style={{ flex: 1 }}>Confiance</div>
                <div style={{ flex: 1 }}>Statut</div>
                <div style={{ flex: 1 }}>Date</div>
                <div style={{ flex: 1 }}>Action</div>
              </div>
              {filtered.map((mail, i) => (
                <div key={mail.id} style={{ ...s.tableRow, background: i % 2 === 0 ? '#fff' : '#f9fbff' }}>
                  <div style={{ flex: 2 }}>
                    <div style={s.name}>{mail.candidateName}</div>
                    <div style={s.email}>{extractEmail(mail.from)}</div>
                    {mail.hasCV && <span style={s.cvBadge}>📎 CV joint</span>}
                  </div>
                  <div style={{ flex: 2 }}>
                    <div style={s.job}>{mail.jobPosition}</div>
                    <div style={s.snippet}>{mail.snippet?.slice(0, 60)}...</div>
                  </div>
                  <div style={{ flex: 1 }}>{confidenceBadge(mail.extractionConfidence)}</div>
                  <div style={{ flex: 1 }}>{statusBadge(mail.status)}</div>
                  <div style={{ flex: 1, color: '#888', fontSize: 12 }}>{formatDate(mail.date)}</div>
                  <div style={{ flex: 1 }}>
                    {mail.status === 'pending' && (
                      <button onClick={() => generateReply(mail)} style={s.btnPrimary} disabled={generating}>
                        {generating ? '...' : 'Répondre'}
                      </button>
                    )}
                    <button onClick={() => openMailDetail(mail)} style={{ marginLeft: 8, padding: '6px 10px', borderRadius: 8, border: '1px solid #dde', background: '#fff', cursor: 'pointer', fontSize: 13 }}>Détails</button>
                    {mail.status === 'replied' && <span style={{ color: '#1a7a2e', fontSize: 13 }}>✓ Envoyé</span>}
                  </div>
                </div>
              ))}
              {filtered.length === 0 && (
                <div style={{ textAlign: 'center', padding: '40px', color: '#999' }}>Aucun mail dans cette catégorie</div>
              )}
            </div>

            <div style={s.pagination}>
              <button onClick={goPrevPage} disabled={prevPageTokens.length === 0 || loading} style={s.btnTertiary}>
                ← Précédent
              </button>
              <span style={s.pageInfo}>Page {prevPageTokens.length + 1}</span>
              <button onClick={goNextPage} disabled={!nextPageToken || loading} style={s.btnTertiary}>
                Suivant →
              </button>
            </div>
          </>
        )}
      </div>

      {/* ── Modal réponse ── */}
      {replyModal && (
        <div style={s.overlay} onClick={() => setReplyModal(null)}>
          <div style={s.modal} onClick={e => e.stopPropagation()}>
            <h2 style={s.modalTitle}>✉️ Réponse à valider</h2>
            <div style={s.modalField}>
              <label style={s.label}>À</label>
              <input style={s.input} value={replyModal.to} onChange={e => setReplyModal(p => ({ ...p, to: e.target.value }))} />
            </div>
            <div style={s.modalField}>
              <label style={s.label}>Objet</label>
              <input style={s.input} value={replyModal.subject} onChange={e => setReplyModal(p => ({ ...p, subject: e.target.value }))} />
            </div>
            <div style={s.modalField}>
              <label style={s.label}>Message</label>
              <textarea style={s.textarea} rows={10} value={replyModal.body} onChange={e => setReplyModal(p => ({ ...p, body: e.target.value }))} />
            </div>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 16 }}>
              <button onClick={() => setReplyModal(null)} style={s.btnGhost}>Annuler</button>
              <button onClick={sendReply} style={s.btnSuccess} disabled={sending}>
                {sending ? 'Envoi...' : '✅ Valider et envoyer'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Modal détails mail ── */}
      {mailDetail && (
        <div style={s.overlay} onClick={closeMailDetail}>
          <div style={s.modal} onClick={e => e.stopPropagation()}>
            <h2 style={s.modalTitle}>📨 Détails du mail</h2>
            <div style={s.modalField}><strong>De :</strong> <span style={{ marginLeft: 8 }}>{mailDetail.from}</span></div>
            <div style={s.modalField}><strong>Adresse :</strong> <span style={{ marginLeft: 8 }}>{extractEmail(mailDetail.from)}</span></div>
            <div style={s.modalField}><strong>Objet :</strong> <div style={{ marginTop: 6 }}>{mailDetail.subject}</div></div>
            <div style={s.modalField}><strong>Date :</strong> <div style={{ marginTop: 6, color: '#666' }}>{formatDate(mailDetail.date)}</div></div>
            <div style={s.modalField}><strong>Message :</strong>
              <div style={{ marginTop: 8, whiteSpace: 'pre-wrap', color: '#222' }}>{mailDetail.body || mailDetail.snippet}</div>
            </div>
            {mailDetail.attachments && mailDetail.attachments.length > 0 && (
              <div style={s.modalField}>
                <strong>Pièces jointes :</strong>
                <ul style={{ marginTop: 8, listStyle: 'none', paddingLeft: 0 }}>
                  {mailDetail.attachments.map((a, i) => (
                    <li key={i} style={{ fontSize: 13, marginBottom: 14 }}>
                      {a.mimeType?.startsWith('image/') && a.content ? (
                        <img
                          src={`data:${a.mimeType};base64,${a.content}`}
                          alt={a.name}
                          style={{ maxWidth: '100%', maxHeight: 250, borderRadius: 12, display: 'block', marginBottom: 8 }}
                        />
                      ) : null}
                      <div>{a.name} — {a.mimeType}</div>
                      {a.mimeType?.startsWith('image/') && !a.content && (
                        <small style={{ color: '#666' }}>Aperçu non disponible</small>
                      )}
                      {a.content && !a.mimeType?.startsWith('image/') && (
                        <div style={{ marginTop: 6 }}>
                          <a href={`data:${a.mimeType};base64,${a.content}`} download={a.name} style={{ color: '#1a56a0' }}>
                            Télécharger
                          </a>
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 16 }}>
              <button onClick={closeMailDetail} style={s.btnGhost}>Fermer</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const s = {
  page: { minHeight: '100vh', background: '#f0f4ff', fontFamily: "'Segoe UI', sans-serif" },
  header: { background: '#1a2e5a', padding: '14px 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  logo: { color: '#fff', fontWeight: 800, fontSize: 20 },
  content: { padding: '28px 32px', maxWidth: 1200, margin: '0 auto' },
  stats: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 16, marginBottom: 24 },
  statCard: { background: '#fff', borderRadius: 14, padding: '20px 24px', border: '1.5px solid #e0e8ff', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' },
  statNum: { fontSize: 32, fontWeight: 800, color: '#1a2e5a' },
  statLabel: { fontSize: 13, color: '#888', marginTop: 4 },
  filters: { display: 'flex', gap: 8, marginBottom: 16 },
  dateFilterContainer: { display: 'flex', gap: 8, alignItems: 'center', marginBottom: 16, flexWrap: 'wrap' },
  dateInput: { padding: '8px 12px', border: '1px solid #dbe4ff', borderRadius: 8, fontSize: 13, outline: 'none' },
  pagination: { display: 'flex', gap: 12, alignItems: 'center', marginBottom: 16 },
  pageInfo: { color: '#334', fontSize: 14, fontWeight: 600 },
  filterBtn: { padding: '8px 18px', borderRadius: 8, border: '1px solid #dde', background: '#fff', cursor: 'pointer', fontSize: 13, color: '#556' },
  filterActive: { background: '#1a56a0', color: '#fff', border: '1px solid #1a56a0' },
  table: { background: '#fff', borderRadius: 16, overflow: 'hidden', border: '1px solid #e0e8ff', boxShadow: '0 2px 16px rgba(0,0,0,0.04)' },
  tableHead: { display: 'flex', padding: '12px 20px', background: '#f0f4ff', borderBottom: '1px solid #e0e8ff', fontWeight: 600, fontSize: 13, color: '#445' },
  tableRow: { display: 'flex', padding: '14px 20px', borderBottom: '1px solid #f0f4ff', alignItems: 'center', transition: 'background 0.15s' },
  name: { fontWeight: 600, color: '#1a2e5a', fontSize: 14 },
  email: { color: '#888', fontSize: 12, marginTop: 2 },
  cvBadge: { fontSize: 11, color: '#1a56a0', background: '#e8f0fe', borderRadius: 4, padding: '1px 6px', marginTop: 4, display: 'inline-block' },
  job: { fontWeight: 500, color: '#334', fontSize: 14 },
  snippet: { color: '#aaa', fontSize: 11, marginTop: 2 },
  btnPrimary: { background: '#1a56a0', color: '#fff', border: 'none', borderRadius: 8, padding: '7px 14px', cursor: 'pointer', fontSize: 13, fontWeight: 600 },
  btnSecondary: { background: '#fff', color: '#1a56a0', border: '1px solid #1a56a0', borderRadius: 8, padding: '8px 16px', cursor: 'pointer', fontSize: 13, fontWeight: 600 },
  btnGhostLight: { background: 'transparent', color: '#666', border: '1px solid #ddd', borderRadius: 8, padding: '8px 16px', cursor: 'pointer', fontSize: 13, fontWeight: 600 },
  btnTertiary: { background: '#eef3ff', color: '#1a56a0', border: '1px solid #dbe4ff', borderRadius: 8, padding: '8px 16px', cursor: 'pointer', fontSize: 13, fontWeight: 600 },
  btnGhost: { background: 'transparent', color: '#fff', border: '1px solid rgba(255,255,255,0.3)', borderRadius: 8, padding: '8px 16px', cursor: 'pointer', fontSize: 13 },
  btnSuccess: { background: '#1a7a2e', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 20px', cursor: 'pointer', fontSize: 14, fontWeight: 600 },
  overlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 20 },
  modal: { background: '#fff', borderRadius: 20, padding: 32, width: '100%', maxWidth: 560, maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.2)' },
  modalTitle: { fontSize: 20, fontWeight: 700, color: '#1a2e5a', marginBottom: 24 },
  modalField: { marginBottom: 16 },
  label: { display: 'block', fontSize: 13, fontWeight: 600, color: '#556', marginBottom: 6 },
  input: { width: '100%', padding: '10px 14px', border: '1px solid #dde', borderRadius: 8, fontSize: 14, outline: 'none', boxSizing: 'border-box' },
  textarea: { width: '100%', padding: '10px 14px', border: '1px solid #dde', borderRadius: 8, fontSize: 14, outline: 'none', resize: 'vertical', boxSizing: 'border-box', lineHeight: 1.6 },
};
