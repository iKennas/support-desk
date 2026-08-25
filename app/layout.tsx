export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: 'system-ui', margin: 0, padding: '1rem 2rem', background: '#f8fafc' }}>
        <h1 style={{ margin: 0 }}>Support Desk</h1>
        <p style={{ color: '#64748b' }}>Zendesk-lite: tickets, SLA, agent assignment, KB stub, email stub.</p>
        {children}
      </body>
    </html>
  );
}
