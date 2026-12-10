// Vérifie avant un déploiement que les CV et tous les visuels des projets sont présents.
import { existsSync } from 'node:fs'
import { projects } from '../src/data/projects.js'

const required = ['public/cv/CV_David_Bazare_FR.pdf', 'public/cv/CV_David_Bazare_EN.pdf']
for (const p of projects) {
  if (!p.visuals?.length && !p.diagram) { console.error('✗ SANS VISUEL :', p.id); process.exit(1) }
  for (const v of p.visuals || []) for (const src of typeof v.src === 'string' ? [v.src] : Object.values(v.src)) required.push('public' + src)
}
const missing = required.filter((f) => !existsSync(f))
for (const f of missing) console.error('✗ MANQUANT :', f, '(ajoutez le PNG dans source-images/ puis `npm run images`)')
if (missing.length) process.exit(1)
console.log(`✓ ${required.length} fichiers requis présents`)
