import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Alarm, Gear, MusicNotes } from '@phosphor-icons/react'
import Home from './components/Home'
import AlarmForm from './components/AlarmForm'
import AudioLibrary from './components/AudioLibrary'
import Settings from './components/Settings'
import HistoryScreen from './components/HistoryScreen'
import RingingScreen from './components/RingingScreen'
import { audioDb, blobToDataUrl, dataUrlToBlob } from './lib/audioDb'
import { audioEngine } from './lib/audioEngine'
import { ALARMS_KEY, defaultSettings, HISTORY_KEY, load, makeId, save, SETTINGS_KEY } from './lib/storage'

const seedAlarms = [
  { id: 'seed-1', time: '08:00', name: 'Começar o dia', days: [1,2,3,4,5], enabled: true, soundId: 'default', volume: 82, fadeIn: true },
  { id: 'seed-2', time: '18:45', name: 'Treino', days: [1,3,5], enabled: false, soundId: 'default', volume: 70, fadeIn: false },
]

const freshAlarm = () => ({ id: makeId(), time: '07:30', name: 'Novo alarme', days: [1,2,3,4,5], enabled: true, soundId: 'default', volume: 80, fadeIn: true, persisted: false })

export default function App() {
  const [alarms, setAlarms] = useState(() => load(ALARMS_KEY, seedAlarms))
  const [settings, setSettings] = useState(() => ({ ...defaultSettings, ...load(SETTINGS_KEY, {}) }))
  const [history, setHistory] = useState(() => load(HISTORY_KEY, []))
  const [sounds, setSounds] = useState([])
  const [screen, setScreen] = useState('home')
  const [editing, setEditing] = useState(null)
  const [now, setNow] = useState(new Date())
  const [ringing, setRinging] = useState(null)
  const [soundName, setSoundName] = useState('Som padrão')
  const [audioBlocked, setAudioBlocked] = useState(false)
  const lastTrigger = useRef(sessionStorage.getItem('wakelab.lastTrigger'))

  useEffect(() => { audioDb.list().then(setSounds).catch(console.error) }, [])
  useEffect(() => save(ALARMS_KEY, alarms), [alarms])
  useEffect(() => save(SETTINGS_KEY, settings), [settings])
  useEffect(() => save(HISTORY_KEY, history), [history])
  useEffect(() => { document.documentElement.dataset.theme = settings.theme }, [settings.theme])
  useEffect(() => { const id = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(id) }, [])

  const fireAlarm = async (alarm) => {
    setRinging(alarm); setAudioBlocked(false)
    const sound = alarm.soundId !== 'default' ? await audioDb.get(alarm.soundId).catch(() => null) : null
    if (alarm.soundId !== 'default' && !sound) setSoundName('Som padrão · áudio original indisponível')
    else setSoundName(sound?.name || 'Som padrão')
    try { await audioEngine.play(sound, { volume: alarm.volume, fadeSeconds: alarm.fadeIn ? settings.fadeDuration : 0 }) } catch { setAudioBlocked(true) }
    if ('vibrate' in navigator) navigator.vibrate([1000, 300, 1000, 300, 1000])
    if (Notification.permission === 'granted') new Notification(alarm.name, { body: 'O alarme está tocando. Abra o WakeLab para desligar.', icon: '/icons/icon-192.png', requireInteraction: true })
  }

  useEffect(() => {
    const stamp = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}-${now.getHours()}-${now.getMinutes()}`
    if (lastTrigger.current === stamp || ringing || now.getSeconds() > 5) return
    const due = alarms.find((alarm) => alarm.enabled && alarm.time === `${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}` && (!alarm.days.length || alarm.days.includes(now.getDay())))
    if (due) { lastTrigger.current = stamp; sessionStorage.setItem('wakelab.lastTrigger', stamp); fireAlarm(due) }
  }, [now, alarms, ringing])

  const selectAlarm = (alarm) => { setEditing({ ...alarm, persisted: true }); setScreen('edit') }
  const saveAlarm = (alarm) => { const clean = { ...alarm, name: alarm.name.trim() || 'Alarme', persisted: undefined }; setAlarms((old) => old.some((a) => a.id === alarm.id) ? old.map((a) => a.id === alarm.id ? clean : a) : [...old, clean]); setScreen('home') }
  const deleteAlarm = (id) => { if (confirm('Excluir este alarme?')) { setAlarms((old) => old.filter((a) => a.id !== id)); setScreen('home') } }
  const importSounds = async (files) => {
    const allowed = ['audio/mpeg','audio/wav','audio/x-wav','audio/ogg','audio/mp4','audio/x-m4a']
    for (const file of files) {
      const extension = file.name.split('.').pop()?.toLowerCase()
      if (!allowed.includes(file.type) && !['mp3','wav','ogg','m4a'].includes(extension)) continue
      await audioDb.put({ id: makeId(), name: file.name.replace(/\.[^.]+$/, ''), type: file.type || `audio/${extension}`, blob: file, createdAt: Date.now() })
    }
    setSounds(await audioDb.list())
  }
  const preview = async (sound) => { audioEngine.stop(); if (sound) await audioEngine.play(sound, { volume: 70 }) }
  const stopAlarm = () => { audioEngine.stop(); navigator.vibrate?.(0); if (!ringing.isTest) setHistory((old) => [{ id: makeId(), name: ringing.name, time: ringing.time, firedAt: new Date().toISOString() }, ...old].slice(0, 100)); setRinging(null); if (!ringing.isTest) setScreen('home') }
  const exportData = async () => {
    const audio = await Promise.all(sounds.map(async ({ blob, ...meta }) => ({ ...meta, data: await blobToDataUrl(blob) })))
    const blob = new Blob([JSON.stringify({ version: 1, alarms, settings, history, audio }, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = `wakelab-backup-${new Date().toISOString().slice(0,10)}.json`; a.click(); URL.revokeObjectURL(url)
  }
  const importData = async (file) => {
    if (!file) return
    try { const data = JSON.parse(await file.text()); if (!Array.isArray(data.alarms)) throw new Error(); setAlarms(data.alarms); setSettings({ ...defaultSettings, ...data.settings }); setHistory(data.history || []); for (const item of data.audio || []) { const { data: value, ...meta } = item; await audioDb.put({ ...meta, blob: dataUrlToBlob(value) }) } setSounds(await audioDb.list()); alert('Backup importado com sucesso.') } catch { alert('Não foi possível importar este arquivo.') }
  }

  const selectedSoundMissing = useMemo(() => editing?.soundId !== 'default' && !sounds.some((s) => s.id === editing?.soundId), [editing, sounds])
  if (ringing) return <RingingScreen alarm={ringing} soundName={soundName} blocked={audioBlocked} now={now} onStop={stopAlarm} onEnableAudio={() => fireAlarm(ringing)}/>

  return <div className="app-shell">
    <div className="app-content">
      {screen === 'home' && <Home alarms={alarms} now={now} settings={settings} onCreate={() => { setEditing(freshAlarm()); setScreen('edit') }} onEdit={selectAlarm} onToggle={(id, enabled) => setAlarms((old) => old.map((a) => a.id === id ? { ...a, enabled } : a))} onHistory={() => setScreen('history')}/>} 
      {screen === 'edit' && <AlarmForm alarm={editing} sounds={sounds} settings={settings} warning={selectedSoundMissing} onBack={() => { audioEngine.stop(); setScreen('home') }} onSave={saveAlarm} onDelete={deleteAlarm} onTest={(alarm) => fireAlarm({ ...alarm, isTest: true })}/>} 
      {screen === 'audio' && <AudioLibrary sounds={sounds} onBack={() => { preview(null); setScreen('home') }} onImport={importSounds} onPreview={preview} onRename={async (sound, name) => { await audioDb.put({ ...sound, name }); setSounds(await audioDb.list()) }} onDelete={async (id) => { await audioDb.remove(id); setSounds(await audioDb.list()) }}/>} 
      {screen === 'settings' && <Settings settings={settings} onBack={() => setScreen('home')} onChange={(change) => setSettings((old) => ({ ...old, ...change }))} onNotify={() => Notification.requestPermission()} onExport={exportData} onImport={importData}/>} 
      {screen === 'history' && <HistoryScreen history={history} onBack={() => setScreen('home')}/>} 
    </div>
    {screen === 'home' && <nav className="bottom-nav"><button className="active"><Alarm weight="light" /><span>Alarmes</span></button><button onClick={() => setScreen('audio')}><MusicNotes weight="light" /><span>Áudios</span></button><button onClick={() => setScreen('settings')}><Gear weight="light" /><span>Ajustes</span></button></nav>}
  </div>
}
