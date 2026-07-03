import sharp from 'sharp'
import { fileURLToPath } from 'node:url'

const source = fileURLToPath(new URL('./assets/wakelab-icon-master.png', import.meta.url))
const output = (name) => fileURLToPath(new URL(`../public/icons/${name}`, import.meta.url))

async function regular(size, name) {
  await sharp(source).resize(size, size, { fit: 'cover' }).png({ compressionLevel: 9 }).toFile(output(name))
}

async function maskable(size, name) {
  const artSize = Math.round(size * .82)
  const art = await sharp(source).resize(artSize, artSize, { fit: 'cover' }).png().toBuffer()
  await sharp({ create: { width: size, height: size, channels: 3, background: '#000000' } })
    .composite([{ input: art, gravity: 'centre' }])
    .png({ compressionLevel: 9 })
    .toFile(output(name))
}

await Promise.all([
  regular(32, 'favicon-32.png'),
  regular(180, 'apple-touch-icon.png'),
  regular(192, 'icon-192.png'),
  regular(512, 'icon-512.png'),
  maskable(192, 'icon-maskable-192.png'),
  maskable(512, 'icon-maskable-512.png'),
])

console.log('WakeLab install icons generated.')
