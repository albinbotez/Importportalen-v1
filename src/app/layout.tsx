import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Vinimport & Avgiftskalkulator',
  description: 'Administrasjonssystem for vinimport og særavgiftsberegning.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="no">
      <body>{children}</body>
    </html>
  );
}
