// Cała strona za hasłem. Hasło ustawia się w Cloudflare jako zmienną HASLO (typ: Secret).
// Bez ustawionego hasła strona nie pokazuje niczego.
const skrot = async t => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)));

export async function onRequest({ request, env, next }) {
  const nag = { 'Cache-Control': 'no-store', 'Content-Type': 'text/plain; charset=utf-8' };
  if (!env.HASLO) return new Response('Strona nie ma jeszcze ustawionego hasła.', { status: 503, headers: nag });
  const a = request.headers.get('Authorization') || '';
  if (a.startsWith('Basic ')) {
    try {
      const t = new TextDecoder().decode(Uint8Array.from(atob(a.slice(6)), c => c.charCodeAt(0)));
      const [x, y] = await Promise.all([skrot(t.slice(t.indexOf(':') + 1)), skrot(env.HASLO)]);
      let r = 0; for (let i = 0; i < x.length; i++) r |= x[i] ^ y[i];
      if (r === 0) {
        const w = await next(), o = new Response(w.body, w);
        o.headers.set('Cache-Control', 'private, no-cache'); o.headers.set('X-Robots-Tag', 'noindex');
        return o;
      }
    } catch { /* zły nagłówek = brak dostępu */ }
  }
  return new Response('Podaj hasło.', { status: 401, headers: { ...nag, 'WWW-Authenticate': 'Basic realm="Dom Azory", charset="UTF-8"' } });
}
