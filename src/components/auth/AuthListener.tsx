'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';

export function AuthListener() {
    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
        const handleUnauthorized = () => {
            // Don't redirect if already on login page to avoid loops or unnecessary navigation
            if (pathname === '/login' || pathname === '/superadmin/login') {
                return;
            }

          
            router.push('/login');
        };

        window.addEventListener('auth:unauthorized', handleUnauthorized);

        return () => {
            window.removeEventListener('auth:unauthorized', handleUnauthorized);
        };
    }, [router, pathname]);

    return null;
}
