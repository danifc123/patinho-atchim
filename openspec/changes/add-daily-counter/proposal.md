# Proposal

## Why

O alerta mostra sempre "Espirro nº 1 de hoje" porque ainda não existe contagem. Criar o contador antes da detecção permite exercitar o fluxo completo (contar, salvar, alertar) sem microfone, e deixa pronta a função que a detecção vai chamar.

## What Changes

- Contagem de espirros do dia, salva localmente, que sobrevive ao fechamento do app e recomeça do zero a cada dia.
- Botão "Simular espirro" na janela de controle: soma 1 e mostra o alerta com o novo número.
- "Testar alerta" continua sem contar e passa a mostrar contagem do dia + 1.

Fora do escopo: total acumulado, histórico por dia, zerar ou corrigir a contagem, microfone e bandeja.

## Capabilities

### New Capabilities
- `sneeze-count`: registro, persistência e virada diária da contagem de espirros.

### Modified Capabilities
- (nenhuma; o disparo de teste já é definido assim em `sneeze-alert`)

## Impact

- Primeiro acesso a disco do app: um arquivo JSON em `userData`, isolado em `src/main/store/`.
- Novo canal IPC sem payload e novo método na API da janela de controle.
- Sem dependências novas e sem rede.
