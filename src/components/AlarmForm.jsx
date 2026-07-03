import React, { useEffect, useState } from 'react'
import { BellRinging, CaretDown, MusicNotes, SpeakerHigh, Trash } from '@phosphor-icons/react'
import { PageHeader, Switch } from './Ui'

const dayNames = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S']

function TimeUnit({ label, value, max, onChange }) {
  return <label className="orbital-unit"><span>{label}</span><input aria-label={label} inputMode="numeric" type="number" min="0" max={max} value={value} onChange={(event) => onChange(event.target.value)} /></label>
}

export default function AlarmForm({ alarm, sounds, settings, onBack, onSave, onDelete, onTest, warning }) {
  const [form, setForm] = useState(alarm)
  useEffect(() => setForm(alarm), [alarm])
  const set = (key, value) => setForm((old) => ({ ...old, [key]: value }))
  const toggleDay = (day) => set('days', form.days.includes(day) ? form.days.filter((d) => d !== day) : [...form.days, day].sort())
  const [hour, minute] = form.time.split(':')
  const setTimePart = (part, raw, max) => {
    const value = String(Math.max(0, Math.min(max, Number(raw) || 0))).padStart(2, '0')
    set('time', part === 'hour' ? `${value}:${minute}` : `${hour}:${value}`)
  }

  return <main className="sub-screen animate-in">
    <PageHeader title={alarm.persisted ? 'Editar alarme' : 'Novo alarme'} onBack={onBack} action={alarm.persisted && <button aria-label="Excluir alarme" className="icon-button danger" onClick={() => onDelete(alarm.id)}><Trash size={20} weight="light" /></button>}/>
    <div className="form-wrap">
      <div className="orbital-picker" aria-label={`Horário selecionado: ${form.time}`}>
        <TimeUnit label="Hora" value={hour} max={23} onChange={(value) => setTimePart('hour', value, 23)} />
        <span className="time-separator">:</span>
        <TimeUnit label="Minuto" value={minute} max={59} onChange={(value) => setTimePart('minute', value, 59)} />
      </div>

      <div className="field-group"><label>Repetir</label><div className="days-row">{dayNames.map((day, index) => <button key={index} type="button" onClick={() => toggleDay(index)} className={form.days.includes(index) ? 'selected' : ''}>{day}</button>)}</div></div>

      <div className="panel-stack">
        <label className="input-row"><BellRinging size={19} weight="light" /><span>Nome</span><input maxLength="36" value={form.name} onChange={(event) => set('name', event.target.value)} placeholder="Nome do alarme"/></label>
        <label className="input-row audio-choice"><MusicNotes size={19} weight="light" /><span>Áudio</span><select value={form.soundId} onChange={(event) => set('soundId', event.target.value)}><option value="default">Som padrão</option>{sounds.map((sound) => <option key={sound.id} value={sound.id}>{sound.name}</option>)}</select><CaretDown size={16} weight="light" /></label>
        {warning && <p className="form-warning">O áudio escolhido não existe mais. O som padrão será usado.</p>}
        <div className="range-row"><div><SpeakerHigh size={19} weight="light" /><span>Volume</span></div><strong>{form.volume}%</strong><input aria-label="Volume do alarme" type="range" min="5" max="100" value={form.volume} onChange={(event) => set('volume', Number(event.target.value))}/></div>
        <div className="toggle-row"><div><strong>Aumento gradual</strong><span>{settings.fadeDuration ? `Durante ${settings.fadeDuration < 60 ? settings.fadeDuration + ' segundos' : settings.fadeDuration / 60 + ' min'}` : 'Desligado nas configurações'}</span></div><Switch label="Aumento gradual" checked={form.fadeIn} onChange={(value) => set('fadeIn', value)}/></div>
      </div>
      <button className="secondary-button" onClick={() => onTest(form)}><BellRinging size={18} weight="light" /> Testar alarme</button>
      <button className="primary-button" onClick={() => onSave(form)}>Salvar alarme</button>
    </div>
  </main>
}
