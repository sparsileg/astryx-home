// Serves the Astryx User Guide at its usual address from the user-guide
// release on GitHub, where Astryx's release build puts it, so the PDF is
// never committed here (astryx #480). GitHub sends release files as
// downloads; this sends it as a PDF, so the app's Help opens it in the
// browser. Every other path is a static file.

const GUIDE_PATH = '/astryx_assets/astryx-guide.pdf';
const GUIDE_SOURCE = 'https://github.com/sparsileg/astryx/releases/download/user-guide/astryx-guide.pdf';
const CACHE_SECONDS = 600; // a new Guide shows within 10 minutes

export default {
    async fetch(request, env) {
        const url = new URL(request.url);
        if (url.pathname !== GUIDE_PATH) {
            return env.ASSETS.fetch(request);
        }
        const upstream = await fetch(GUIDE_SOURCE, { cf: { cacheEverything: true, cacheTtl: CACHE_SECONDS } });
        if (!upstream.ok) {
            return new Response('The User Guide is not available right now.', { status: 502 });
        }
        return new Response(request.method === 'HEAD' ? null : upstream.body, {
            headers: {
                'Content-Type': 'application/pdf',
                'Content-Disposition': 'inline; filename="astryx-guide.pdf"',
                'Cache-Control': `public, max-age=${CACHE_SECONDS}`,
            },
        });
    },
};
