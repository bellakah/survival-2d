# Estado do projeto

Prot�tipo 0.0.1 em desenvolvimento. O changelog registra o escopo implementado.

A superf�cie usa ru�do interpolado em duas escalas. A caverna de 64 � 64 preserva a regi�o alcan��vel a partir do ponto de entrada. Recursos s�lidos ocupam posi��es que preservam passagens. Os primeiros recursos ficam junto ao in�cio.

H� um save ativo por origem do navegador. Abrir uma seed diferente inicia um mundo e o gravar� no lugar do save anterior.

## Valida��o

Em 2 de dezembro de 2026, quatro testes automatizados passaram com Node 26. Cobrem determinismo, spawn, acesso a portais e recursos em 12 seeds, �gua e obst�culos, invent�rio e restaura��o de recursos coletados. O acesso ao registro npm falhou com ENOTFOUND, o que bloqueou o Vite, a verifica��o completa de tipos, o build e os testes no navegador. A publica��o e a tag dependem da valida��o pendente. O terminal tamb�m ficou sem acesso � API do GitHub.

## Hist�rico Git

O hist�rico local pode ser importado do arquivo `survival-2d-history.bundle`. O diret�rio `.git` desta sess�o permitiu inicializa��o, mas bloqueou a cria��o do �ndice. O bundle preserva os commits da branch `main`; a tag de release fica pendente at� a valida��o completa.
