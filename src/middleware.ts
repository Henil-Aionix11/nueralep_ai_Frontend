import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const superadminToken = request.cookies.get('auth_token')?.value;
  const tenantToken = request.cookies.get('tenant_token')?.value;
  const { pathname } = request.nextUrl;



  // Public routes
  const publicRoutes = ['/login', '/superadmin/login'];
  const isPublicRoute = publicRoutes.some((route) => pathname.startsWith(route));

  // Superadmin routes
  if (pathname.startsWith('/dashboard')) {
    if (!superadminToken) {
    
      return NextResponse.redirect(new URL('/superadmin/login', request.url));
    }
  }

  // Tenant routes
  if (pathname.startsWith('/tenant')) {
    if (!tenantToken) {
     
      return NextResponse.redirect(new URL('/login', request.url));
    }
  }

  // If authenticated and trying to access login pages, redirect to respective dashboard
  if (pathname === '/login' && tenantToken) {
    
    return NextResponse.redirect(new URL('/tenant/chat', request.url));
  }

  if (pathname === '/superadmin/login' && superadminToken) {
  
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
