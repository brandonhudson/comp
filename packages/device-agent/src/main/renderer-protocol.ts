import { protocol } from 'electron';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

/**
 * Serves the packaged renderer from app://renderer/ instead of file://.
 *
 * The GrantFileProtocolExtraPrivileges fuse is off (scripts/electron-fuses.js),
 * so file:// can no longer read pages inside app.asar and the status window
 * loaded blank (ERR_FILE_NOT_FOUND). A privileged custom scheme is Electron's
 * recommended replacement: Node's fs still reads inside app.asar, and only
 * files under the renderer directory are served.
 */
export const RENDERER_SCHEME = 'app';
export const RENDERER_HOST = 'renderer';
export const RENDERER_INDEX_URL = `${RENDERER_SCHEME}://${RENDERER_HOST}/index.html`;

const CONTENT_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
};

export function contentTypeFor(filePath: string): string {
  return CONTENT_TYPES[path.extname(filePath).toLowerCase()] ?? 'application/octet-stream';
}

/**
 * Maps an app://renderer/... URL to a file inside rendererDir.
 * Returns null for other hosts, other schemes and any path that leaves rendererDir.
 */
export function resolveRendererPath(rendererDir: string, requestUrl: string): string | null {
  let url: URL;
  try {
    url = new URL(requestUrl);
  } catch {
    return null;
  }
  if (url.protocol !== `${RENDERER_SCHEME}:` || url.host !== RENDERER_HOST) return null;

  let relative: string;
  try {
    relative = decodeURIComponent(url.pathname);
  } catch {
    return null;
  }
  if (relative === '/' || relative === '') relative = '/index.html';

  const root = path.resolve(rendererDir);
  const resolved = path.resolve(root, `.${relative}`);
  if (resolved !== root && !resolved.startsWith(root + path.sep)) return null;
  return resolved;
}

/** Must run before app is ready. */
export function registerRendererScheme(): void {
  protocol.registerSchemesAsPrivileged([
    {
      scheme: RENDERER_SCHEME,
      privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true },
    },
  ]);
}

/** Must run after app is ready, before any window loads RENDERER_INDEX_URL. */
export function handleRendererProtocol(rendererDir: string): void {
  protocol.handle(RENDERER_SCHEME, async (request) => {
    const filePath = resolveRendererPath(rendererDir, request.url);
    if (!filePath) return new Response('Not found', { status: 404 });
    try {
      const body = await readFile(filePath);
      return new Response(body, { headers: { 'content-type': contentTypeFor(filePath) } });
    } catch {
      return new Response('Not found', { status: 404 });
    }
  });
}
