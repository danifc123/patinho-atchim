# Patinho Atchim

App desktop para Windows que conta os espirros de uma pessoa pelo microfone e mostra um alerta divertido (patinho em pixel art) a cada espirro. Todo o áudio é processado localmente, nada é gravado nem enviado pela rede.

## Comandos

| Comando | O que faz |
|---|---|
| `npm test` | **Suíte completa** (Vitest). Roda sem setup manual. |
| `npm run lint` | ESLint com regras que usam tipos (typescript-eslint) |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run build` | Bundle com esbuild em `dist/` |
| `npm start` | Build + abre o app no Electron |

## Arquitetura

App Electron + TypeScript, uma stack só. Camadas:

- `src/domain/`: lógica pura (limiar, cooldown, contagem, frases, ciclo de vida do alerta). **Não importa Electron, DOM nem Node I/O.** Relógio e aleatoriedade entram por parâmetro.
- `src/main/`: processo principal (janelas, bandeja, IPC). Usa `domain/`.
- `src/main/store/`: repository da persistência local (JSON em `userData`). Único lugar com I/O de disco.
- `src/shared/`: contratos entre processos (nomes de canais IPC, tipos das APIs expostas). Só tipos e constantes.
- `src/preload/`: `contextBridge` com a API mínima que cada janela precisa (sandbox: só pode importar `electron`; o resto é empacotado no bundle).
- `src/renderer/`: páginas (alerta, detector, debug, consentimento). Pode importar `domain/`; nunca `main/`.
- `tests/`: testes Vitest; espelham `src/`.
- `resources/`: assets empacotados (modelo, wasm, GIF, ícones, fonte).

Regra de dependência: `renderer`, `preload` e `main` → `shared` e `domain`; `shared` → `domain` (só tipos); `domain` → nada. Janelas sempre com `contextIsolation`, `sandbox` e CSP restrita.

## Specs

OpenSpec em `openspec/` (fluxo `/opsx:propose` → `/opsx:apply` → `/opsx:archive`), artefatos em pt-BR.

## Gotchas

- `typescript-eslint` 8.74 aceita TypeScript `>=4.8.4 <6.1.0`: o TypeScript está fixo em 6.0.3. Não suba para 7.x sem conferir a compatibilidade.
- O npm desta máquina usa `allowScripts`: o `postinstall` do esbuild não roda, e não precisa (ele usa o binário opcional `@esbuild/win32-x64`). O Electron baixa o binário na primeira execução.
- Para depurar as páginas sem DevTools aberto: `.\node_modules\electron\dist\electron.exe . --remote-debugging-port=9333` e conecte pelo `http://127.0.0.1:9333/json`. O `Runtime.evaluate` do DevTools escapa da CSP (o `eval` passa); para testar a CSP, injete um `<script>` inline.
- No Windows PowerShell 5.1, `Set-Content -Encoding utf8` grava BOM e CRLF; para editar arquivos do repo, use outro caminho.
- `@mediapipe/tasks-audio` tem envio de estatísticas embutido; quem o barra é a CSP do detector e o bloqueio de rede em `security.ts`. Não afrouxe nenhum dos dois.
- Para testar a escuta sem microfone: `--use-fake-device-for-media-stream --use-file-for-fake-audio-capture=<wav>`.
- O GIF ainda está na raiz do repo; o build copia para `dist/renderer/assets/`.
- O GIF do patinho desenha cada pixel da arte como um bloco de 6×6 px (arte original de 78×72). Escalas que não dividem 6 deixam os pixels com larguras desiguais.
