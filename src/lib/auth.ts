import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { SESSION_COOKIE, verifySession } from './session';

export async function isAdmin() {
  return verifySession((await cookies()).get(SESSION_COOKIE)?.value);
}

/** Every admin page and every admin action calls this: the proxy check alone is not enough, actions can be posted directly. */
export async function requireAdmin() {
  if (!(await isAdmin())) redirect('/admin/login');
}
