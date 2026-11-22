// One origin for a page that composes more than one CAP server: cross-origin composition
// fails the $batch preflight, so manifests keep relative URIs and this fronts both processes
// on one port. The defaults are the documented Life OS topology (D-141, D-273) and name
// Project Tracker's routes; every value is overridable from the environment.
import http from "node:http";

const UPSTREAM_HOST = "127.0.0.1";
const BAD_GATEWAY = 502;

// Defaults are the documented topology; the overrides exist so a test can run
// the real script on ports nobody else is holding.
const ORIGIN_PORT = Number(process.env.ONE_ORIGIN_PORT ?? 4000);
// A comma-separated list: a module behind the prefix port serves its OData and its
// own UI5 files, and the shell can only mount a component whose files route there.
const PREFIXES = (process.env.ONE_ORIGIN_PREFIX ?? "/service/trackerSvcs,/project-view")
  .split(",")
  .map(prefix => prefix.trim())
  .filter(prefix => prefix.length > 0);
const PREFIX_PORT = Number(process.env.ONE_ORIGIN_PREFIX_PORT ?? 4005);
const DEFAULT_PORT = Number(process.env.ONE_ORIGIN_DEFAULT_PORT ?? 4004);

const server = http.createServer((request, response) => {
  const port = PREFIXES.some(prefix => request.url.startsWith(prefix))
    ? PREFIX_PORT
    : DEFAULT_PORT;
  const upstream = http.request(
    {
      host: UPSTREAM_HOST,
      port,
      path: request.url,
      method: request.method,
      headers: request.headers,
    },
    upstreamResponse => {
      response.writeHead(upstreamResponse.statusCode, upstreamResponse.headers);
      upstreamResponse.pipe(response);
    },
  );

  upstream.on("error", () => {
    response.writeHead(BAD_GATEWAY, { "content-type": "text/plain" });
    response.end(`One-origin proxy: no upstream answering on port ${port}.\n`);
  });

  request.pipe(upstream);
});

server.listen(ORIGIN_PORT, () => {
  process.stdout.write(
    `One origin on http://localhost:${ORIGIN_PORT} — ` +
      `${PREFIXES.join(", ")} to :${PREFIX_PORT}, everything else to :${DEFAULT_PORT}\n`,
  );
});
