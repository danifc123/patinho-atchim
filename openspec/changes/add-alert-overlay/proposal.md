# Proposal

## Why

O Patinho Atchim existe para celebrar, de forma engraçada, cada espirro de uma colega de trabalho, com um alerta na tela no estilo dos alertas de doação da Twitch. Antes de ligar o microfone, precisamos que o alerta em si exista, seja bonito e não atrapalhe o trabalho de quem está usando o computador (sem roubar foco, sem bloquear cliques). Esta é a etapa (a) do plano: o alerta, disparado por um botão de teste.

## What Changes

- Novo alerta visual na tela: o patinho (GIF pixel art) entra deslizando no canto inferior direito, mostra "ATCHIM! Espirro nº X de hoje" e uma frase engraçada, e some depois de um tempo fixo.
- O alerta não rouba o foco, não bloqueia cliques, fica acima das outras janelas e não aparece na barra de tarefas.
- Frases engraçadas escolhidas aleatoriamente dentro de uma faixa que depende do número do espirro.
- Uma janela de controle provisória com o botão "Testar alerta", para exercitar o alerta antes da detecção existir. Na etapa (c), o botão passa para o menu da bandeja.

## Capabilities

### New Capabilities
- `sneeze-alert`: exibição do alerta de espirro na tela (posição, animação, conteúdo, duração, comportamento não intrusivo, sobreposição de alertas e disparo de teste).
- `alert-phrases`: escolha da frase engraçada exibida no alerta, conforme a faixa da contagem do dia.

### Modified Capabilities
- (nenhuma; projeto novo, sem specs existentes)

## Impact

- Projeto novo: cria a estrutura do app Electron + TypeScript (processo principal, preload, renderer, `domain/`).
- Dependências novas (aprovadas no plano): `electron`, `typescript`, `esbuild`, `vitest`, `eslint`, `typescript-eslint`.
- Assets: `patinho_guarda_chuva.gif` (já na pasta; pixel art de 78×72 pixels de arte em blocos de 6 px, fundo transparente). Fonte pixel art: ver design.md, decisão 8.
- Não toca em microfone, rede nem disco nesta etapa.
