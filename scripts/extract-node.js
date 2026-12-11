// Runs inside the Figma web page (browser javascript tool), not in Node.
// Requires the `figma` Plugin API global (available in files the user can edit).
// Usage: paste this file, then append on the last line:
//   await __figmaSpec("12:345", { maxDepth: 6, maxChildren: 40 })

async function __figmaSpec(nodeId, { maxDepth = 6, maxChildren = 40 } = {}) {
  if (typeof figma === "undefined") return { error: "NO_FIGMA_GLOBAL" };

  const root = await figma.getNodeByIdAsync(nodeId);
  if (!root) return { error: "NODE_NOT_FOUND", nodeId };

  const round = (n) => (typeof n === "number" ? Math.round(n * 100) / 100 : n);
  const isMixed = (v) => typeof v === "symbol";
  const hex = ({ r, g, b }) =>
    "#" + [r, g, b].map((c) => Math.round(c * 255).toString(16).padStart(2, "0")).join("").toUpperCase();

  const cache = new Map();
  const lookup = async (key, fn) => {
    if (!cache.has(key)) cache.set(key, await fn().catch(() => null));
    return cache.get(key);
  };
  const styleName = async (id) =>
    id && !isMixed(id) ? (await lookup(`s:${id}`, () => figma.getStyleByIdAsync(id)))?.name ?? null : null;
  const variableName = async (alias) =>
    alias?.id ? (await lookup(`v:${alias.id}`, () => figma.variables.getVariableByIdAsync(alias.id)))?.name ?? null : null;

  const paint = async (p) => {
    if (p.visible === false) return null;
    const token = await variableName(p.boundVariables?.color);
    if (p.type === "SOLID") return { type: "SOLID", color: hex(p.color), opacity: round(p.opacity ?? 1), token };
    if (p.type.startsWith("GRADIENT"))
      return { type: p.type, stops: p.gradientStops.map((s) => ({ color: hex(s.color), alpha: round(s.color.a), pos: round(s.position) })) };
    return { type: p.type };
  };
  const paints = async (list) =>
    isMixed(list) || !list?.length ? (isMixed(list) ? "MIXED" : undefined) : (await Promise.all(list.map(paint))).filter(Boolean);

  const effects = (list) =>
    list?.filter((e) => e.visible !== false).map((e) => ({
      type: e.type,
      color: e.color ? hex(e.color) : undefined,
      alpha: e.color ? round(e.color.a) : undefined,
      x: e.offset?.x,
      y: e.offset?.y,
      blur: e.radius,
      spread: e.spread,
    }));

  const lineHeight = (lh) => {
    if (!lh || isMixed(lh)) return lh && "MIXED";
    return lh.unit === "AUTO" ? "AUTO" : `${round(lh.value)}${lh.unit === "PERCENT" ? "%" : "px"}`;
  };
  const letterSpacing = (ls) =>
    !ls || isMixed(ls) ? ls && "MIXED" : `${round(ls.value)}${ls.unit === "PERCENT" ? "%" : "px"}`;

  const text = async (n) => {
    const segments = n.getStyledTextSegments(["fontName", "fontSize", "fontWeight", "lineHeight", "letterSpacing", "fills", "textDecoration", "textCase", "textStyleId"]);
    return {
      characters: n.characters.slice(0, 300),
      align: { h: n.textAlignHorizontal, v: n.textAlignVertical },
      autoResize: n.textAutoResize,
      segments: await Promise.all(
        segments.map(async (s) => ({
          text: s.characters.slice(0, 80),
          font: s.fontName.family,
          style: s.fontName.style,
          weight: s.fontWeight,
          size: s.fontSize,
          lineHeight: lineHeight(s.lineHeight),
          letterSpacing: letterSpacing(s.letterSpacing),
          decoration: s.textDecoration !== "NONE" ? s.textDecoration : undefined,
          case: s.textCase !== "ORIGINAL" ? s.textCase : undefined,
          fills: await paints(s.fills),
          textStyle: await styleName(s.textStyleId),
        })),
      ),
    };
  };

  const autoLayout = (n) =>
    n.layoutMode && n.layoutMode !== "NONE"
      ? {
          direction: n.layoutMode,
          wrap: n.layoutWrap,
          padding: { top: n.paddingTop, right: n.paddingRight, bottom: n.paddingBottom, left: n.paddingLeft },
          gap: n.primaryAxisAlignItems === "SPACE_BETWEEN" ? "SPACE_BETWEEN" : n.itemSpacing,
          crossGap: n.layoutWrap === "WRAP" ? n.counterAxisSpacing : undefined,
          justify: n.primaryAxisAlignItems,
          align: n.counterAxisAlignItems,
        }
      : undefined;

  const radius = (n) => {
    if (!("cornerRadius" in n)) return undefined;
    if (!isMixed(n.cornerRadius)) return n.cornerRadius || undefined;
    return { tl: n.topLeftRadius, tr: n.topRightRadius, br: n.bottomRightRadius, bl: n.bottomLeftRadius };
  };

  const strokes = async (n) =>
    n.strokes?.length
      ? {
          paints: await paints(n.strokes),
          weight: isMixed(n.strokeWeight)
            ? { t: n.strokeTopWeight, r: n.strokeRightWeight, b: n.strokeBottomWeight, l: n.strokeLeftWeight }
            : n.strokeWeight,
          align: n.strokeAlign,
          dash: n.dashPattern?.length ? n.dashPattern : undefined,
        }
      : undefined;

  // Distance from node to each edge of its parent box: "margins" for absolute layouts.
  const offsets = (box, parentBox) =>
    box && parentBox
      ? {
          top: round(box.y - parentBox.y),
          left: round(box.x - parentBox.x),
          right: round(parentBox.x + parentBox.width - (box.x + box.width)),
          bottom: round(parentBox.y + parentBox.height - (box.y + box.height)),
        }
      : undefined;

  const ICONISH = new Set(["VECTOR", "BOOLEAN_OPERATION", "STAR", "LINE", "ELLIPSE", "POLYGON"]);
  const prune = (obj) => JSON.parse(JSON.stringify(obj));

  const walk = async (n, depth, parentBox, parentAutoLayout) => {
    if (n.visible === false) return null;
    const box = n.absoluteBoundingBox;
    const base = {
      id: n.id,
      name: n.name,
      type: n.type,
      size: box ? { w: round(box.width), h: round(box.height) } : undefined,
      offsetInParent: parentAutoLayout && n.layoutPositioning !== "ABSOLUTE" ? undefined : offsets(box, parentBox),
      sizing: "layoutSizingHorizontal" in n ? { h: n.layoutSizingHorizontal, v: n.layoutSizingVertical } : undefined,
      minMax: n.minWidth || n.maxWidth || n.minHeight || n.maxHeight
        ? { minW: n.minWidth ?? undefined, maxW: n.maxWidth ?? undefined, minH: n.minHeight ?? undefined, maxH: n.maxHeight ?? undefined }
        : undefined,
      absolute: n.layoutPositioning === "ABSOLUTE" || undefined,
      opacity: n.opacity !== 1 ? round(n.opacity) : undefined,
    };

    if (ICONISH.has(n.type)) return prune({ ...base, icon: true, fills: await paints(n.fills) });

    const node = {
      ...base,
      component: n.type === "INSTANCE"
        ? { main: (await n.getMainComponentAsync())?.name, props: n.componentProperties && Object.fromEntries(Object.entries(n.componentProperties).map(([k, v]) => [k.split("#")[0], v.value])) }
        : undefined,
      autoLayout: autoLayout(n),
      fills: "fills" in n ? await paints(n.fills) : undefined,
      fillStyle: await styleName(n.fillStyleId),
      strokes: await strokes(n),
      radius: radius(n),
      effects: effects(n.effects)?.length ? effects(n.effects) : undefined,
      effectStyle: await styleName(n.effectStyleId),
      clips: n.clipsContent || undefined,
      text: n.type === "TEXT" ? await text(n) : undefined,
    };

    if (!("children" in n) || !n.children.length) return prune(node);
    if (depth >= maxDepth) return prune({ ...node, childrenOmitted: n.children.length });

    const visible = n.children.filter((c) => c.visible !== false);
    const children = (await Promise.all(visible.slice(0, maxChildren).map((c) => walk(c, depth + 1, box, node.autoLayout)))).filter(Boolean);
    return prune({ ...node, children, childrenOmitted: visible.length > maxChildren ? visible.length - maxChildren : undefined });
  };

  return {
    file: figma.root.name,
    page: figma.currentPage.name,
    node: await walk(root, 0, null, null),
  };
}
