import React, { useMemo, useRef, useState } from 'react'
import { DotsThree, FileAudio, MagnifyingGlass, Pause, Play, Plus, Trash } from '@phosphor-icons/react'
import { Empty, Modal, PageHeader } from './Ui'

function Equalizer() {
  return <span className="equalizer" aria-hidden="true"><i/><i/><i/><i/></span>
}

export default function AudioLibrary({ sounds, onBack, onImport, onRename, onDelete, onPreview }) {
  const input = useRef(null)
  const [menu, setMenu] = useState(null)
  const [playing, setPlaying] = useState(null)
  const [query, setQuery] = useState('')
  const filteredSounds = useMemo(() => sounds.filter((sound) => sound.name.toLowerCase().includes(query.toLowerCase())), [sounds, query])

  return <main className="sub-screen animate-in">
    <PageHeader title="Biblioteca de áudios" onBack={onBack} action={<button aria-label="Importar áudios" className="icon-button accent" onClick={() => input.current?.click()}><Plus size={22} weight="light" /></button>}/>
    <input ref={input} hidden multiple type="file" accept=".mp3,.wav,.ogg,.m4a,audio/mpeg,audio/wav,audio/ogg,audio/mp4" onChange={(event) => onImport([...event.target.files])}/>
    <div className="page-copy"><p>Seus sons vivem neste dispositivo e continuam disponíveis offline.</p></div>
    <label className="sound-search"><MagnifyingGlass size={18} weight="light" /><input aria-label="Buscar na biblioteca" value={query} onChange={(event) => setQuery(event.target.value)} type="search" placeholder="Buscar na biblioteca" /></label>
    <div className="sound-list">{filteredSounds.length === 0 ? <Empty icon={FileAudio} title={query ? 'Nenhum áudio encontrado' : 'Sua biblioteca está vazia'} text={query ? 'Tente buscar por outro nome.' : 'Importe MP3, WAV, OGG ou M4A para personalizar seus alarmes.'}/> : filteredSounds.map((sound) => <div className="sound-row" key={sound.id}>
      <button aria-label={playing === sound.id ? `Pausar ${sound.name}` : `Ouvir ${sound.name}`} className={`play-button ${playing === sound.id ? 'playing' : ''}`} onClick={async () => { if (playing === sound.id) { onPreview(null); setPlaying(null) } else { await onPreview(sound); setPlaying(sound.id) } }}>{playing === sound.id ? <Pause size={17} weight="fill" /> : <Play size={17} weight="fill" />}</button>
      <div className="sound-copy"><strong>{sound.name}</strong><span>{(sound.blob.size / 1024 / 1024).toFixed(1)} MB · {sound.type.split('/')[1]?.toUpperCase()}</span></div>
      {playing === sound.id && <Equalizer />}
      <button aria-label={`Opções de ${sound.name}`} className="icon-button" onClick={() => setMenu(sound)}><DotsThree size={23} weight="bold" /></button>
    </div>)}</div>
    {menu && <Modal title={menu.name} onClose={() => setMenu(null)}><button className="menu-action" onClick={() => { const name = prompt('Novo nome do áudio:', menu.name); if (name?.trim()) onRename(menu, name.trim()); setMenu(null) }}>Renomear</button><button className="menu-action danger-text" onClick={() => { onDelete(menu.id); setMenu(null) }}><Trash size={18} weight="light" /> Excluir áudio</button></Modal>}
  </main>
}
