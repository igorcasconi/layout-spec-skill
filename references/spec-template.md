# <Nome do nó> — Spec

- **Fonte:** <link Figma>
- **Arquivo / página:** <file> / <page>
- **Tipo:** FRAME | COMPONENT | INSTANCE | PAGE
- **Extraído via:** Plugin API | Dev Mode | Pixel (~aprox)
- **Data:** <YYYY-MM-DD>

## Frame

| Prop | Valor |
|---|---|
| Tamanho | 375 × 812 |
| Fundo | #FFFFFF |
| Layout | VERTICAL, padding 24/16/24/16, gap 12 |
| Clip | sim/não |

## Paleta

| Token / style | HEX | Opacidade | Uso |
|---|---|---|---|
| `color/primary` | #1A73E8 | 1 | botão primário, links |

## Tipografia

| Style | Fonte | Peso | Tamanho | Line-height | Letter-spacing | Cor | Uso |
|---|---|---|---|---|---|---|---|
| `heading/h1` | Inter | 700 | 24 | 32px | 0 | #111111 | título |

## Efeitos / bordas / radius

| Elemento | Radius | Stroke | Sombra |
|---|---|---|---|
| Card | 12 | 1px #E5E5E5 inside | 0 2 8 0 #000000 @8% |

## Estrutura

Árvore indentada. Cada nó: nome — tipo — tamanho — sizing — layout/espaçamento — estilos.

```
Screen — FRAME — 375×812 — VERTICAL p:24/16 gap:12
├─ Header — FRAME — FILL×56 — HORIZONTAL p:0/16 justify:SPACE_BETWEEN align:CENTER
│  ├─ Title — TEXT "Início" — heading/h1
│  └─ icon/bell — ICON 24×24 #111111
└─ Card — INSTANCE Card(variant=default) — FILL×HUG — radius 12
```

## Espaçamentos (margins entre elementos)

| De → Para | Distância | Origem |
|---|---|---|
| Header → Card | 12 | gap auto-layout |
| Badge → borda direita do Card | 8 | offset absoluto |

## Componentes usados

| Componente | Props | Ocorrências |
|---|---|---|

## Ícones e imagens

| Nome | Tamanho | Cor / tipo |
|---|---|---|

## Pontos de atenção

- ⚠️ valores quebrados, inconsistências, medidas aproximadas, estados não cobertos (hover, disabled), comportamento responsivo não definido.

## Referência visual

<caminho do screenshot ou descrição>
