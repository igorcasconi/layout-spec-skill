# layout-spec

Skill Claude Code: lê frame/componente/página do Figma pelo navegador e gera spec de design (cores, padding, margins, tipografia, radius, sombras, auto-layout, tokens).

## Instalar

```bash
ln -s ~/projects-igor/figma-spec ~/.claude/skills/layout-spec
```

## Usar

```
/layout-spec https://www.figma.com/design/<fileKey>/<nome>?node-id=12-345
```

Saída: `.specs/figma/<slug>.md` no projeto atual.

## Como lê

1. Plugin API (`figma` global) via JS no navegador → `scripts/extract-node.js`. Precisa de acesso de edição no arquivo.
2. Fallback: painel Dev Mode/Inspect.
3. Último recurso: medição por pixel (`references/pixel-measure.md`).

Login no Figma é feito pelo usuário no navegador.

## Estrutura

```
SKILL.md                     instruções da skill
scripts/extract-node.js      extrator rodado na página do Figma
references/spec-template.md  formato da spec
references/pixel-measure.md  fallback de medição
```
