import React from 'react'
import { Check, ClockCounterClockwise } from '@phosphor-icons/react'
import { Empty, PageHeader } from './Ui'

export default function HistoryScreen({ history, onBack }) {
  return <main className="sub-screen animate-in"><PageHeader title="Histórico" onBack={onBack}/><div className="history-list">{history.length === 0 ? <Empty icon={ClockCounterClockwise} title="Nenhum disparo ainda" text="Os alarmes encerrados vão aparecer aqui."/> : history.map((item) => <div className="history-row" key={item.id}><span><Check size={17} weight="bold" /></span><div><strong>{item.name}</strong><p>{new Date(item.firedAt).toLocaleString('pt-BR', { dateStyle: 'medium', timeStyle: 'short' })}</p></div><time>{item.time}</time></div>)}</div></main>
}
