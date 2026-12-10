# Proposal

## Why

Hoje fechar a janela encerra o app e a escuta, então ela precisa ficar aberta o dia todo. O app deve viver na bandeja do Windows, perto do relógio, e aparecer só quando for chamado.

## What Changes

- Ícone do patinho na bandeja, com a contagem de hoje e o estado da escuta.
- Menu: pausar/retomar, testar alerta, abrir painel e sair.
- Fechar a janela passa a escondê-la; só "Sair" encerra o app.
- A janela vira o "painel": aparece sozinha apenas quando falta o consentimento.
- "Testar alerta" sai do painel e passa para o menu da bandeja, como previsto em `sneeze-alert`.
- Uma única instância do app por vez.

Fora do escopo: iniciar com o Windows e instalador (próxima etapa), notificações, histórico.

## Capabilities

### New Capabilities
- `system-tray`: presença na bandeja, menu, ciclo de vida da janela e instância única.

### Modified Capabilities
- (nenhuma spec principal ainda; as etapas anteriores não foram arquivadas)

## Impact

- Asset novo: ícone `.ico` em `resources/icons/`, derivado do GIF do patinho.
- Sem dependências novas e sem rede.
