let audio = null
let context = null
let oscillatorTimer = null
let fadeTimer = null
let objectUrl = null

function clear() {
  if (audio) { audio.pause(); audio.src = ''; audio = null }
  if (objectUrl) { URL.revokeObjectURL(objectUrl); objectUrl = null }
  if (oscillatorTimer) clearInterval(oscillatorTimer)
  if (fadeTimer) clearInterval(fadeTimer)
  oscillatorTimer = fadeTimer = null
  if (context) { context.close().catch(() => {}); context = null }
}

function playTone(volume = 0.8) {
  context = new (window.AudioContext || window.webkitAudioContext)()
  const chime = () => {
    const now = context.currentTime
    ;[440, 660].forEach((frequency, index) => {
      const osc = context.createOscillator()
      const gain = context.createGain()
      osc.frequency.value = frequency
      gain.gain.setValueAtTime(0, now + index * 0.15)
      gain.gain.linearRampToValueAtTime(volume * 0.15, now + index * 0.15 + 0.03)
      gain.gain.exponentialRampToValueAtTime(0.001, now + index * 0.15 + 0.7)
      osc.connect(gain).connect(context.destination)
      osc.start(now + index * 0.15); osc.stop(now + index * 0.15 + 0.72)
    })
  }
  chime(); oscillatorTimer = setInterval(chime, 1800)
}

export const audioEngine = {
  async play(sound, { volume = 80, fadeSeconds = 0 } = {}) {
    clear()
    const target = Math.max(0, Math.min(1, volume / 100))
    if (!sound?.blob) { playTone(target); return 'default' }
    objectUrl = URL.createObjectURL(sound.blob)
    audio = new Audio(objectUrl)
    audio.loop = true
    audio.volume = fadeSeconds ? 0.02 : target
    await audio.play()
    if (fadeSeconds) {
      const started = Date.now()
      fadeTimer = setInterval(() => {
        const progress = Math.min(1, (Date.now() - started) / (fadeSeconds * 1000))
        if (audio) audio.volume = Math.max(0.02, target * progress)
        if (progress >= 1) { clearInterval(fadeTimer); fadeTimer = null }
      }, 200)
    }
    return sound.name
  },
  stop: clear,
}
