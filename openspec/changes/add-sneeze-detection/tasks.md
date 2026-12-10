# Tasks

## 1. Prova de viabilidade

- [x] 1.1 Conferir a licença do `yamnet.tflite`, baixar para `resources/` e instalar `@mediapipe/tasks-audio` 1.3.0
- [x] 1.2 Janela do detector carregando modelo e wasm locais e classificando um áudio sintético (fala sintética reconhecida como "Speech"); verificar no app, sem erro de CSP e com a rede bloqueada pelo app (computador não foi desconectado)

## 2. Regra de detecção (domain)

- [x] 2.1 Testes de limiar e intervalo com relógio fake; verificar que falham
- [x] 2.2 Implementar `sneeze-detector`; verificar que passam

## 3. Consentimento e permissão

- [x] 3.1 Testes do repository de consentimento e da regra de permissão; verificar que falham
- [x] 3.2 Implementar repository, política de permissão e página de consentimento; verificar que passam

## 4. Escuta

- [x] 4.1 Testes do janelamento do áudio; implementar a captura
- [x] 4.2 Ligar pontuação → detector → contador → alerta
- [x] 4.3 Estado, pausar/retomar e pontuação ao vivo na janela de controle; tratar microfone ausente

## 5. Verificação e calibração

- [x] 5.1 `test`, `lint`, `typecheck` e `build`
- [ ] 5.2 Roteiro manual com sons reais (espirro, tosse, risada, teclado, fala), ajustando o limiar e registrando os resultados
