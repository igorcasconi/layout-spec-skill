# layout-spec

Skill Claude Code: lê frame/componente/página do Figma pelo navegador e gera spec de design (cores, padding, margins, tipografia, radius, sombras, auto-layout, tokens).

## Instalar

Para todos os projetos (skill pessoal):

```bash
git clone https://github.com/igorcasconi/layout-spec-skill.git ~/.claude/skills/layout-spec
```

Só para um projeto (compartilhada com quem usa o repo):

```bash
git clone https://github.com/igorcasconi/layout-spec-skill.git .claude/skills/layout-spec
```

## Requisitos

- **Extensão [Claude in Chrome](https://claude.com/chrome) instalada e conectada.** É por ela que o Claude abre e lê o site do Figma (painel de propriedades, camadas, screenshots). Sem a extensão a skill não consegue ler o layout.
- **Conta logada no Figma nesse Chrome**, com acesso ao arquivo (visualização já basta). O Figma bloqueia a inspeção para quem não está logado.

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
