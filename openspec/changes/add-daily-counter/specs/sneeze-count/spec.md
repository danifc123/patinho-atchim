# Spec Delta

## Purpose

Saber quantos espirros aconteceram hoje.

## ADDED Requirements

### Requirement: Contagem do dia
Cada espirro registrado SHALL somar 1 à contagem do dia e exibir o alerta com o número resultante.

#### Scenario: Simulações seguidas
- **GIVEN** a contagem do dia é 0
- **WHEN** a usuária clica três vezes em "Simular espirro"
- **THEN** os alertas mostram, em ordem, os números 1, 2 e 3

#### Scenario: Teste depois de simular
- **GIVEN** a contagem do dia é 2
- **WHEN** a usuária clica em "Testar alerta"
- **THEN** o alerta mostra "Espirro nº 3 de hoje" e a contagem continua 2

### Requirement: Virada do dia
A contagem SHALL recomeçar do zero quando muda a data local do computador, inclusive com o app aberto.

#### Scenario: Primeiro espirro depois da meia-noite
- **GIVEN** a contagem de ontem é 7 e o app continua aberto
- **WHEN** um espirro é registrado hoje
- **THEN** o alerta mostra "Espirro nº 1 de hoje"

### Requirement: Persistência local
A contagem MUST sobreviver ao fechamento do app. Um arquivo ausente ou inválido MUST NOT impedir o app de funcionar; a contagem começa em 0.

#### Scenario: Reabrir no mesmo dia
- **GIVEN** a contagem do dia é 4 e o app é fechado
- **WHEN** o app é reaberto no mesmo dia e um espirro é registrado
- **THEN** o alerta mostra "Espirro nº 5 de hoje"

#### Scenario: Arquivo corrompido
- **GIVEN** o arquivo da contagem tem conteúdo inválido
- **WHEN** um espirro é registrado
- **THEN** o alerta mostra "Espirro nº 1 de hoje" e o arquivo é regravado válido

#### Scenario: Falha ao gravar
- **GIVEN** o arquivo não pode ser gravado
- **WHEN** espirros são registrados
- **THEN** a contagem continua correta enquanto o app estiver aberto e o erro é registrado no log
