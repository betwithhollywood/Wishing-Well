import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'The Wishing Well',
  description: 'Toss a coin. Make a wish. See what others have wished for.',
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
