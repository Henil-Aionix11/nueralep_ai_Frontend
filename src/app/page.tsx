'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Spinner } from '@/components/ui/Spinner';

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    
    
    // Check superadmin token first
    const superadminToken = localStorage.getItem('auth_token');
    const tenantToken = localStorage.getItem('tenant_token');
    
   
    
    if (superadminToken) {
      
      router.push('/dashboard');
    } else if (tenantToken) {
      
      router.push('/tenant/chat');
    } else {
     
      router.push('/login');
    }
  }, [router]);

  return (
    <div className="flex min-h-screen items-center justify-center">
      <Spinner size="lg" />
    </div>
  );
}
