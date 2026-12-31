const NOT_FOUND_PAGE = "/404";

export default {
  async fetch(request, env) {
    const response = await env.ASSETS.fetch(request);
    const url = new URL(request.url);
    const accept = request.headers.get("Accept") || "";
    const looksLikePage =
      request.method === "GET" && accept.includes("text/html") && !/\.[a-z0-9]+$/i.test(url.pathname);

    if (response.status === 404 && looksLikePage) {
      const page = await env.ASSETS.fetch(
        new Request(new URL(NOT_FOUND_PAGE, url).toString(), { headers: { Accept: "text/html" } })
      );
      if (page.ok) {
        return new Response(page.body, {
          status: 404,
          headers: { "Content-Type": "text/html; charset=utf-8" },
        });
      }
    }

    return response;
  },
};
