import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'NoidaCircle — Your city. Your people. Your Noida.',
  description: 'The community noticeboard for Noida: local updates, questions, civic issues, events and neighbours who get it.',
  applicationName: 'NoidaCircle',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#F7F7F3',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en-IN"><body>{children}</body></html>;
}
