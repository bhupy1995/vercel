import { NextResponse } from 'next/server';

// Gate everything except Next internals. This protects both the page and the
// /api/leads route, which returns lead data.
export const config = { matcher: ['/((?!_next|favicon.ico).*)'] };

export function middleware(req) {
  const user = process.env.DASHBOARD_USER;
  const pass = process.env.DASHBOARD_PASS;

  // If credentials aren't configured (e.g. local dev), don't block.
  // In production, ALWAYS set these env vars.
  if (!user || !pass) return NextResponse.next();

  const auth = req.headers.get('authorization');
  if (auth) {
    const [scheme, encoded] = auth.split(' ');
    if (scheme === 'Basic' && encoded) {
      const [u, p] = atob(encoded).split(':');
      if (u === user && p === pass) return NextResponse.next();
    }
  }

  return new NextResponse('Authentication required', {
    status: 401,
    headers: { 'WWW-Authenticate': 'Basic realm="Leads Dashboard"' },
  });
}
