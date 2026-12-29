import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Prewise Request Manager',
  description: 'Role-based request management app with backend workflow validation',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
