// Workers Static Assets can return the entire MP4 for a range request.
export default {
  async fetch(request, env) {
    const response = await env.ASSETS.fetch(request);
    const range = request.headers.get("Range")?.match(/^bytes=(\d*)-(\d*)$/i);
    if (
      request.method !== "GET" ||
      response.status !== 200 ||
      new URL(request.url).pathname !== "/setup.mp4" ||
      !range ||
      !(range[1] || range[2]) ||
      response.headers.has("Content-Encoding")
    )
      return response;
    const validator = request.headers.get("If-Range");
    if (
      validator &&
      validator !== response.headers.get("ETag") &&
      validator !== response.headers.get("Last-Modified")
    )
      return response;

    const bytes = await response.arrayBuffer();
    const size = bytes.byteLength;
    const start = range[1]
      ? Number(range[1])
      : Math.max(0, size - Number(range[2]));
    const end =
      range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
    const headers = new Headers(response.headers);
    headers.set("Accept-Ranges", "bytes");
    if (start > end) {
      headers.set("Content-Range", "bytes */" + size);
      headers.delete("Content-Length");
      return new Response(null, { status: 416, headers });
    }
    headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
    headers.set("Content-Length", String(end - start + 1));
    return new Response(new Uint8Array(bytes, start, end - start + 1), {
      status: 206,
      headers,
    });
  },
};
