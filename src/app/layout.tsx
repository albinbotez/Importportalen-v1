import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Avgiftsportalen – Alkoholavgift for utelivsbransjen',
  description: 'Registrer salg, beregn særavgift og generer rapporter for Skatteetaten.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="no">
      <body className="font-sans">{children}</body>
    </html>
  );
}
