import { NextResponse, type NextRequest } from 'next/server';
import { SESSION_COOKIE, verifySession } from './lib/session';

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // page URLs are lowercase: /Collections, /ABOUT etc. forward permanently to their lowercase address
  if (pathname !== pathname.toLowerCase()) {
    const url = req.nextUrl.clone();
    url.pathname = pathname.toLowerCase();
    return NextResponse.redirect(url, 308);
  }

  // the admin needs a valid session; pages and actions check again on their own
  if (pathname.startsWith('/admin') && pathname !== '/admin/login' && !verifySession(req.cookies.get(SESSION_COOKIE)?.value)) {
    const url = req.nextUrl.clone();
    url.pathname = '/admin/login';
    url.search = `?next=${encodeURIComponent(pathname)}`;
    return NextResponse.redirect(url);
  }
}

// pages only: skip Next internals and files with an extension (images, icons, fonts)
export const config = { matcher: ['/((?!_next/|.*\\..*).*)'] };
