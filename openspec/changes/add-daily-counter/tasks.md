# Tasks

## 1. Contagem (domain)

- [x] 1.1 Testes de `daily-count` (primeiro registro, soma no mesmo dia, virada do dia, chave em horário local); verificar que falham
- [x] 1.2 Implementar `daily-count`; verificar que passam

## 2. Persistência e serviço (main)

- [x] 2.1 Testes de integração do repository em pasta temporária (ida e volta, arquivo ausente, corrompido, formato errado); verificar que falham
- [x] 2.2 Implementar o repository; verificar que passam
- [x] 2.3 Testes de `SneezeCounter` (recarregar após reabrir, virada do dia, falha de gravação); verificar que falham
- [x] 2.4 Implementar `SneezeCounter`; verificar que passam

## 3. Botão "Simular espirro"

- [x] 3.1 Ligar IPC, preload, botão e `main.ts`; verificar `test`, `lint`, `typecheck` e `build`
- [x] 3.2 Verificar no app: o número sobe, se mantém ao reabrir e o teste não conta
