# Tasks

## 1. Scaffold do projeto

- [x] 1.1 Criar `package.json`, `tsconfig.json`, `.gitignore` e a estrutura `src/{main,preload,renderer,domain}` + `tests/`; verificar com `git status` que `node_modules/` e `dist/` estão ignorados
- [x] 1.2 Instalar `electron`, `typescript`, `esbuild`, `vitest`, `eslint`, `typescript-eslint` com versões fixas e lockfile; verificar que `npm ci` roda limpo
- [x] 1.3 Configurar os scripts `build`, `start`, `test`, `lint` e `typecheck`; verificar que os quatro rodam sem erro com um teste placeholder
- [x] 1.4 Criar o `CLAUDE.md` do projeto (arquitetura, regra de dependência, comando único de testes); verificar que o comando registrado lá roda a suíte

## 2. Frases (domain)

- [x] 2.1 Escrever os testes de `alert-phrases` (faixa no início/fim, número acima da maior faixa, número inválido, sem repetição seguida, faixa com uma frase); verificar que falham pelo motivo certo
- [x] 2.2 Implementar `pickPhrase` e o catálogo de frases aprovado; verificar que os testes de 2.1 passam
- [x] 2.3 Teste que garante que toda frase respeita o limite de caracteres e que as faixas cobrem os inteiros ≥ 1 sem lacuna; verificar que passa

## 3. Ciclo de vida do alerta (domain)

- [x] 3.1 Escrever os testes da máquina de estados com relógio fake (entrada → visível → saída → oculto nos tempos da spec; novo disparo durante alerta visível conforme a política aprovada); verificar que falham pelo motivo certo
- [x] 3.2 Implementar `alert-lifecycle`; verificar que os testes de 3.1 passam

## 4. Janela do alerta e janela de controle

- [x] 4.1 Criar a janela do alerta (transparente, sem moldura, não focável, click-through, sempre no topo, posicionada na área útil do monitor definido); verificar no app que ela aparece no canto certo, acima da barra de tarefas
- [x] 4.2 Criar a página do alerta (GIF `pixelated`, "ATCHIM!", "Espirro nº X de hoje", frase, animação de entrada/saída em CSS, fonte local); verificar no app com captura de tela ampliada
- [x] 4.3 Criar a janela de controle com o botão "Testar alerta" e ligar o IPC pelo preload (API mínima); verificar que o clique mostra o alerta
- [x] 4.4 Aplicar o endurecimento (CSP, sandbox, contextIsolation, bloqueio de navegação e `window.open`); verificar no DevTools que a CSP está ativa e que não há erro no console

## 5. Verificação manual contra a spec

- [ ] 5.1 Roteiro manual: digitar no Bloco de Notas durante o alerta (nada se perde), clicar através do alerta, alerta sobre janela maximizada, ausência na barra de tarefas e no Alt+Tab, sem som, com a rede desligada, escala de DPI em 100% e 150%; registrar o resultado de cada cenário

## Workflow follow-up

- Commit (após OK do Daniel ao resumo do diff) e arquivamento da change com `/opsx:archive`.
