export async function onRequest(context) {
  const { request, env } = context;

  if (!env.SUPABASE_URL) {
    return new Response("Missing SUPABASE_URL", { status: 500 });
  }

  const incoming = new URL(request.url);
  const base = new URL(env.SUPABASE_URL);
  const suffix = incoming.pathname.replace(/^\/sb(?=\/|$)/, "");
  const upstream = new URL(suffix + incoming.search, base);

  const headers = new Headers(request.headers);
  headers.delete("host");
  headers.delete("content-length");

  const init = {
    method: request.method,
    headers,
    redirect: "manual"
  };

  if (request.method !== "GET" && request.method !== "HEAD") {
    init.body = request.body;
  }

  try {
    const response = await fetch(upstream.toString(), init);
    const outHeaders = new Headers(response.headers);
    outHeaders.delete("content-length");
    outHeaders.set("Cache-Control", "no-store");

    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers: outHeaders
    });
  } catch (error) {
    return new Response("Supabase upstream request failed", { status: 502 });
  }
}۸
