# Design

## Context

O projeto é novo: a pasta só tinha o `patinho_guarda_chuva.gif` (468×432 px, 16 quadros). A motivação está em proposal.md e o comportamento nas specs `sneeze-alert` e `alert-phrases`. A arquitetura aprovada separa o processo principal (`src/main`), o preload (`src/preload`), as páginas (`src/renderer`) e a lógica pura testável (`src/domain`).

## Goals / Non-Goals

**Goals:**
- Montar o esqueleto do app que as próximas etapas (detecção, bandeja, persistência, instalador) vão reaproveitar.
- Deixar a lógica de frases e a máquina de estados do alerta em `src/domain`, testável sem Electron.

**Non-Goals:**
- Microfone, classificação, cooldown, persistência, bandeja e instalador (etapas b, c e d).
- Contador real: nesta etapa o número vem de um contador em memória que só existe para o teste.

## Decisions

1. **Janela do alerta: uma `BrowserWindow` criada uma vez e reaproveitada**, com `transparent: true`, `frame: false`, `focusable: false`, `alwaysOnTop` no nível `screen-saver`, `setIgnoreMouseEvents(true)` e exibição por `showInactive()`. Verificado na doc do Electron (Context7):
   - no Windows, `focusable: false` já implica `skipTaskbar: true`;
   - `transparent` exige janela sem moldura;
   - níveis de `pop-up-menu` para cima ficam acima da barra de tarefas;
   - `showInactive()` mostra a janela sem dar foco.
   - `type: "toolbar"` liga `WS_EX_TOOLWINDOW` (verificado no estilo da janela). Sem ele, o alerta só tinha `WS_EX_NOACTIVATE`, que não garante ficar fora do Alt+Tab; com ele, o Windows mantém a janela fora da barra de tarefas e do Alt+Tab (verificado no seletor Ctrl+Alt+Tab).
   - *Alternativa descartada:* criar uma janela por alerta. É mais lento (cada criação carrega a página) e arrisca piscar na tela.
2. **Animação em CSS dentro da janela**, que já fica parada no canto. Mover a janela pelo processo principal com `setBounds` em laço é mais pesado e pode tremer em telas com escala de DPI.
3. **Pixel art:** `image-rendering: pixelated` no `<img>` do GIF, exibido a 234×216 px. O GIF original (468×432) desenha cada pixel da arte como um bloco de 6×6 px (medido), então 0,5× dá blocos exatos de 3×3 px. Escalas que não dividem 6 (ex.: 0,4×) deixariam os "pixels" com larguras desiguais. Em escala de exibição do Windows diferente de 100%, o tamanho físico muda; a nitidez é verificada em 100% e 150%.
4. **Máquina de estados do alerta em `src/domain/alert-lifecycle.ts`** (oculto → entrando → visível → saindo → oculto). Ela recebe o tempo por parâmetro, para o teste usar relógio fake. A política de "novo alerta durante um alerta visível" fica aqui e é testada.
5. **Frases em `src/domain/phrases.ts`:** função pura `pickPhrase(sneezeNumber, previousPhrase, random)`. O gerador aleatório é injetado para o teste ser determinístico.
6. **Segurança das janelas:** `contextIsolation: true`, `sandbox: true`, `nodeIntegration: false`, CSP `default-src 'none'` liberando só `'self'` para script, estilo, imagem e fonte, navegação e `window.open` bloqueados. O preload do alerta expõe só `patinhoAlert.onView(callback)`; o da janela de controle, só `patinhoControl.triggerTestAlert()`, sem argumentos. O processo principal aceita o disparo de teste só se vier da janela de controle. Também negamos todos os pedidos de permissão (o microfone será liberado de forma explícita na etapa b) e cancelamos qualquer requisição `http(s)`/`ws(s)`/`ftp` na sessão, como reforço da regra "nada sai pela rede".
9. **`AlertController` em `src/main/alert-controller.ts`**, sem importar Electron. Ele junta frases, máquina de estados e timers; relógio, timers e renderização chegam por parâmetro. Assim os cenários de duração, novo disparo e disparo de teste têm teste unitário com relógio fake. A janela do alerta só traduz a "view" (fase + conteúdo) em `showInactive`/`hide` e manda a fase para a página por IPC.
10. **Cálculo da posição** em `src/main/windows/alert-bounds.ts`, como função pura testada. A janela vai até a borda direita da área útil e a página recua o cartão 24 px, para a entrada começar na borda da tela e não 24 px antes dela.
7. **Build:** `esbuild` gera os bundles de main, preload e renderer; o `tsc --noEmit` checa os tipos. *Alternativa descartada:* electron-vite e Electron Forge, que trazem mais dependências que um app deste tamanho precisa.

8. **Fonte pixel art (aprovada):** Press Start 2P via pacote npm `@fontsource/press-start-2p` 5.3.0 (licença OFL-1.1, ~88 KB descompactado), copiada para o bundle. Assim ela fica versionada no lockfile e funciona offline, sem baixar arquivo solto da web. *Alternativa:* fonte do sistema (Consolas/Segoe UI) em negrito, sem dependência, mas sem cara de pixel art.

## Risks / Trade-offs

- [Transparência com DPI fracionário (125%, 150%) pode deixar bordas serrilhadas ou uma faixa opaca] → testar manualmente em 100% e 150%; se der problema, usar `backgroundColor: '#00000000'`.
- [Algum app em tela cheia exclusiva (jogos) pode ficar por cima do alerta] → aceito; o alvo é o uso no trabalho.
- [Pasta dentro do OneDrive sincronizaria `node_modules` e `dist`] → resolvido: projeto movido para `C:\dev\patinho-atchim`.
- [A verificação de "não rouba foco" e "clique atravessa" é manual: não há sensor automático simples para foco entre aplicativos] → roteiro de teste manual em tasks.md.
