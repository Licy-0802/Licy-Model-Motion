/* Licy Model Motion — Optional Custom Element (<licy-model-motion>); MIT license. */
(function (root, factory) {
  "use strict";
  const mod = factory(root);
  if (typeof module === "object" && module.exports) module.exports = mod;
  if (root) {
    root.LicyModelMotionElement = mod.LicyModelMotionElement;
    root.defineModelMotionElement = mod.defineModelMotionElement;
  }
})(typeof globalThis !== "undefined" ? globalThis : typeof window !== "undefined" ? window : null, function (root) {
  "use strict";

  const motion =
    (typeof module === "object" && module.exports ? require("./motion.js") : null) ||
    root?.LicyModelMotion ||
    null;

  const BaseElement = typeof HTMLElement === "function" ? HTMLElement : class {};

  const OBSERVED = [
    "family",
    "model",
    "effort",
    "theme",
    "speed",
    "paused",
    "reduced-motion",
    "icon-url",
    "aria-label",
  ];

  function parseBoolAttr(el, name) {
    if (!el.hasAttribute(name)) return null;
    const raw = (el.getAttribute(name) || "").trim().toLowerCase();
    if (raw === "false" || raw === "0" || raw === "off") return false;
    if (raw === "auto") return null;
    return true;
  }

  class LicyModelMotionElement extends BaseElement {
    static get observedAttributes() {
      return OBSERVED;
    }

    constructor() {
      super();
      this._controller = null;
      this._canvas = null;
      if (typeof this.attachShadow === "function") {
        const shadow = this.attachShadow({ mode: "open" });
        const style = this.ownerDocument.createElement("style");
        style.textContent =
          ":host{display:block;width:100%;height:32px;position:relative;contain:layout style;}" +
          ":host([hidden]){display:none;}" +
          "canvas{display:block;width:100%;height:100%;border-radius:inherit;}";
        const canvas = this.ownerDocument.createElement("canvas");
        canvas.setAttribute("part", "canvas");
        shadow.append(style, canvas);
        this._canvas = canvas;
      }
    }

    get controller() {
      return this._controller;
    }

    connectedCallback() {
      if (!motion || !this._canvas) return;
      if (this._controller && !this._controller.getState().destroyed) {
        this._controller.resize();
        return;
      }
      const model = this.getAttribute("model") || this.getAttribute("family") || "其他模型";
      const effort = this.getAttribute("effort") ?? 2;
      const theme = this.getAttribute("theme") || "light";
      const speed = this.getAttribute("speed") ?? 2.5;
      const iconUrl = this.hasAttribute("icon-url") ? this.getAttribute("icon-url") : undefined;
      const ariaLabel = this.getAttribute("aria-label") || undefined;
      const reduced = parseBoolAttr(this, "reduced-motion");

      this._controller = motion.createRenderer({
        canvas: this._canvas,
        host: this,
        family: model,
        effort,
        theme,
        speed,
        iconUrl,
        reducedMotion: reduced,
        ariaLabel,
        onError: (err) => {
          this.dispatchEvent?.(new CustomEvent("error", { detail: err, bubbles: false }));
        },
      });
      if (parseBoolAttr(this, "paused") === true) {
        this._controller.pause();
      }
    }

    disconnectedCallback() {
      if (this._controller) {
        this._controller.destroy();
        this._controller = null;
      }
    }

    attributeChangedCallback(name, oldValue, newValue) {
      if (oldValue === newValue || !this._controller) return;
      switch (name) {
        case "family":
        case "model": {
          const iconUrl = this.hasAttribute("icon-url") ? this.getAttribute("icon-url") : undefined;
          this._controller.setModel(newValue || "其他模型", iconUrl !== undefined ? { iconUrl } : {});
          break;
        }
        case "icon-url": {
          const model = this.getAttribute("model") || this.getAttribute("family") || "其他模型";
          this._controller.setModel(model, { iconUrl: newValue ?? undefined });
          break;
        }
        case "effort":
          this._controller.setEffort(newValue ?? 2);
          break;
        case "theme":
          this._controller.setTheme(newValue || "light");
          break;
        case "speed":
          this._controller.setSpeed(newValue ?? 2.5);
          break;
        case "paused":
          if (parseBoolAttr(this, "paused") === true) this._controller.pause();
          else this._controller.resume();
          break;
        case "reduced-motion":
          this._controller.setReducedMotion(parseBoolAttr(this, "reduced-motion"));
          break;
        case "aria-label":
          if (newValue) {
            this._canvas.setAttribute("role", "img");
            this._canvas.setAttribute("aria-label", newValue);
            this._canvas.removeAttribute("aria-hidden");
          } else {
            this._canvas.removeAttribute("role");
            this._canvas.removeAttribute("aria-label");
            this._canvas.setAttribute("aria-hidden", "true");
          }
          break;
      }
    }

    setEffort(value) {
      this.setAttribute("effort", String(value));
      this._controller?.setEffort(value);
    }

    setModel(name, options) {
      if (name != null) this.setAttribute("model", String(name));
      if (options && "iconUrl" in options) {
        if (options.iconUrl == null) this.removeAttribute("icon-url");
        else this.setAttribute("icon-url", String(options.iconUrl));
      }
      this._controller?.setModel(name, options);
    }

    setTheme(theme) {
      this.setAttribute("theme", String(theme));
      this._controller?.setTheme(theme);
    }

    setSpeed(speed) {
      this.setAttribute("speed", String(speed));
      this._controller?.setSpeed(speed);
    }

    pause() {
      this.setAttribute("paused", "");
      this._controller?.pause();
    }

    resume() {
      this.removeAttribute("paused");
      this._controller?.resume();
    }

    getState() {
      return this._controller ? this._controller.getState() : null;
    }
  }

  function defineModelMotionElement(tagName = "licy-model-motion") {
    if (typeof customElements === "undefined") return false;
    if (!customElements.get(tagName)) {
      customElements.define(tagName, LicyModelMotionElement);
    }
    return true;
  }

  defineModelMotionElement();

  return { LicyModelMotionElement, defineModelMotionElement };
});
