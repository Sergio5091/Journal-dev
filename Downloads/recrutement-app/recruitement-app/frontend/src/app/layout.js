export const metadata = {
  title: 'RecrutAuto — Gestion candidatures',
  description: 'Application de réponse automatique aux candidatures Gmail',
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <body style={{ margin: 0, padding: 0, background: '#f0f4ff' }}>
        {children}
      </body>
    </html>
  );
}
