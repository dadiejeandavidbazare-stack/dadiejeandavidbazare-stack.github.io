// Vérifie que les fichiers fournis par David sont présents avant un déploiement.
import { existsSync } from 'node:fs'
const required = ['public/cv/CV_David_Bazare_FR.pdf', 'public/cv/CV_David_Bazare_EN.pdf']
const optional = ['public/img/relancecash.webp']
let bad = false
for (const f of required) if (!existsSync(f)) { console.error('✗ MANQUANT :', f); bad = true }
for (const f of optional) if (!existsSync(f)) console.warn('• optionnel absent :', f, '(couverture générée utilisée)')
if (bad) process.exit(1)
console.log('✓ assets requis présents')
