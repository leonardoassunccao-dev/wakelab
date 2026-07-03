import React from 'react'
import { CaretLeft, X } from '@phosphor-icons/react'

export function Switch({ checked, onChange, label }) {
  return <button type="button" role="switch" aria-checked={checked} aria-label={label} onClick={(e) => { e.stopPropagation(); onChange(!checked) }} className={`switch ${checked ? 'switch-on' : ''}`}><span /></button>
}

export function PageHeader({ title, onBack, action }) {
  return <header className="page-header">
    <button className="icon-button" onClick={onBack} aria-label="Voltar"><CaretLeft size={22} weight="light" /></button>
    <h1>{title}</h1><div className="w-11 flex justify-end">{action}</div>
  </header>
}

export function Modal({ children, onClose, title }) {
  return <div className="modal-backdrop" role="dialog" aria-modal="true">
    <div className="modal-panel">
      <div className="flex items-center justify-between mb-6"><h2 className="text-xl font-semibold">{title}</h2><button aria-label="Fechar" className="icon-button" onClick={onClose}><X size={20} weight="light" /></button></div>
      {children}
    </div>
  </div>
}

export function Empty({ icon: Icon, title, text }) {
  return <div className="empty"><span><Icon size={25}/></span><h3>{title}</h3><p>{text}</p></div>
}
