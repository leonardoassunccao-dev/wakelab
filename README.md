# WakeLab

Despertador PWA premium, offline e sem soneca. O WakeLab funciona inteiramente no navegador: alarmes e ajustes ficam no `localStorage`, enquanto os arquivos de áudio são armazenados como blobs no IndexedDB.

## Executar

```bash
npm install
npm run dev
```

Para gerar a versão de produção:

```bash
npm run build
npm run preview
```

O diretório `dist/` pode ser publicado diretamente na Vercel. O projeto não exige variáveis de ambiente nem backend.

## Recursos

- criação, edição, exclusão e ativação de alarmes;
- repetição semanal, nome, áudio, volume e aumento gradual individuais;
- teste em tela cheia antes de salvar;
- importação múltipla de MP3, WAV, OGG e M4A;
- biblioteca offline com prévia, renomeação e exclusão;
- fallback para o som padrão quando um áudio deixa de existir;
- notificações, vibração, histórico e prevenção de disparos duplicados;
- backup completo em JSON, incluindo os áudios;
- manifest, ícones, service worker e shell offline.
- interface cósmica AMOLED com órbitas, partículas e animações otimizadas;
- seletor orbital de horário, busca de áudios e equalizador de prévia.

## Limitação da plataforma web

Navegadores móveis podem suspender PWAs fechadas ou sem atividade. Para maior confiabilidade, mantenha o WakeLab instalado como PWA e aberto em segundo plano. O app verifica alarmes enquanto está aberto e não oferece qualquer forma de soneca ou adiamento.
