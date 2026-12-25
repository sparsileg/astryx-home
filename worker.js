// Serves each app's User Guide at its usual address from the app's
// GitHub releases, where its release build puts it, so the PDF is not
// committed here (astryx #480). GitHub sends release files as
// downloads; this sends it as a PDF, so the app's Help opens it in the
// browser. Every other path is a static file.
//
// astryx: its own user-guide release. kansha: its latest published
// release; a draft does not count.

const GUIDES = {
    '/astryx_assets/astryx-guide.pdf':
        'https://github.com/sparsileg/astryx/releases/download/user-guide/astryx-guide.pdf',
    '/kansha_assets/kansha-guide.pdf':
        'https://github.com/sparsileg/kansha/releases/latest/download/kansha-guide.pdf',
};
const CACHE_SECONDS = 600; // a new Guide shows within 10 minutes

export default {
    async fetch(request, env) {
        const { pathname } = new URL(request.url);
        const source = Object.hasOwn(GUIDES, pathname) ? GUIDES[pathname] : null;
        if (!source) {
            return env.ASSETS.fetch(request);
        }
        const upstream = await fetch(source, { cf: { cacheEverything: true, cacheTtl: CACHE_SECONDS } });
        if (!upstream.ok) {
            // A copy committed here, if there is one, until a release has the PDF.
            const copy = await env.ASSETS.fetch(request);
            if (copy.ok || copy.status === 304) return copy;
            return new Response('The User Guide is not available right now.', { status: 502 });
        }
        return new Response(request.method === 'HEAD' ? null : upstream.body, {
            headers: {
                'Content-Type': 'application/pdf',
                'Content-Disposition': `inline; filename="${pathname.split('/').pop()}"`,
                'Cache-Control': `public, max-age=${CACHE_SECONDS}`,
            },
        });
    },
};
