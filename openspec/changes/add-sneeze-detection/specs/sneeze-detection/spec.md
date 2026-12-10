# Spec Delta

## Purpose

Detectar espirros pelo microfone com o consentimento de quem usa o computador, sem gravar nem transmitir áudio.

## ADDED Requirements

### Requirement: Consentimento
O app MUST NOT abrir o microfone antes de a usuária aceitar a tela de consentimento, que explica que o microfone fica ligado enquanto o app escuta e que nada é gravado nem enviado. A escolha SHALL ser lembrada.

#### Scenario: Primeiro uso
- **WHEN** o app é aberto pela primeira vez
- **THEN** a tela de consentimento aparece e o microfone não é aberto

#### Scenario: Recusa
- **WHEN** a usuária recusa
- **THEN** o microfone não é aberto, os botões de teste e simulação continuam funcionando e é possível aceitar depois

#### Scenario: Reabertura após aceitar
- **GIVEN** a usuária já aceitou
- **WHEN** o app é reaberto
- **THEN** a escuta começa sem perguntar de novo

### Requirement: Detecção de espirro
Quando a pontuação de espirro atingir o limiar, o sistema SHALL registrar um espirro e exibir o alerta. Novas pontuações acima do limiar nos 2 s seguintes à última contagem MUST NOT contar.

#### Scenario: Um espirro, várias janelas de áudio
- **WHEN** um espirro eleva a pontuação em duas janelas seguidas
- **THEN** a contagem do dia sobe exatamente 1

#### Scenario: Espirros separados
- **WHEN** dois espirros acontecem com 3 s de intervalo
- **THEN** a contagem do dia sobe 2

#### Scenario: Som abaixo do limiar
- **WHEN** a pontuação de espirro fica abaixo do limiar
- **THEN** nada é contado

### Requirement: Controle da escuta
A janela de controle SHALL mostrar se o app está escutando, pausado ou sem microfone, e permitir pausar e retomar. Pausar MUST liberar o microfone.

#### Scenario: Pausar
- **GIVEN** o app está escutando
- **WHEN** a usuária pausa
- **THEN** o indicador de microfone do Windows apaga e nenhum espirro é contado

#### Scenario: Microfone indisponível
- **GIVEN** não há microfone ou o Windows bloqueia o acesso
- **WHEN** o app tenta escutar
- **THEN** a janela mostra que está sem microfone, o app continua aberto e é possível tentar de novo

### Requirement: Privacidade do áudio
O áudio MUST NOT ser gravado em disco nem enviado pela rede. Só a pontuação numérica SHALL sair da janela que captura o áudio.

#### Scenario: Funciona sem rede
- **GIVEN** o computador está sem rede
- **WHEN** a usuária espirra
- **THEN** o espirro é detectado e contado
