/**
 * app/layout.tsx
 * Root layout của Next.js app
 * 
 * Chức năng:
 * - Setup HTML metadata
 * - Import global styles
 * - Provide fonts
 */

import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import '@/styles/globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'MindAI - AI Mindmap Generator',
  description:
    'Chuyển đổi văn bản thô thành sơ đồ tư duy trực quan bằng AI',
  keywords: [
    'mindmap',
    'AI',
    'text-to-mindmap',
    'visualization',
    'productivity',
  ],
  openGraph: {
    title: 'MindAI',
    description: 'AI-powered mindmap generator',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi">
      <body className={inter.className}>
        {children}
      </body>
    </html>
  );
}
