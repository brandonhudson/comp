import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';

vi.mock('electron', () => ({ protocol: {} }));

import { contentTypeFor, RENDERER_INDEX_URL, resolveRendererPath } from './renderer-protocol';

const root = path.resolve('/app/dist/renderer');

describe('resolveRendererPath', () => {
  it('maps the index URL to index.html in the renderer directory', () => {
    expect(RENDERER_INDEX_URL).toBe('app://renderer/index.html');
    expect(resolveRendererPath(root, RENDERER_INDEX_URL)).toBe(path.join(root, 'index.html'));
  });

  it('maps the bare root and nested assets', () => {
    expect(resolveRendererPath(root, 'app://renderer/')).toBe(path.join(root, 'index.html'));
    expect(resolveRendererPath(root, 'app://renderer/assets/index-abc.js')).toBe(
      path.join(root, 'assets', 'index-abc.js'),
    );
  });

  it('refuses paths that leave the renderer directory', () => {
    // URL parsing collapses dot segments, so these stay inside the renderer directory.
    expect(resolveRendererPath(root, 'app://renderer/../main/index.js')).toBe(path.join(root, 'main', 'index.js'));
    expect(resolveRendererPath(root, 'app://renderer/%2e%2e/main/index.js')).toBe(path.join(root, 'main', 'index.js'));
    // Encoded slashes survive parsing and are refused after decoding.
    expect(resolveRendererPath(root, 'app://renderer/assets/%2e%2e%2f%2e%2e%2fsecret')).toBeNull();
  });

  it('refuses other hosts and schemes', () => {
    expect(resolveRendererPath(root, 'app://other/index.html')).toBeNull();
    expect(resolveRendererPath(root, 'file:///app/dist/renderer/index.html')).toBeNull();
    expect(resolveRendererPath(root, 'not a url')).toBeNull();
  });
});

describe('contentTypeFor', () => {
  it('returns the type the browser needs to run each file', () => {
    expect(contentTypeFor('index.html')).toBe('text/html; charset=utf-8');
    expect(contentTypeFor('assets/index-abc.js')).toBe('text/javascript; charset=utf-8');
    expect(contentTypeFor('assets/index.css')).toBe('text/css; charset=utf-8');
    expect(contentTypeFor('assets/font.woff2')).toBe('font/woff2');
    expect(contentTypeFor('blob.bin')).toBe('application/octet-stream');
  });
});
