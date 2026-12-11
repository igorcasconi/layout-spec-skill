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

1. **Plugin API** (`figma` global) via JS na página → `scripts/extract-node.js`. Lê a árvore inteira de uma vez. Só disponível quando a conta tem acesso de edição ao arquivo.
2. **Painel Properties** (caso comum, funciona só com visualização). Seleciona camada por camada no canvas (`cmd+click` desce, `shift+Enter` sobe pro pai) e lê o painel com `scripts/read-panel.js`: tamanho, auto-layout, padding, gap, radius, borda, cores com token e tipografia. Dev Mode não é usado (exige plano pago).
3. **Cálculo por pixel** complementa o que o painel não mostra (distância entre elementos, largura de colunas, cor de borda). Escala tirada de um elemento com largura conhecida; medidas validadas por soma (padding + filhos + gaps = altura do pai). Ver `references/pixel-measure.md`. Valores calculados saem marcados `~aprox`.

A skill só lê: não edita nada no Figma. Login é feito pelo usuário no Chrome; a skill nunca digita senha.

## Estrutura

```
SKILL.md                     instruções da skill
scripts/extract-node.js      extrator via Plugin API (acesso de edição)
scripts/read-panel.js        lê o painel Properties da seleção (view-only)
references/spec-template.md  formato da spec
references/pixel-measure.md  fallback de medição
```
