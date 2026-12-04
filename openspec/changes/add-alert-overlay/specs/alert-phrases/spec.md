# Spec Delta

## Purpose

Escolher a frase engraçada exibida em cada alerta de espirro, para que o tom das piadas acompanhe o número de espirros do dia.

## ADDED Requirements

### Requirement: Faixas de contagem
Cada frase SHALL pertencer a exatamente uma faixa de número de espirro do dia. As faixas são: 1; 2 a 3; 4 a 6; 7 a 9; 10 ou mais. Elas cobrem todos os inteiros a partir de 1, sem sobreposição nem lacuna.

#### Scenario: Número no início de uma faixa
- **WHEN** a frase é escolhida para o espirro nº 4
- **THEN** a frase escolhida pertence à faixa 4 a 6

#### Scenario: Número no fim de uma faixa
- **WHEN** a frase é escolhida para o espirro nº 9
- **THEN** a frase escolhida pertence à faixa 7 a 9

#### Scenario: Número acima da maior faixa
- **WHEN** a frase é escolhida para o espirro nº 250
- **THEN** a frase escolhida pertence à faixa "10 ou mais"

#### Scenario: Número inválido
- **WHEN** a escolha de frase recebe 0, um número negativo ou um número não inteiro
- **THEN** a escolha falha com erro que informa o valor recebido e o esperado (inteiro maior ou igual a 1)

### Requirement: Texto das frases
Cada faixa SHALL ter exatamente as 3 frases listadas nos cenários abaixo, e nenhuma frase SHALL passar de 60 caracteres.

#### Scenario: Frases da faixa 1
- **WHEN** a frase é escolhida para o espirro nº 1
- **THEN** ela é uma de: "Saúde! O patinho já abriu o guarda-chuva." · "Primeiro do dia! Aquecendo os motores." · "Atchim registrado com sucesso. Saúde!"

#### Scenario: Frases da faixa 2 a 3
- **WHEN** a frase é escolhida para o espirro nº 2 ou nº 3
- **THEN** ela é uma de: "De novo?! O patinho tá anotando tudo." · "Saúde em dobro pra você!" · "Isso foi um espirro ou um trovão?"

#### Scenario: Frases da faixa 4 a 6
- **WHEN** a frase é escolhida para um espirro de nº 4 a nº 6
- **THEN** ela é uma de: "Alguém abre a janela... ou fecha!" · "O patinho já pediu reforço de lencinho." · "A rinite está ganhando de lavada."

#### Scenario: Frases da faixa 7 a 9
- **WHEN** a frase é escolhida para um espirro de nº 7 a nº 9
- **THEN** ela é uma de: "Tá batendo o recorde do mês, hein?" · "O guarda-chuva do patinho não aguenta mais." · "Alerta amarelo de espirros na região!"

#### Scenario: Frases da faixa 10 ou mais
- **WHEN** a frase é escolhida para um espirro de nº 10 ou maior
- **THEN** ela é uma de: "Nível lendário de atchim desbloqueado!" · "O patinho declarou estado de calamidade." · "Já pensou em patrocínio de lencinho?"

#### Scenario: Frase cabe no alerta
- **GIVEN** a frase mais longa do conjunto
- **WHEN** ela é exibida no alerta
- **THEN** o texto aparece inteiro, sem reticências nem corte

#### Scenario: Limite de caracteres
- **WHEN** o conjunto de frases é verificado
- **THEN** cada faixa tem 3 frases e nenhuma frase passa de 60 caracteres

### Requirement: Escolha aleatória sem repetição imediata
Dentro da faixa, a frase SHALL ser escolhida aleatoriamente. Quando a faixa tiver 2 ou mais frases, a frase escolhida MUST NOT ser igual à do alerta imediatamente anterior.

#### Scenario: Sem repetição seguida
- **GIVEN** a faixa atual tem 3 frases e o alerta anterior mostrou a frase A dessa faixa
- **WHEN** a frase do próximo alerta é escolhida na mesma faixa
- **THEN** a frase escolhida é diferente de A

#### Scenario: Faixa com uma frase só
- **GIVEN** uma faixa tem exatamente 1 frase
- **WHEN** dois alertas seguidos caem nessa faixa
- **THEN** os dois mostram essa mesma frase
