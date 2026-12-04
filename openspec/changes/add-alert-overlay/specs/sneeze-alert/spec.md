# Spec Delta

## Purpose

Mostrar na tela um alerta divertido a cada espirro, no estilo dos alertas de doação da Twitch, sem atrapalhar o trabalho de quem está usando o computador.

## ADDED Requirements

### Requirement: Alerta não intrusivo
O alerta MUST NOT tirar o foco de teclado da janela ativa, MUST NOT interceptar cliques nem rolagem do mouse em nenhum ponto da sua área, MUST ficar acima das janelas comuns e da barra de tarefas e MUST NOT aparecer na barra de tarefas nem no Alt+Tab.

#### Scenario: Digitação continua durante o alerta
- **GIVEN** a usuária está digitando no Bloco de Notas
- **WHEN** um alerta é exibido
- **THEN** os caracteres digitados durante o alerta continuam entrando no Bloco de Notas, sem perda

#### Scenario: Clique atravessa o alerta
- **GIVEN** um alerta está visível sobre um botão de outro aplicativo
- **WHEN** a usuária clica na área do alerta onde está esse botão
- **THEN** o botão do outro aplicativo recebe o clique

#### Scenario: Alerta acima de janela maximizada
- **GIVEN** uma janela comum está maximizada e em primeiro plano
- **WHEN** um alerta é exibido
- **THEN** o alerta aparece por cima dessa janela e não há ícone do Patinho Atchim na barra de tarefas nem no Alt+Tab

### Requirement: Posição do alerta
O alerta SHALL aparecer no monitor principal, com o canto inferior direito a 24 px da borda direita e a 24 px da borda inferior da área de trabalho útil (área da tela descontada a barra de tarefas).

#### Scenario: Barra de tarefas não cobre o alerta
- **GIVEN** a barra de tarefas do Windows está na parte inferior do monitor principal
- **WHEN** um alerta é exibido
- **THEN** o alerta inteiro fica visível acima da barra de tarefas, a 24 px da borda direita e 24 px acima da barra

#### Scenario: Vários monitores
- **GIVEN** há dois monitores e a janela ativa está no monitor secundário
- **WHEN** um alerta é exibido
- **THEN** o alerta aparece somente no monitor principal

### Requirement: Conteúdo do alerta
O alerta SHALL exibir o GIF animado do patinho a 234×216 px (metade do tamanho original, 3 px de tela por pixel da arte) sem suavização, o título "ATCHIM!", a linha "Espirro nº X de hoje" (X = número do espirro do dia que gerou o alerta) e uma frase da capability `alert-phrases`.

#### Scenario: Número do espirro no texto
- **GIVEN** o alerta é disparado para o 3º espirro do dia
- **WHEN** o alerta fica visível
- **THEN** o texto exibido contém exatamente "ATCHIM!" e "Espirro nº 3 de hoje"

#### Scenario: Pixel art sem borrão
- **WHEN** o alerta é exibido com escala de exibição do Windows em 100%
- **THEN** o patinho ocupa 234×216 px e cada pixel da arte aparece como um bloco sólido de 3×3 px, sem pixels intermediários suavizados (verificação por captura de tela ampliada)

### Requirement: Animação e duração
O alerta SHALL entrar deslizando a partir da borda direita da tela em 400 ms, permanecer parado por 5 s e sair deslizando de volta para a direita em 400 ms. Ao terminar a saída, nada do alerta SHALL permanecer visível.

#### Scenario: Alerta some sozinho
- **GIVEN** nenhum outro alerta é disparado
- **WHEN** passam 5,8 s desde o disparo (400 ms de entrada + 5 s parado + 400 ms de saída)
- **THEN** o alerta não está mais visível na tela

#### Scenario: Alerta ainda visível antes do fim
- **GIVEN** nenhum outro alerta é disparado
- **WHEN** passam 5,3 s desde o disparo
- **THEN** o alerta ainda está visível, parado ou começando a sair

### Requirement: Novo alerta durante um alerta visível
Quando um novo alerta for disparado enquanto outro está entrando ou parado, o sistema SHALL trocar o número e a frase do alerta atual pelos do novo e reiniciar a contagem dos 5 s parado, sem repetir a entrada. Se o alerta atual estiver saindo, ele SHALL voltar a entrar com o novo conteúdo. Nunca SHALL haver dois alertas na tela ao mesmo tempo.

#### Scenario: Segundo disparo com alerta parado
- **GIVEN** o alerta do espirro nº 1 está parado na tela há 2 s
- **WHEN** o alerta do espirro nº 2 é disparado
- **THEN** há um único alerta na tela, mostrando "Espirro nº 2 de hoje", que fica parado por 5 s contados a partir desse disparo

#### Scenario: Segundo disparo durante a saída
- **GIVEN** o alerta do espirro nº 1 está saindo
- **WHEN** o alerta do espirro nº 2 é disparado
- **THEN** o alerta volta a entrar mostrando "Espirro nº 2 de hoje" e fica parado por 5 s

### Requirement: Disparo de teste
Uma janela de controle SHALL oferecer o botão "Testar alerta", que exibe um alerta igual ao de um espirro real. O disparo de teste MUST NOT alterar o contador do dia nem o total; o alerta de teste mostra o número que o próximo espirro real teria (contagem do dia + 1). Esta janela é provisória: na etapa da bandeja, o botão passa para o menu da bandeja.

#### Scenario: Botão de teste mostra o alerta
- **GIVEN** a janela de controle está aberta e a contagem do dia é 0
- **WHEN** a usuária clica em "Testar alerta"
- **THEN** um alerta aparece no canto inferior direito mostrando "Espirro nº 1 de hoje"

#### Scenario: Teste não conta espirro
- **GIVEN** a contagem do dia é 2
- **WHEN** a usuária clica em "Testar alerta" três vezes
- **THEN** a contagem do dia continua 2 e cada alerta de teste mostra "Espirro nº 3 de hoje"

### Requirement: Alerta silencioso e offline
O alerta MUST NOT tocar som e MUST funcionar sem acesso à rede, com todos os recursos (GIF, fontes) empacotados no app.

#### Scenario: Alerta sem internet
- **GIVEN** o computador está sem conexão de rede
- **WHEN** um alerta é disparado
- **THEN** o alerta aparece completo (GIF, textos e fonte corretos) e nenhum som é tocado
