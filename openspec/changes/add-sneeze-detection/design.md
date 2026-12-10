# Design

## Context

Motivação em proposal.md, comportamento em `specs/sneeze-detection`. Já existem `SneezeCounter.register()` e `AlertController.showSneeze()`. Hoje `src/main/security.ts` nega todas as permissões.

## Decisions

1. **Modelo:** YAMNet via `@mediapipe/tasks-audio`. A classe "Sneeze" é o índice 44 do mapa de classes; a entrada é de 15600 amostras (0,975 s) a 16 kHz.
   - *Alternativa descartada:* treinar um modelo próprio, que exige amostras e tempo que não temos.
2. **Janela oculta `renderer/detector`:** `getUserMedia` + `AudioWorklet` acumulam janelas de 0,975 s com avanço de ~0,5 s (para o espirro não ficar partido), classificam e enviam só a pontuação e o estado por IPC. `backgroundThrottling: false`. Pausar destrói a janela, o que garante que o microfone é liberado.
3. **Regra pura em `src/domain/sneeze-detector.ts`:** limiar + intervalo de 2 s, relógio por parâmetro. Limiar inicial 0,3, a calibrar.
4. **Permissão:** libera só áudio, só para a janela do detector e só com consentimento registrado. Todo o resto continua negado.
5. **Consentimento:** seção da própria página de controle; a escolha vai para um JSON em `userData`, via `src/main/store/`.
6. **Calibração na própria janela de controle** (pontuação atual e maior dos últimos segundos), em vez de uma página de depuração separada.
7. **CSP:** só a página do detector ganha `'wasm-unsafe-eval'` e o acesso local necessário para carregar modelo e wasm.

## Risks / Trade-offs

- [A biblioteca tem envio de estatísticas de uso embutido (`odml.pa.googleapis.com`)] → bloqueado pela CSP do detector e pelo cancelamento de rede da sessão; verificado no app.
- [Carregar wasm e modelo em página `file://` com sandbox e CSP pode falhar] → a tarefa 1 prova isso antes de qualquer outra coisa. Plano B: protocolo próprio `app://` ou modelo entregue como buffer.
- [Falsos positivos (tosse, risada) ou espirros não detectados] → calibrar com sons reais; o limiar é uma constante única.
- [A pessoa pode não saber que o microfone está ligado] → consentimento explícito, estado visível e pausa.
- [Licença do modelo] → conferida: Apache-2.0 (revisão `fcd63e19`, SHA-256 `4d8b4a53…`).
