# Medição por pixel (fallback 3C)

Usar só quando Plugin API e painel Inspect não estão disponíveis.

## Escala

1. Seleciona frame raiz, lê largura real no painel (ex. `W 375`). Sem painel: usa largura padrão do device se óbvia (375/390/414/1440) e marca ⚠️.
2. Zoom 100% (`shift+0`) facilita: 1px design = 1px CSS do canvas (× devicePixelRatio na screenshot).
3. Escala = largura do frame no screenshot (px) / largura real. Toda medida = px no screenshot / escala.
4. Confere `window.devicePixelRatio` via `javascript_tool` e a escala que a ferramenta de screenshot reporta (coordenadas vs pixels da imagem).

## Medir

- `zoom` em região pra ler bordas com precisão.
- Padding = borda do container → borda do conteúdo.
- Margin/gap = borda de um elemento → borda do próximo.
- Tamanho de texto: altura da caixa de texto ≈ line-height; cap-height ≈ 0.7 × font-size (Inter/Roboto). Marca ~aprox.
- Cor: amostra via `zoom` em área sólida; se canvas permitir, ler pixel:
  ```js
  // canvas WebGL pode retornar vazio se preserveDrawingBuffer=false
  const c = document.querySelector("canvas");
  ```
  Não confiável → preferir pedir ao usuário acesso de edição/Dev Mode.

## Saída

Toda medida desta via recebe `~aprox` na spec. Seção "Pontos de atenção" explica que extração foi por pixel e precisão esperada (±1–2px).
