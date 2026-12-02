import { getMedia } from '@/lib/media';

// uploaded photos never change once stored (a new upload gets a new id), so they can be cached for good
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const m = await getMedia((await params).id);
  if (!m) return new Response('Not found', { status: 404 });
  return new Response(new Uint8Array(m.body), {
    headers: { 'Content-Type': m.type, 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' },
  });
}
