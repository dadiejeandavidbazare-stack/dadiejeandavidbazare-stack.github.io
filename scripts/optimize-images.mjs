// Convertit toute image de /source-images en WebP optimisé dans /public/img (max 1600px de large).
import sharp from 'sharp'
import { readdirSync, mkdirSync } from 'node:fs'
import { parse } from 'node:path'
mkdirSync('public/img', { recursive: true })
for (const f of readdirSync('source-images').filter((f) => /\.(png|jpe?g|webp)$/i.test(f))) {
  const out = `public/img/${parse(f).name.toLowerCase()}.webp`
  const info = await sharp(`source-images/${f}`).resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 80 }).toFile(out)
  console.log(out, `${info.width}x${info.height}`, Math.round(info.size / 1024) + ' Ko')
}
