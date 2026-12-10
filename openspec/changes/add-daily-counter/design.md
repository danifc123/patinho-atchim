# Design

## Context

Hoje `src/main/main.ts` passa um `TODAY_COUNT = 0` fixo para `AlertController.showTest`. A motivação está em proposal.md e o comportamento em `specs/sneeze-count`.

## Decisions

1. **Regra pura em `src/domain/daily-count.ts`:** registro `{ day: "AAAA-MM-DD", count }`. A data entra por parâmetro e a chave usa o horário local, não UTC.
2. **Repository em `src/main/store/`:** lê, valida o formato e grava o JSON em `userData`. A gravação usa arquivo temporário + `rename`, para uma queda no meio não deixar o arquivo pela metade.
3. **`SneezeCounter` em `src/main/sneeze-counter.ts`**, sem importar Electron: carrega o registro na criação, expõe `todayCount()` e `register()`, mantém o valor em memória e grava a cada espirro. Relógio e repository chegam por parâmetro. É o ponto que a detecção vai chamar.
4. **Virada do dia sem timer:** a data é comparada a cada leitura ou registro.
5. **IPC:** canal `control:simulate-sneeze`, sem payload e aceito só da janela de controle, como o de teste.

## Risks / Trade-offs

- [Duas instâncias abertas sobrescrevem a contagem uma da outra] → a trava de instância única entra junto com a bandeja.
- [O botão de simular permite inflar a contagem] → é provisório; decidir na etapa da bandeja se ele fica.
