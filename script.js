(() => {
  "use strict";

  const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const SAMPLE_CIPHER = "GLH ZXHUIHO VLQG JHIDOOHQ";
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const state = {
    mode: "encode",
    shift: 3
  };

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  const elements = {
    header: $("#siteHeader"),
    menuToggle: $("#menuToggle"),
    menuToggleLabel: $("#menuToggle .sr-only"),
    navLinks: $$("#siteNav a"),
    input: $("#inputText"),
    inputLabel: $("#inputLabel"),
    inputCount: $("#inputCount"),
    output: $("#outputText"),
    outputLabel: $("#outputLabel"),
    outputCount: $("#outputCount"),
    outputHint: $("#outputHint"),
    clearBtn: $("#clearBtn"),
    copyBtn: $("#copyBtn"),
    copyBtnLabel: $("#copyBtn span"),
    swapBtn: $("#swapBtn"),
    shiftValue: $("#shiftValue"),
    shiftRange: $("#shiftRange"),
    decreaseShift: $("#decreaseShift"),
    increaseShift: $("#increaseShift"),
    rot13Btn: $("#rot13Btn"),
    presets: $$(".preset"),
    modeButtons: $$(".mode-btn"),
    exampleButtons: $$("[data-example]"),
    alphabetMap: $("#alphabetMap"),
    alphabetReadout: $("#alphabetReadout"),
    bruteList: $("#bruteList"),
    sampleCipherBtn: $("#sampleCipherBtn"),
    toast: $("#toast"),
    toolSection: $("#werkzeug"),
    year: $("#year")
  };

  const bruteRows = [];
  let toastTimer;
  let copyResetTimer;

  /* =========================================================
     Caesar logic
     ========================================================= */

  function normalizeShift(value) {
    const parsed = Number.parseInt(value, 10);
    if (Number.isNaN(parsed)) return 3;
    return ((parsed - 1) % 25 + 25) % 25 + 1;
  }

  function caesar(text, shift, mode = "encode") {
    const normalized = ((Number(shift) % 26) + 26) % 26;
    const offset = mode === "decode" ? (26 - normalized) % 26 : normalized;
    let result = "";

    for (const character of text) {
      const upper = character.toUpperCase();
      const index = ALPHABET.indexOf(upper);

      if (index === -1) {
        result += character;
        continue;
      }

      const shifted = ALPHABET[(index + offset) % 26];
      result += character === upper ? shifted : shifted.toLowerCase();
    }

    return result;
  }

  function formatCount(text) {
    return `${new Intl.NumberFormat("de-DE").format(Array.from(text).length)} Zeichen`;
  }

  function truncatePreview(text, maxLength = 105) {
    const cleaned = text.replace(/\s+/g, " ").trim();
    return cleaned.length > maxLength ? `${cleaned.slice(0, maxLength)}…` : cleaned;
  }

  function shiftWord(value) {
    return value === 1 ? "Stelle" : "Stellen";
  }

  /* =========================================================
     Rendering
     ========================================================= */

  function renderAlphabetMap() {
    const isDecode = state.mode === "decode";
    const cells = [];

    for (let index = 0; index < ALPHABET.length; index += 1) {
      const plain = ALPHABET[index];
      const cipher = ALPHABET[(index + state.shift) % 26];
      const from = isDecode ? cipher : plain;
      const to = isDecode ? plain : cipher;

      cells.push(
        `<span class="map-cell" title="${from} wird zu ${to}">` +
          `<span class="map-from">${from}</span>` +
          `<span class="map-arrow" aria-hidden="true">↓</span>` +
          `<span class="map-to">${to}</span>` +
        `</span>`
      );
    }

    elements.alphabetMap.innerHTML = cells.join("");
    elements.alphabetMap.setAttribute(
      "aria-label",
      isDecode
        ? `Buchstabenzuordnung beim Entschlüsseln mit Schlüssel ${state.shift}: Der Geheimtext wird in Klartext zurückverwandelt.`
        : `Buchstabenzuordnung beim Verschlüsseln mit Schlüssel ${state.shift}: A wird zu ${ALPHABET[state.shift % 26]}, B wird zu ${ALPHABET[(1 + state.shift) % 26]} und so weiter.`
    );

    const readoutFrom = isDecode ? ALPHABET[state.shift % 26] : "A";
    const readoutTo = isDecode ? "A" : ALPHABET[state.shift % 26];
    elements.alphabetReadout.textContent = `${readoutFrom} → ${readoutTo}`;
  }

  function buildBruteRows() {
    elements.bruteList.innerHTML = "";
    bruteRows.length = 0;

    for (let shift = 1; shift <= 25; shift += 1) {
      const row = document.createElement("button");
      row.type = "button";
      row.className = "brute-row";
      row.dataset.shift = String(shift);

      const key = document.createElement("span");
      key.className = "brute-key";
      key.textContent = String(shift).padStart(2, "0");

      const preview = document.createElement("span");
      preview.className = "brute-preview";

      const pick = document.createElement("span");
      pick.className = "brute-pick";
      pick.textContent = "Wählen";

      row.append(key, preview, pick);
      row.addEventListener("click", () => applyBruteShift(shift));
      elements.bruteList.append(row);
      bruteRows.push({ element: row, preview, shift });
    }
  }

  function renderBruteRows() {
    const source = elements.input.value;
    const hasText = source.trim().length > 0;

    bruteRows.forEach(({ element, preview, shift }) => {
      const decoded = hasText ? caesar(source, shift, "decode") : "";
      const previewText = hasText ? truncatePreview(decoded) : "Kein Text eingegeben";
      const isActive = state.mode === "decode" && state.shift === shift;

      preview.textContent = previewText || "—";
      element.disabled = !hasText;
      element.classList.toggle("is-active", isActive);
      element.setAttribute("aria-current", isActive ? "true" : "false");
      element.setAttribute(
        "aria-label",
        hasText
          ? `Mit Schlüssel ${shift} entschlüsseln: ${previewText}${isActive ? " (aktuell aktiv)" : ""}`
          : "Kein Text eingegeben"
      );
    });
  }

  function render() {
    resetCopyButton();
    const text = elements.input.value;
    const hasText = text.trim().length > 0;
    const isEncode = state.mode === "encode";
    const result = caesar(text, state.shift, state.mode);
    const placeholders = isEncode
      ? "Schreibe hier deine Nachricht …"
      : "Füge hier einen Geheimtext ein …";

    elements.inputLabel.textContent = isEncode ? "Klartext" : "Geheimtext";
    elements.outputLabel.textContent = isEncode ? "Geheimtext" : "Klartext";
    elements.input.placeholder = placeholders;
    elements.inputCount.textContent = formatCount(text);
    elements.outputCount.textContent = formatCount(hasText ? result : "");
    elements.outputHint.textContent = isEncode
      ? `Verschiebung um ${state.shift} ${shiftWord(state.shift)}`
      : `Entschlüsselt mit Schlüssel ${state.shift}`;

    elements.output.textContent = hasText ? result : "Deine Botschaft erscheint hier …";
    elements.output.classList.toggle("is-empty", !hasText);

    elements.shiftValue.textContent = String(state.shift).padStart(2, "0");
    elements.shiftRange.value = String(state.shift);
    elements.shiftRange.style.setProperty("--fill", `${((state.shift - 1) / 24) * 100}%`);
    elements.shiftRange.setAttribute("aria-valuetext", `${state.shift} ${shiftWord(state.shift)}`);

    elements.modeButtons.forEach((button) => {
      const isActive = button.dataset.mode === state.mode;
      button.classList.toggle("is-active", isActive);
      button.setAttribute("aria-pressed", String(isActive));
    });

    elements.presets.forEach((button) => {
      button.classList.toggle("is-active", Number(button.dataset.preset) === state.shift);
    });

    renderAlphabetMap();
    renderBruteRows();
  }

  /* =========================================================
     Actions
     ========================================================= */

  function setMode(mode) {
    if (mode !== "encode" && mode !== "decode") return;
    if (state.mode === mode) return;

    state.mode = mode;
    render();
    showToast(mode === "encode" ? "Verschlüsselungsmodus aktiv." : "Entschlüsselungsmodus aktiv.");
  }

  function setShift(value, announce = false) {
    const nextShift = normalizeShift(value);
    if (state.shift === nextShift) return;

    state.shift = nextShift;
    render();

    if (announce) {
      showToast(`Schlüssel ${state.shift} eingestellt.`);
    }
  }

  function applyBruteShift(shift) {
    if (!elements.input.value.trim()) {
      showToast("Gib zuerst einen Geheimtext ein.");
      return;
    }

    state.mode = "decode";
    state.shift = shift;
    render();
    showToast(`Schlüssel ${shift} übernommen – Text entschlüsselt.`);
  }

  function resetCopyButton() {
    window.clearTimeout(copyResetTimer);
    elements.copyBtn.classList.remove("is-copied");
    elements.copyBtnLabel.textContent = "Kopieren";
  }

  async function copyOutput() {
    const text = elements.output.textContent;

    if (!text || elements.output.classList.contains("is-empty")) {
      showToast("Es gibt noch nichts zum Kopieren.");
      return;
    }

    let copied = false;

    try {
      await navigator.clipboard.writeText(text);
      copied = true;
    } catch (error) {
      const helper = document.createElement("textarea");
      helper.value = text;
      helper.setAttribute("readonly", "");
      helper.style.position = "fixed";
      helper.style.top = "0";
      helper.style.left = "-9999px";
      helper.style.opacity = "0";
      document.body.append(helper);
      helper.select();

      try {
        copied = document.execCommand("copy");
      } catch (fallbackError) {
        copied = false;
      }

      helper.remove();
    }

    if (!copied) {
      showToast("Kopieren nicht möglich – bitte markiere den Text manuell.");
      return;
    }

    elements.copyBtn.classList.add("is-copied");
    elements.copyBtnLabel.textContent = "Kopiert";
    showToast("In die Zwischenablage kopiert.");

    window.clearTimeout(copyResetTimer);
    copyResetTimer = window.setTimeout(resetCopyButton, 1800);
  }

  function swapText() {
    if (!elements.input.value.trim()) {
      showToast("Es gibt noch nichts zu tauschen.");
      return;
    }

    const result = caesar(elements.input.value, state.shift, state.mode);
    elements.input.value = result;
    state.mode = state.mode === "encode" ? "decode" : "encode";
    render();
    elements.input.focus();
    showToast(
      state.mode === "decode"
        ? "Getauscht – jetzt im Entschlüsselungsmodus."
        : "Getauscht – jetzt im Verschlüsselungsmodus."
    );
  }

  function showToast(message) {
    window.clearTimeout(toastTimer);
    elements.toast.textContent = message;
    elements.toast.classList.add("is-visible");

    toastTimer = window.setTimeout(() => {
      elements.toast.classList.remove("is-visible");
    }, 2800);
  }

  /* =========================================================
     Navigation
     ========================================================= */

  function setMenu(open) {
    elements.header.classList.toggle("nav-open", open);
    elements.menuToggle.setAttribute("aria-expanded", String(open));
    elements.menuToggleLabel.textContent = open ? "Menü schließen" : "Menü öffnen";
  }

  function closeMenu() {
    if (elements.header.classList.contains("nav-open")) {
      setMenu(false);
    }
  }

  function updateActiveNav(id) {
    elements.navLinks.forEach((link) => {
      const isActive = link.getAttribute("href") === `#${id}`;
      link.classList.toggle("is-active", isActive);

      if (isActive) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  /* =========================================================
     Event listeners
     ========================================================= */

  elements.modeButtons.forEach((button) => {
    button.addEventListener("click", () => setMode(button.dataset.mode));
  });

  elements.shiftRange.addEventListener("input", (event) => {
    setShift(event.target.value);
  });

  elements.decreaseShift.addEventListener("click", () => {
    state.shift = state.shift === 1 ? 25 : state.shift - 1;
    render();
  });

  elements.increaseShift.addEventListener("click", () => {
    state.shift = state.shift === 25 ? 1 : state.shift + 1;
    render();
  });

  elements.rot13Btn.addEventListener("click", () => {
    state.shift = 13;
    render();
    showToast("ROT13 eingestellt: 13 Stellen.");
  });

  elements.presets.forEach((button) => {
    button.addEventListener("click", () => setShift(button.dataset.preset, true));
  });

  elements.input.addEventListener("input", render);

  elements.clearBtn.addEventListener("click", () => {
    if (!elements.input.value) {
      elements.input.focus();
      return;
    }

    elements.input.value = "";
    render();
    elements.input.focus();
    showToast("Eingabe geleert.");
  });

  elements.copyBtn.addEventListener("click", copyOutput);
  elements.swapBtn.addEventListener("click", swapText);

  elements.exampleButtons.forEach((button) => {
    button.addEventListener("click", (event) => {
      const jumpsToTool = button.matches("a[href='#werkzeug']");
      if (jumpsToTool && (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)) return;
      if (jumpsToTool) event.preventDefault();

      elements.input.value = button.dataset.example || "";
      state.mode = "encode";
      state.shift = 3;
      render();
      elements.input.focus({ preventScroll: jumpsToTool });
      if (jumpsToTool) {
        elements.toolSection.scrollIntoView({
          behavior: prefersReducedMotion ? "auto" : "smooth",
          block: "start"
        });
      }
      showToast("Beispiel geladen – Schlüssel 3.");
    });
  });

  elements.sampleCipherBtn.addEventListener("click", () => {
    elements.input.value = SAMPLE_CIPHER;
    state.mode = "decode";
    state.shift = 3;
    render();

    elements.toolSection.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "start"
    });

    showToast("Beispiel-Geheimtext geladen und entschlüsselt.");
  });

  elements.menuToggle.addEventListener("click", () => {
    setMenu(!elements.header.classList.contains("nav-open"));
  });

  elements.navLinks.forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("click", (event) => {
    if (
      elements.header.classList.contains("nav-open") &&
      !elements.header.contains(event.target)
    ) {
      closeMenu();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && elements.header.classList.contains("nav-open")) {
      closeMenu();
      elements.menuToggle.focus();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 760) {
      closeMenu();
    }
  });

  window.addEventListener(
    "scroll",
    () => {
      elements.header.classList.toggle("is-scrolled", window.scrollY > 12);
      if (window.scrollY < 180) {
        updateActiveNav("");
      }
    },
    { passive: true }
  );

  if ("IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id === "bewertung" ? "mathematik" : entry.target.id;
            updateActiveNav(id);
          }
        });
      },
      { rootMargin: "-30% 0px -60% 0px", threshold: 0 }
    );

    ["werkzeug", "prinzip", "mathematik", "bewertung", "knacken", "geschichte", "glossar", "projekt"].forEach((id) => {
      const section = document.getElementById(id);
      if (section) sectionObserver.observe(section);
    });
  }

  /* =========================================================
     Init
     ========================================================= */

  elements.year.textContent = String(new Date().getFullYear());
  buildBruteRows();
  render();
})();
