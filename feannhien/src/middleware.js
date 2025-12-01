import { NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

// JWT_SECRET for Edge Runtime
// Development: Uses fallback (Edge Runtime can't read .env.local)
// Production: Set JWT_SECRET in hosting provider's env settings (Vercel, Railway, etc.)
const getJwtSecret = () => {
  // Check if env variable is available (production)
  if (process.env.JWT_SECRET) {
    return process.env.JWT_SECRET;
  }
  
  // Development fallback - MUST match backend JWT_SECRET
  // This is safe because this file is NOT exposed to client
  if (process.env.NODE_ENV === 'development') {
    return 'Annhiengarden_888';
  }
  
  // Production without env set - throw error
  throw new Error('JWT_SECRET must be set in production environment!');
};

const secret = new TextEncoder().encode(getJwtSecret());

export async function middleware(request) {
  // Only apply to admin routes
  if (request.nextUrl.pathname.startsWith('/admin')) {
    const token = request.cookies.get('accessToken')?.value;

    if (!token) {
      return NextResponse.redirect(new URL('/login', request.url));
    }

    try {
      // Verify JWT token
      const { payload } = await jwtVerify(token, secret);
      
      // Add user info to headers for Server Components
      const requestHeaders = new Headers(request.headers);
      requestHeaders.set('x-user-id', String(payload.id));
      requestHeaders.set('x-user-role', String(payload.role));
      requestHeaders.set('x-auth-token', token);

      return NextResponse.next({
        request: {
          headers: requestHeaders,
        },
      });
    } catch (error) {
      // Invalid token, redirect to login
      return NextResponse.redirect(new URL('/login', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - login (login page)
     */
    '/((?!api|_next/static|_next/image|favicon.ico|login).*)',
    '/admin/:path*'
  ]
};
