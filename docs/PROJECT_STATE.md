# Estado do projeto

Protótipo 0.0.1 em desenvolvimento. O changelog registra o escopo implementado.

A superfície usa ruído interpolado em duas escalas. A caverna de 64 × 64 preserva a região alcançável a partir do ponto de entrada. Recursos sólidos ocupam posições que preservam passagens. Os primeiros recursos ficam junto ao início.

Há um save ativo por origem do navegador. Abrir uma seed diferente inicia um mundo e o gravará no lugar do save anterior.

## Validação

Em 2 de dezembro de 2026, quatro testes automatizados passaram com Node 26. Cobrem determinismo, spawn, acesso a portais e recursos em 12 seeds, água e obstáculos, inventário e restauração de recursos coletados. O acesso ao registro npm falhou com ENOTFOUND, o que bloqueou o Vite, a verificação completa de tipos, o build e os testes no navegador. A publicação e a tag dependem da validação pendente. O terminal também ficou sem acesso à API do GitHub.

## Histórico Git

O histórico local pode ser importado do arquivo `survival-2d-history.bundle`. O diretório `.git` desta sessão permitiu inicialização, mas bloqueou a criação do índice. O bundle preserva os commits da branch `main`; a tag de release fica pendente até a validação completa.
