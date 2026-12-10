# Design

## Context

Motivação em proposal.md, comportamento em `specs/system-tray`. Hoje `main.ts` encerra o app no evento `closed` da janela de controle.

## Decisions

1. **Conteúdo do menu como função pura** em `src/main/tray/tray-menu.ts` (estado + contagem → itens e dica), testável sem Electron. Um adaptador fino cria o `Tray`, mantém a referência a ele e monta o menu a cada clique direito.
2. **Atualização:** o menu nasce atualizado; a dica é renovada a cada mudança de estado e a cada espirro. Para a virada do dia, também um timer de 1 min.
3. **Fechar = esconder:** o evento `close` do painel é cancelado, exceto durante o "Sair". O painel continua carregado, então não perde mensagens.
4. **Estado ao reabrir:** o painel já recebe estado e pontuação enquanto está escondido.
5. **Instância única:** `app.requestSingleInstanceLock()`; sem a trava, a segunda instância encerra, e a primeira mostra o painel no evento `second-instance`.
6. **Ícone:** `.ico` com 16, 32 e 48 px recortado do primeiro quadro do GIF, versionado em `resources/icons/`.
7. **"Simular espirro" continua no painel** e fica fora do menu, para não inflar a contagem sem querer.

## Risks / Trade-offs

- [O Windows costuma esconder ícones novos na setinha da bandeja] → a dica identifica o app; abrir de novo mostra o painel.
- [Sem janela visível, a pessoa pode esquecer que o microfone está ligado] → estado na dica e no menu, mais o indicador de microfone do próprio Windows.
- [O patinho pode ficar ilegível em 16 px] → conferir no app e recortar só a cabeça se preciso.
