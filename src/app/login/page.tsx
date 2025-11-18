'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { LoginForm } from '@/components/auth/LoginForm';
import { Building2 } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();

  useEffect(() => {
    // Redirect if already authenticated
    const token = localStorage.getItem('auth_token');
    if (token) {
      router.push('/dashboard');
    }
  }, [router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8">
        {/* Logo and Title */}
        <div className="text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gray-900">
            <Building2 className="h-8 w-8 text-white" />
          </div>
          <h2 className="mt-6 text-3xl font-bold tracking-tight text-gray-900">
            AI Excel Agents
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Superadmin Dashboard
          </p>
        </div>

        {/* Login Form */}
        <div className="rounded-lg bg-white px-8 py-10 shadow-md">
          <LoginForm />
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-gray-500">
          © 2025 AI Excel Agents. All rights reserved.
        </p>
      </div>
    </div>
  );
}
