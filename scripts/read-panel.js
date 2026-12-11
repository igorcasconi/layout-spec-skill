// Runs inside the Figma web page (browser javascript tool).
// Returns only the right-hand Properties panel of the current selection, one line,
// plus the selected node-id. Works in view-only files (no Plugin API needed).
(() => {
  const text = document.body.innerText;
  const start = text.lastIndexOf("\nProperties\n");
  const end = text.indexOf("Toolbelt Mode", start);
  const nodeId = new URLSearchParams(location.search).get("node-id");
  return `${nodeId} | ${text.slice(start + 12, end).replace(/\n/g, " · ")}`;
})()
