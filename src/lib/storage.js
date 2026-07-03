export const ALARMS_KEY = 'wakelab.alarms'
export const SETTINGS_KEY = 'wakelab.settings'
export const HISTORY_KEY = 'wakelab.history'

export const defaultSettings = {
  theme: 'amoled',
  hourFormat: '24h',
  defaultSoundId: 'default',
  fadeDuration: 30,
}

export function load(key, fallback) {
  try {
    const value = localStorage.getItem(key)
    return value ? JSON.parse(value) : fallback
  } catch { return fallback }
}

export function save(key, value) {
  localStorage.setItem(key, JSON.stringify(value))
}

export function makeId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}
