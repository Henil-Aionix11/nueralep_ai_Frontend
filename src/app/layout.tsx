import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { Toast } from '@/components/ui/Toast';
import { AuthListener } from '@/components/auth/AuthListener';
import '@/styles/globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'NeuralERP Agent - Superadmin',
  description: 'Manage tenants and AI agents',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <AuthListener />
        {children}
        <Toast />
      </body>
    </html>
  );
}
