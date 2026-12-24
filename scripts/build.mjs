import { build } from 'esbuild'
import { copyFile, mkdir } from 'node:fs/promises'
await mkdir('dist', { recursive: true })
await build({
  entryPoints: ['src/app.tsx'],
  outfile: 'dist/app.js',
  bundle: true,
  minify: true,
  format: 'esm',
  jsx: 'automatic',
  target: ['es2022'],
  loader: { '.woff2': 'dataurl' },
  logLevel: 'info',
  legalComments: 'inline',
})
for (const file of ['index.html', 'mark.svg']) await copyFile('src/' + file, 'dist/' + file)
await mkdir('dist/licenses', { recursive: true })
for (const pkg of [
  'react',
  'react-dom',
  'scheduler',
  'lucide-react',
  '@fontsource-variable/dm-sans',
  '@fontsource-variable/newsreader',
]) {
  await copyFile('node_modules/' + pkg + '/LICENSE', 'dist/licenses/' + pkg.split('/').at(-1) + '.txt')
}
