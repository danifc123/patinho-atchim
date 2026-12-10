# Spec Delta

## Purpose

Manter o app escutando sem ocupar a tela nem a barra de tarefas.

## ADDED Requirements

### Requirement: Ícone na bandeja
Enquanto o app estiver aberto, SHALL haver um ícone do patinho na bandeja. A dica do ícone e o menu SHALL mostrar a contagem de hoje e o estado da escuta atuais.

#### Scenario: Contagem atualizada
- **GIVEN** a contagem de hoje é 2
- **WHEN** um espirro é registrado
- **THEN** a dica e o menu passam a mostrar 3

#### Scenario: Virada do dia
- **GIVEN** a contagem de ontem é 5
- **WHEN** a usuária abre o menu hoje, sem ter espirrado
- **THEN** o menu mostra 0

### Requirement: Menu da bandeja
O menu SHALL oferecer pausar ou retomar a escuta, testar alerta, abrir painel e sair.

#### Scenario: Pausar pela bandeja
- **GIVEN** o app está escutando
- **WHEN** a usuária escolhe pausar
- **THEN** o microfone é liberado e o menu passa a oferecer retomar

#### Scenario: Sem consentimento
- **GIVEN** não há consentimento
- **WHEN** a usuária abre o menu
- **THEN** não há como ligar o microfone pelo menu; abrir o painel leva à explicação

#### Scenario: Sair
- **WHEN** a usuária escolhe sair
- **THEN** o app encerra, o ícone some e o microfone é liberado

### Requirement: Painel
Fechar o painel MUST NOT encerrar o app nem interromper a escuta. Na abertura do app, o painel SHALL aparecer somente se a usuária ainda não escolheu sobre o consentimento.

#### Scenario: Fechar a janela
- **GIVEN** o app está escutando
- **WHEN** a usuária fecha o painel
- **THEN** o painel some da barra de tarefas e os espirros continuam sendo contados

#### Scenario: Abertura depois de já ter escolhido
- **WHEN** o app é aberto
- **THEN** só o ícone da bandeja aparece

#### Scenario: Reabrir o painel
- **WHEN** a usuária clica no ícone da bandeja
- **THEN** o painel aparece com o estado atual da escuta

### Requirement: Instância única
Abrir o app já em execução MUST NOT criar outra instância; o painel da instância existente SHALL aparecer.

#### Scenario: Abrir duas vezes
- **GIVEN** o app está na bandeja
- **WHEN** a usuária o abre de novo
- **THEN** há um único ícone e o painel aparece
