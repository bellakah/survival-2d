# Survival 2D

- [Como executar](README.md) e [estado atual](docs/PROJECT_STATE.md).
- [Cena Phaser](src/scenes/survival.ts) controla c�mera, movimento, intera��o e HUD.
- [Mundo](src/world/world.ts) define seed, terreno, obst�culos e recursos.
- [Arte de cen�rio](src/world/art.ts) define texturas geradas em execu��o.
- [Salvamento](src/systems/save.ts) guarda o formato versionado e o acesso ao armazenamento.
- [Assets de origem](asset-library/README.md), [assets publicados](public/assets/README.md) e [licen�as](docs/ASSET_LICENSES.md).
- [Testes](tests/world.test.ts) cobrem determinismo, alcance e formato do save.

Preserve a reprodu��o de mapas j� salvos. Mudan�as incompat�veis na gera��o exigem versionar ou migrar o save. Adicione a origem, vers�o e licen�a de cada asset externo antes de distribu�-lo.
