import React, { useRef } from 'react'
import { Bell, CaretDown, DownloadSimple, ShieldCheck, UploadSimple } from '@phosphor-icons/react'
import { PageHeader } from './Ui'

export default function Settings({ settings, onChange, onBack, onNotify, onExport, onImport }) {
  const input = useRef(null)
  return <main className="sub-screen animate-in">
    <PageHeader title="Ajustes" onBack={onBack}/><div className="settings-wrap">
      <button className="permission-card" onClick={onNotify}><span><Bell size={21} weight="light" /></span><div><strong>Permissão de notificações</strong><p>{Notification.permission === 'granted' ? 'Notificações permitidas' : 'Toque para configurar'}</p></div></button>
      <div className="notice"><ShieldCheck size={19} weight="light" /><p>Para maior confiabilidade, mantenha o WakeLab instalado como PWA e aberto em segundo plano.</p></div>
      <div className="settings-group"><h2>Alarme</h2>
        <label className="select-row"><div><strong>Aumento gradual</strong><span>Duração padrão</span></div><select value={settings.fadeDuration} onChange={(e) => onChange({ fadeDuration: Number(e.target.value) })}><option value="0">Desligado</option><option value="10">10 segundos</option><option value="30">30 segundos</option><option value="60">1 minuto</option><option value="120">2 minutos</option></select><CaretDown size={17} weight="light" /></label>
      </div>
      <div className="settings-group"><h2>Aparência</h2>
        <label className="select-row"><div><strong>Tema</strong><span>Visual do aplicativo</span></div><select value={settings.theme} onChange={(e) => onChange({ theme: e.target.value })}><option value="dark">Dark</option><option value="amoled">AMOLED</option></select><CaretDown size={17} weight="light" /></label>
        <label className="select-row"><div><strong>Formato de hora</strong><span>Exibição do relógio</span></div><select value={settings.hourFormat} onChange={(e) => onChange({ hourFormat: e.target.value })}><option value="24h">24 horas</option><option value="12h">12 horas</option></select><CaretDown size={17} weight="light" /></label>
      </div>
      <div className="settings-group"><h2>Dados</h2><button className="data-row" onClick={onExport}><DownloadSimple size={19} weight="light" /><div><strong>Exportar dados</strong><span>Alarmes, ajustes e áudios</span></div></button><button className="data-row" onClick={() => input.current?.click()}><UploadSimple size={19} weight="light" /><div><strong>Importar dados</strong><span>Restaurar um backup do WakeLab</span></div></button><input hidden ref={input} type="file" accept="application/json" onChange={(e) => onImport(e.target.files[0])}/></div>
      <div className="about">WakeLab 1.0 · Seus dados nunca saem deste dispositivo.</div>
    </div>
  </main>
}
