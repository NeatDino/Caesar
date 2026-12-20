(() => {
  "use strict";

  const dialog = document.querySelector("#glossaryDialog");
  const title = document.querySelector("#glossaryTerm");
  const definition = document.querySelector("#glossaryDefinition");
  const entries = new Map();
  const normalize = (text) => text.trim().replace(/\s+/g, " ").toLocaleLowerCase("de");
  let opener;

  document.querySelectorAll("#glossar .glossary-item[id]").forEach((item) => {
    const term = item.querySelector("dt").textContent.trim();
    const entry = { id: item.id, term, definition: item.querySelector("dd").textContent.trim() };
    [term, ...(item.dataset.aliases || "").split(",")].map(normalize).filter(Boolean).forEach((variant) => {
      entries.set(variant, entry);
    });
  });

  if (!entries.size) return;

  const alternatives = [...entries.keys()]
    .sort((a, b) => b.length - a.length)
    .map((term) => term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/ /g, "\\s+"));
  // Unicode word boundaries avoid matching terms inside longer German words.
  const word = "\\p{L}\\p{M}\\p{N}_";
  const pattern = new RegExp(`(^|[^${word}])(${alternatives.join("|")})(?![${word}])`, "giu");
  const skip = "#glossar, a, button, label, textarea, select, output, [aria-hidden='true'], [aria-live], #outputLabel, #outputHint";
  const supportsDialog = typeof dialog.showModal === "function";

  function openDefinition(event, entry) {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || dialog.open) return;
    event.preventDefault();
    opener = event.currentTarget;
    title.textContent = entry.term;
    definition.textContent = entry.definition;
    dialog.showModal();
  }

  document.querySelectorAll("main, .site-footer").forEach((root) => {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const textNodes = [];
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (!node.parentElement.closest(skip)) textNodes.push(node);
    }

    textNodes.forEach((node) => {
      const text = node.data;
      const fragment = document.createDocumentFragment();
      let end = 0;

      for (const match of text.matchAll(pattern)) {
        const [fullMatch, prefix, term] = match;
        const entry = entries.get(normalize(term));
        if (!entry) continue;

        fragment.append(text.slice(end, match.index + prefix.length));
        const link = document.createElement("a");
        link.className = "glossary-link";
        link.href = `#${entry.id}`;
        link.textContent = term;
        if (supportsDialog) {
          link.setAttribute("aria-haspopup", "dialog");
          link.addEventListener("click", (event) => openDefinition(event, entry));
        }
        fragment.append(link);
        end = match.index + fullMatch.length;
      }

      if (end === 0) return;
      fragment.append(text.slice(end));
      node.replaceWith(fragment);
    });
  });

  dialog.addEventListener("close", () => {
    opener?.focus({ preventScroll: true });
    opener = null;
  });
})();
