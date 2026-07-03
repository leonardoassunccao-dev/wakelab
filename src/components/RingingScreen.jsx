import React from 'react'
import { Alarm, MusicNotes } from '@phosphor-icons/react'

export default function RingingScreen({ alarm, soundName, blocked, now, onStop, onEnableAudio }) {
  return <main className="ringing-screen">
    <div className="ringing-header"><Alarm size={19} weight="light" /><span>WakeLab</span><i>alarme ativo</i></div>
    <div className="ringing-content">
      <div className="ringing-time">{now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</div>
      <div className="alarm-orbit">
        <img className="ringing-field" src="/clock-orbit-v2.webp" alt="Sistema orbital luminoso do alarme" decoding="async" />
        <img className="ringing-energy" src="/alarm-orbit.webp" alt="" aria-hidden="true" decoding="async" />
        <div className="orbit-copy"><span>acorde agora</span><h1>{alarm.name}</h1></div>
      </div>
      <p className="sound-pill"><MusicNotes size={15} weight="light" />{soundName || 'Som padrão'}</p>
      {blocked && <button className="audio-blocked" onClick={onEnableAudio}>O navegador bloqueou o áudio. Toque para ativar.</button>}
      <button className="stop-button" onClick={onStop}>DESLIGAR</button>
      <small>Sem soneca. O alarme só encerra aqui.</small>
    </div>
  </main>
}
