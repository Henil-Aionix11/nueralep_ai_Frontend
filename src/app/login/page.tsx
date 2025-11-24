'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { TenantLoginForm } from '@/components/auth/TenantLoginForm';
import { Building2, ArrowRight } from 'lucide-react';

export default function TenantLoginPage() {
  const router = useRouter();

  useEffect(() => {
    // Redirect if tenant already authenticated
    const token = localStorage.getItem('tenant_token');
    if (token) {
      router.push('/tenant/chat');
    }
  }, [router]);

  const handleSuperadminLogin = () => {
    router.push('/superadmin/login');
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12 sm:px-6 lg:px-8">
      {/* Superadmin Login Button */}
      <button
        onClick={handleSuperadminLogin}
        className="absolute top-8 right-10 flex items-center gap-2 rounded-lg border border-gray-300 px-6 py-2 font-semibold text-gray-700 bg-white hover:bg-gray-100 transition-colors shadow-sm z-10"
      >
        Superadmin Login
        <ArrowRight className="h-4 w-4" />
      </button>

      <div className="w-full max-w-md space-y-8">
        {/* Logo and Title */}
        <div className="text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gray-900">
            <Building2 className="h-8 w-8 text-white" />
          </div>
          <h2 className="mt-6 text-3xl font-bold tracking-tight text-gray-900">
            NeuralERP Agent
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Tenant Login
          </p>
        </div>

        {/* Tenant Login Form */}
        <div className="rounded-lg bg-white px-8 py-10 shadow-md">
          <TenantLoginForm />
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-gray-500">
          © 2025 NeuralERP Agent. All rights reserved.
        </p>
      </div>
    </div>
  );
}
