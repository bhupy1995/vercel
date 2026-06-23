export const metadata = {
  title: 'Leads Dashboard',
  description: 'Lead-to-form leads by ruleset date',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, background: '#f4f5f7' }}>{children}</body>
    </html>
  );
}
