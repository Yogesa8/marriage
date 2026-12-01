import react from '@vitejs/plugin-react'
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

/*
 * Automatic versions for the files in /public (photos, music, video, fonts):
 * every URL gets ?v=<fingerprint of the file's content>. Replace a file, build and upload:
 * its URL changes, so browsers fetch the new one. Unchanged files stay cached.
 */
function assetVersions() {
  const dir = fileURLToPath(new URL('./public/', import.meta.url))
  const versions = {}
  for (const name of readdirSync(dir, { recursive: true })) {
    if (!statSync(dir + name).isFile()) continue
    versions[name.replaceAll('\\', '/')] = createHash('md5').update(readFileSync(dir + name)).digest('hex').slice(0, 10)
  }

  /* adds the version to the /assets/... and /favicon.svg links written in CSS and index.html */
  const stamp = (code) =>
    code.replace(/\/(assets\/[\w./-]+\.\w+|favicon\.svg)(\?v=\w+)?/g, (link, file) =>
      versions[file] ? `/${file}?v=${versions[file]}` : link,
    )

  return {
    name: 'asset-versions',
    config: () => ({ define: { __ASSET_VERSIONS__: JSON.stringify(versions) } }),
    transform: {
      order: 'pre',
      handler: (code, id) => (/\.css(\?|$)/.test(id) ? { code: stamp(code), map: null } : null),
    },
    transformIndexHtml: { order: 'pre', handler: stamp },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), assetVersions()],
})
