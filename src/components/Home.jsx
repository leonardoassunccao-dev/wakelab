import React from 'react'
import { Alarm, Bell, CaretRight, ClockCounterClockwise, Plus } from '@phosphor-icons/react'
import { Switch } from './Ui'

const days = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S']
const fullDays = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb']

function nextAlarm(alarms, now) {
  let best = null
  for (let offset = 0; offset < 8; offset++) {
    const day = new Date(now)
    day.setDate(now.getDate() + offset)
    for (const alarm of alarms.filter((item) => item.enabled)) {
      if (alarm.days.length && !alarm.days.includes(day.getDay())) continue
      if (!alarm.days.length && offset > 0) continue
      const [hour, minute] = alarm.time.split(':').map(Number)
      const date = new Date(day)
      date.setHours(hour, minute, 0, 0)
      if (date > now && (!best || date < best.date)) best = { ...alarm, date }
    }
  }
  return best
}

export default function Home({ alarms, now, settings, onCreate, onEdit, onToggle, onHistory }) {
  const next = nextAlarm(alarms, now)
  const time = now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', hour12: settings.hourFormat === '12h' })
  const date = now.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })

  return <main className="home-screen animate-in">
    <div className="brand-row">
      <div className="brand">Wake<span>Lab</span></div>
      <button className="icon-button" onClick={onHistory} aria-label="Histórico"><ClockCounterClockwise size={21} weight="light" /></button>
    </div>

    <section className="clock-hero" aria-label={`Hora atual: ${time}`}>
      <img className="clock-orbit-art" src="/clock-orbit-v2.webp" alt="" aria-hidden="true" decoding="async" fetchPriority="high" />
      <div className="clock-core"><time className="live-time">{time}</time><div className="live-date">{date}</div></div>
    </section>

    <section className="next-section">
      <div className="section-label">Próxima órbita</div>
      {next ? <button className="next-alarm" onClick={() => onEdit(next)}>
        <div className="next-icon"><Bell size={24} weight="light" /></div>
        <div className="min-w-0 flex-1"><div className="next-time">{next.time}</div><div className="next-name">{next.name}</div><div className="next-meta">{next.days.length ? next.days.map((d) => fullDays[d]).join(' · ') : 'Uma vez'} · {next.date.toLocaleDateString('pt-BR', { weekday: 'short' })}</div></div>
        <CaretRight size={18} weight="light" className="text-slate-600" />
      </button> : <div className="next-alarm"><div className="next-icon"><Alarm size={24} weight="light" /></div><div><div className="next-name">Nenhum alarme ativo</div><div className="next-meta">Crie um alarme para começar</div></div></div>}
    </section>

    <section className="alarm-list">
      <div className="list-heading"><h2>Seus alarmes</h2><span>{alarms.length}</span></div>
      {alarms.length === 0 ? <div className="empty-inline">Nada por aqui ainda. Toque em + para criar seu primeiro alarme.</div> : alarms.map((alarm) => <div key={alarm.id} className={`alarm-card ${alarm.enabled ? '' : 'is-off'}`}>
        <button className="alarm-main" onClick={() => onEdit(alarm)} aria-label={`Editar ${alarm.name}, ${alarm.time}`}><div className="status-line"/><div className="alarm-time">{alarm.time}</div><div className="alarm-copy"><strong>{alarm.name}</strong><span>{alarm.days.length ? alarm.days.map((d) => days[d]).join('  ') : 'Uma vez'} · {alarm.volume}%</span></div></button>
        <Switch label={`${alarm.enabled ? 'Desativar' : 'Ativar'} ${alarm.name}`} checked={alarm.enabled} onChange={(enabled) => onToggle(alarm.id, enabled)}/>
      </div>)}
    </section>
    <button className="fab" onClick={onCreate} aria-label="Criar alarme"><Plus size={26} weight="light" /></button>
  </main>
}
