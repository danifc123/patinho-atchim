# Proposal

## Why

O app já conta e alerta, mas só quando alguém clica em "Simular espirro". Falta o que dá sentido a ele: ouvir o espirro pelo microfone, sem que nenhum áudio saia do computador ou seja gravado.

## What Changes

- Tela de consentimento antes do primeiro uso do microfone.
- Escuta contínua com classificação local; cada espirro detectado conta e mostra o alerta.
- Intervalo mínimo entre contagens, para um espirro não contar duas vezes.
- Na janela de controle: estado da escuta, pausar/retomar e a pontuação de espirro ao vivo, para calibrar.

Fora do escopo: bandeja, ajuste de sensibilidade pela interface, escolha de microfone, gravação de amostras.

## Capabilities

### New Capabilities
- `sneeze-detection`: consentimento, escuta, critério de detecção e privacidade do áudio.

### Modified Capabilities
- (nenhuma)

## Impact

- Dependência nova: `@mediapipe/tasks-audio` 1.3.0 (Apache-2.0, cerca de 49 MB descompactada; só o wasm necessário vai para o app).
- Asset novo versionado: modelo `yamnet.tflite` em `resources/` (baixado uma vez, no desenvolvimento).
- A política que nega todas as permissões passa a liberar áudio apenas para a janela do detector.
