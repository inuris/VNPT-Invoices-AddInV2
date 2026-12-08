// Bản sao code Cloudflare Worker ký license (deploy trên dashboard Cloudflare).
// Secret nằm ở Worker env (API_SECRET, PRIVATE_KEY), KHÔNG ghi vào file này.
// Mỗi lần sửa Worker phải cập nhật file này và push.
export default {
  async fetch(request, env) {
    if (request.method !== 'POST') {
      return new Response('Method not allowed', { status: 405 });
    }
    if (request.headers.get('X-Api-Key') !== env.API_SECRET) {
      return new Response(JSON.stringify({ ok: false, error: 'unauthorized' }), { status: 401 });
    }

    let body;
    try { body = await request.json(); }
    catch (e) { return new Response(JSON.stringify({ ok: false, error: 'invalid json' }), { status: 400 }); }

    const mst = String(body.mst || '').trim();
    if (!mst) return new Response(JSON.stringify({ ok: false, error: 'missing mst' }), { status: 400 });
    const exp = String(body.exp || '').trim(); // '' = vĩnh viễn

    const jwk = JSON.parse(env.PRIVATE_KEY);
    const key = await crypto.subtle.importKey('jwk', jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);

    const ALLOWED_FEATURES = ['report'];
    const features = Array.isArray(body.features)
      ? ALLOWED_FEATURES.filter(f => body.features.includes(f))
      : [];

    const payload = { msts: [mst] };
    if (exp) payload.exp = exp;
    if (features.length) payload.features = features;
    const data = new TextEncoder().encode(JSON.stringify(payload));
    const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, data);

    const b64u = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    const license = b64u(data) + '.' + b64u(sig);

    return new Response(JSON.stringify({ ok: true, license }), { headers: { 'Content-Type': 'application/json' } });
  }
};
