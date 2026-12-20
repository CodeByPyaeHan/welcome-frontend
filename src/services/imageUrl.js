/**
 * The database may contain a development URL such as
 * `http://127.0.0.1:3000/images/b1.png`. That address only works on the
 * machine running the backend, so web clients rewrite it to the same origin
 * and Vite proxies `/images` to the backend during development.
 */
const LOOPBACK_HOSTS = new Set(["127.0.0.1", "localhost", "0.0.0.0"]);

export function imageUrl(path) {
  if (!path) return "";
  if (typeof path !== "string") return "";

  if (path.startsWith("blob:") || path.startsWith("data:")) return path;

  if (path.startsWith("/")) {
    return path;
  }

  if (!/^https?:\/\//i.test(path)) {
    return path;
  }

  try {
    const url = new URL(path);
    if (LOOPBACK_HOSTS.has(url.hostname)) {
      return `${url.pathname}${url.search}`;
    }
  } catch {
    return path;
  }

  return path;
}
