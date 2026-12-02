# Survival 2D

- [Como executar](README.md) e [estado atual](docs/PROJECT_STATE.md).
- [Cena Phaser](src/scenes/survival.ts) controla câmera, movimento, interação e HUD.
- [Mundo](src/world/world.ts) define seed, terreno, obstáculos e recursos.
- [Arte de cenário](src/world/art.ts) define texturas geradas em execução.
- [Salvamento](src/systems/save.ts) guarda o formato versionado e o acesso ao armazenamento.
- [Assets de origem](asset-library/README.md), [assets publicados](public/assets/README.md) e [licenças](docs/ASSET_LICENSES.md).
- [Testes](tests/world.test.ts) cobrem determinismo, alcance e formato do save.

Preserve a reprodução de mapas já salvos. Mudanças incompatíveis na geração exigem versionar ou migrar o save. Adicione a origem, versão e licença de cada asset externo antes de distribuí-lo.
