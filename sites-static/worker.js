const sanitize = (path) => path.replaceAll("!", "_").replaceAll("%21", "_").replaceAll("$", "__D__").replaceAll("%24", "__D__");

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    let res;
    if (/[!$]|%21|%24/.test(url.pathname)) {
      url.pathname = sanitize(url.pathname);
      res = await env.ASSETS.fetch(new Request(url.toString(), request));
    } else {
      res = await env.ASSETS.fetch(request);
    }

    // Serve the branded 404 page for unknown pages instead of an empty body.
    const wantsHtml = (request.headers.get("accept") || "").includes("text/html");
    if (res.status === 404 && wantsHtml && request.method === "GET") {
      const notFound = await env.ASSETS.fetch(new Request(new URL("/404/", url.origin).toString(), request));
      if (notFound.ok) {
        return new Response(notFound.body, {
          status: 404,
          headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" },
        });
      }
    }
    return res;
  },
};
