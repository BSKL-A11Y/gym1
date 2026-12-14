import 'server-only';
import { cookies } from 'next/headers';
import { createHmac, timingSafeEqual } from 'node:crypto';
function signature(value: string) { const secret = process.env.ADMIN_PASSWORD; if (!secret || secret.length < 12) throw new Error('ADMIN_PASSWORD 至少需要 12 个字符'); return createHmac('sha256', secret).update(value).digest('hex'); }
export function passwordValid(input: string) { const secret = process.env.ADMIN_PASSWORD; return !!secret && secret.length >= 12 && Buffer.byteLength(secret) === Buffer.byteLength(input) && timingSafeEqual(Buffer.from(secret), Buffer.from(input)); }
export async function authenticated() { try { const token = (await cookies()).get('gym_admin')?.value || ''; const [expiry, sig] = token.split('.'); if (!expiry || !sig || Number(expiry) < Date.now()) return false; const expected = signature(expiry); return sig.length === expected.length && timingSafeEqual(Buffer.from(sig), Buffer.from(expected)); } catch { return false; } }
export async function setAdminSession() { const expiry = String(Date.now() + 8 * 60 * 60 * 1000); (await cookies()).set('gym_admin', `${expiry}.${signature(expiry)}`, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict', path: '/', maxAge: 8 * 60 * 60 }); }
