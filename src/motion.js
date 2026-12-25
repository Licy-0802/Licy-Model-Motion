/* Licy Model Motion — MIT; see LICENSE and THIRD_PARTY_NOTICES.md. */
(() => {
  const brandLogos = window.LicyModelIcons ?? {};
  const gallery = document.querySelector("[data-licy-gallery]");
  const defs = [
    [
      "Gemini",
      "✦",
      "彩虹星云",
      "nebula",
      ["#3186FF", "#08B962", "#F94543"],
      ["Neon", "Carbon", "Helium", "Hydrogen"],
    ],
    [
      "GPT",
      "✳",
      "银雾星标",
      "gpt-vortex",
      ["#171717", "#55585c", "#262626"],
      ["Astra", "Sol", "Luna", "Terra"],
    ],
    [
      "Claude",
      "✺",
      "晨曦星尘",
      "claude-ember",
      ["#D97757", "#DA9075", "#AF573A"],
      ["Opus 5.5", "Sonnet 5.5"],
    ],
    [
      "DeepSeek",
      "≈",
      "蓝鲸星海",
      "deep-shoal",
      ["#4D6BFE", "#7594ff", "#3a55dc"],
      ["V4 Pro", "V4 Flash"],
    ],
    [
      "Qwen",
      "◆",
      "星云棱镜",
      "qwen-cloud",
      ["#082dff", "#7066ee", "#2946c8"],
      ["Qwen4 Max", "Qwen4 Plus"],
    ],
    [
      "GLM",
      "▥",
      "黑曜光场",
      "glm-obsidian",
      ["#353535", "#757575", "#222222"],
      ["GLM-5.4", "GLM-5.3"],
    ],
    [
      "MiniMax",
      "✧",
      "红曜琉璃",
      "minimax-ruby",
      ["#FE603C", "#E2167E", "#D63B3B"],
      ["M4", "M4 Highspeed"],
    ],
    [
      "Grok",
      "◈",
      "黑洞余辉",
      "grok-eclipse",
      ["#303030", "#87898b", "#181818"],
      ["Grok 4", "Grok 4 Fast"],
    ],
    [
      "其他模型",
      "◌",
      "随机通用",
      "other-random",
      ["#a07e45", "#d1ac59", "#95713b"],
      ["Custom model A", "Custom model B", "Custom model C"],
    ],
  ];

  const levels = ["Low", "Medium", "High", "XHigh"],
    cn = ["低", "中", "高", "极高"],
    items = [];
  let paused = false,
    themeDark = false,
    motionSpeed = 2.5;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const random = (i, k = 1) => {
    let x = Math.sin(i * 76.823 + k * 31.367) * 43758.5453;
    return x - Math.floor(x);
  };
  function rounded(c, x, y, w, h, r) {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
  }

  function buildSprite(it, ready) {
    const icon = brandLogos[it.family];
    if (!icon) return;
    const img = new Image();
    img.onload = () => {
      const cv = document.createElement("canvas");
      cv.width = cv.height = 64;
      const cx = cv.getContext("2d");
      cx.drawImage(img, 0, 0, 64, 64);
      it.sprite = cv;
      ready();
    };
    img.src = icon.color;
  }
  function logo(it, x, y, size, alpha, angle = 0) {
    if (alpha < 0.03) return;
    const c = it.c,
      mark = it.sprite;
    c.save();
    c.globalAlpha = alpha;
    c.translate(x, y);
    c.rotate(angle);
    if (mark) {
      c.drawImage(mark, -size / 2, -size / 2, size, size);
    } else {
      c.strokeStyle = "#ac8534";
      c.lineWidth = 1;
      c.beginPath();
      c.arc(0, 0, size * 0.37, 0, Math.PI * 2);
      c.stroke();
      c.beginPath();
      c.arc(0, 0, size * 0.13, 0, Math.PI * 2);
      c.fillStyle = "#ac8534";
      c.fill();
    }
    c.restore();
  }
  if (gallery)
    for (const [family, mark, title, kind, palette, models] of defs) {
      const e = document.createElement("section");
      e.className = "card";
      e.dataset.kind = kind;
      e.style.setProperty("--accent", palette[2]);
      const branded = brandLogos[family],
        header = branded
          ? '<img alt="' + family + '" src="' + branded.color + '">'
          : mark;
      const options = models.map((x) => "<option>" + x + "</option>").join("");
      e.innerHTML =
        '<div class="cardtop"><div class="brand"><span class="mark ' +
        (["GPT", "Grok", "GLM"].includes(family) ? "monochrome" : "") +
        '">' +
        header +
        "</span>" +
        family +
        '</div><span class="family">' +
        title +
        '</span></div><div class="head"><div class="bars">' +
        [6, 10, 14, 18]
          .map((h) => '<i style="height:' + h + 'px"></i>')
          .join("") +
        '</div><div><div class="level"></div><div class="model"></div></div><span class="count"></span></div><div class="rail"><canvas class="fx"></canvas><div class="ticks"></div><div class="knob-track"><div class="thumb"></div></div><input aria-label="' +
        family +
        ' 推理强度" type="range" min="0" max="3" step="1" value="2"></div><div class="labels">' +
        levels
          .map((l, i) => '<button data-index="' + i + '">' + l + "</button>")
          .join("") +
        '</div><div class="foot"><span>模型 Logo 粒子</span><select aria-label="' +
        family +
        ' 模型">' +
        options +
        "</select></div>";
      gallery.append(e);
      if (["GPT", "DeepSeek", "Qwen"].includes(family))
        e.querySelector(".foot").firstChild.textContent =
          family === "GPT"
            ? "透明银灰 / 稀疏黑色标志"
            : family === "DeepSeek"
              ? "蓝色鲸鱼 Logo 星尘"
              : "蓝紫渐变 / 微型 Logo 流动";
      if (family === "GLM")
        e.querySelector(".foot").firstChild.textContent =
          "黑曜玻璃 / 白色 Logo";
      if (family === "MiniMax")
        e.querySelector(".foot").firstChild.textContent =
          "深酒红玻璃 / 红橙 Logo";
      if (family === "Grok")
        e.querySelector(".foot").firstChild.textContent = "深邃空间 / 黑洞光晕";
      const range = e.querySelector("input"),
        can = e.querySelector("canvas"),
        ctx = can.getContext("2d"),
        sel = e.querySelector("select");
      e.querySelector(".ticks").innerHTML = levels
        .map(
          (_, i) =>
            '<span class="tick" style="--x:' + (100 * i) / 3 + '%"></span>',
        )
        .join("");
      const it = {
        e,
        range,
        can,
        c: ctx,
        palette,
        kind,
        family,
        sel,
        level: 2,
        visual: 2 / 3,
        chosen: 2 / 3,
        burst: 0,
        last: 0,
      };
      items.push(it);
      buildSprite(it, () => draw(it, it.last || 0));
      function apply(i, notify = true) {
        i = +i;
        if (it.level !== i && notify) {
          it.burst = 1;
          const lab = e.querySelector(".level");
          if (!reduced.matches)
            lab.animate(
              [
                { opacity: 0.3, transform: "translateY(3px)" },
                { opacity: 1, transform: "none" },
              ],
              { duration: 220, easing: "ease-out" },
            );
        }
        it.level = i;
        it.chosen = i / 3;
        if (paused || reduced.matches) {
          it.visual = it.chosen;
          it.burst = 0;
        }
        range.value = i;
        range.setAttribute("aria-valuetext", levels[i]);
        e.querySelector(".level").textContent = cn[i];
        e.dataset.level = i;
        e.querySelector(".count").textContent = i + 1 + "/4";
        e.querySelectorAll(".bars i").forEach((el, j) =>
          el.classList.toggle("on", j <= i),
        );
        e.querySelectorAll(".labels button").forEach((el, j) =>
          el.classList.toggle("current", j === i),
        );
        e.querySelectorAll(".tick").forEach((el, j) =>
          el.classList.toggle("on", j <= i),
        );
        draw(it, it.last || 0);
      }
      it.apply = apply;
      range.addEventListener("input", () => apply(range.value));
      e.querySelectorAll(".labels button").forEach(
        (b) => (b.onclick = () => apply(b.dataset.index)),
      );
      function geminiShade(idx) {
        return [0, 1, 2, 3].map((i) => ((idx + i) % 3) * 0.015);
      }
      function sampleGeminiShade(it, now) {
        const g = it.geminiColor;
        if (!g) return geminiShade(0);
        const u = reduced.matches
          ? 1
          : Math.max(0, Math.min(1, (now - g.start) / 260));
        const k = 1 - Math.pow(1 - u, 3);
        return g.from.map((a, j) => a + (g.to[j] - a) * k);
      }
      function randomOther() {
        const prev = it.otherStyle,
          choice =
            prev === undefined
              ? Math.floor(Math.random() * 3)
              : (prev + 1 + Math.floor(Math.random() * 2)) % 3;
        it.otherStyle = choice;
        const titles = ["暖金星砂", "青瓷浮光", "珠光晶雾"],
          accents = themeDark
            ? ["#e0c791", "#a4d6b8", "#ddd9e0"]
            : ["#987338", "#487a5e", "#777580"];
        e.querySelector(".family").textContent = "随机 · " + titles[choice];
        e.querySelector(".foot").firstChild.textContent = titles[choice];
        e.style.setProperty("--accent", accents[choice]);
        if (prev !== undefined && !reduced.matches)
          can.animate([{ opacity: 0.3 }, { opacity: 1 }], {
            duration: 220,
            easing: "ease-out",
          });
        draw(it, it.last || 0);
      }
      if (family === "其他模型") {
        const b = document.createElement("button");
        b.textContent = "随机换款";
        b.className = "random-preview";
        b.onclick = randomOther;
        e.querySelector(".foot").insertBefore(b, sel);
        it.randomOther = randomOther;
      }
      function model() {
        const label = e.querySelector(".model"),
          next =
            (family === "其他模型" ||
            sel.value.toLowerCase().startsWith(family.toLowerCase())
              ? ""
              : family + " ") + sel.value;
        const idx = sel.selectedIndex,
          changed = it.variant !== undefined && it.variant !== idx;
        if (family === "Gemini") {
          const now = performance.now(),
            current = sampleGeminiShade(it, now),
            target = geminiShade(idx);
          it.geminiColor = {
            from: it.variant === undefined ? target : current,
            to: target,
            start: now,
          };
          // No restart, burst flash or cancellation of the running particle field when selecting a variant.
          if (changed && !reduced.matches) {
            const currentOpacity = Number(getComputedStyle(label).opacity);
            it.modelMotion?.cancel();
            label.textContent = next;
            it.modelMotion = label.animate(
              [
                {
                  opacity: Math.min(0.85, currentOpacity),
                  transform: "translateY(1px)",
                },
                { opacity: 1, transform: "translateY(0)" },
              ],
              { duration: 160, easing: "cubic-bezier(.2,.8,.2,1)" },
            );
          } else label.textContent = next;
        } else {
          label.textContent = next;
          it.burst = 0.9;
        }
        it.variant = idx;
        const accent =
          family === "Gemini"
            ? "#2869d8"
            : family === "GPT" || family === "Grok" || family === "GLM"
              ? themeDark
                ? "#f1f1f1"
                : "#171717"
              : family === "MiniMax"
                ? "#D63B3B"
                : palette[(idx + 2) % 3];
        e.style.setProperty("--accent", accent);
        if (family === "其他模型" && (changed || it.otherStyle === undefined))
          randomOther();
        if (family === "Gemini" && changed && reduced.matches)
          draw(it, it.last || 0);
      }
      if (family === "Gemini")
        it.sampleShade = (now) => sampleGeminiShade(it, now);
      sel.onchange = model;
      model();
      apply(2, false);
      new ResizeObserver(() => {
        const w = can.clientWidth,
          h = can.clientHeight,
          d = Math.min(devicePixelRatio || 1, 2);
        can.width = Math.round(w * d);
        can.height = Math.round(h * d);
        it.w = w;
        it.h = h;
        it.d = d;
        draw(it, it.last || 0);
      }).observe(can);
    }
  // The moving monochrome starfield follows the reference's horizontal motion principle;
  // rendering, geometry and density here are original. Other providers use independent shapes.
  function drawGPT(it, t, e, dark) {
    const { c, w, h, kind } = it,
      pad = 15,
      a = pad,
      b = w - pad,
      span = Math.max(1, b - a),
      tip = a + span * e;

    const fract = (x) => x - Math.floor(x);

    // Approved GPT 02: preserve the gallery's mist structure, density and movement.
    const rnd = (i, k = 1) =>
      fract(Math.sin(i * 76.823 + k * 31.367) * 43758.5453);
    const hh = (h * 26) / 32,
      y = (h - hh) / 2,
      mid = h / 2,
      edge = Math.min(w - 2, tip + 10);
    const delta = Math.max(0, Math.min(0.25, t - (it.gptMistClock ?? t)));
    it.gptMistClock = t;
    it.gptMistPhase = (it.gptMistPhase || 0) + delta * (0.3 + e * 1.3);
    const phase = it.gptMistPhase;
    rounded(c, 1, y, w - 2, hh, hh / 2);
    c.fillStyle = dark ? "#33353b" : "#ece9e5";
    c.fill();
    if (span * e > 1) {
      c.save();
      rounded(c, 1, y, edge, hh, Math.min(hh / 2, edge / 2));
      c.clip();
      const fill = c.createLinearGradient(1, 0, 1 + tip, h);
      fill.addColorStop(0, dark ? "#303239" : "#c8cacf");
      fill.addColorStop(0.52, dark ? "#5d606a" : "#92959b");
      fill.addColorStop(1, dark ? "#888a94" : "#85888e");
      c.fillStyle = fill;
      c.fillRect(0, y, tip + 12, hh);
      for (let j = 0; j < 4; j++) {
        const gx = fract(j * 0.25 + phase * 0.18) * tip,
          rg = c.createRadialGradient(
            gx,
            mid,
            0,
            gx,
            mid,
            Math.max(18, tip * 0.26),
          );
        rg.addColorStop(0, "#ffffff39");
        rg.addColorStop(1, "#ffffff00");
        c.fillStyle = rg;
        c.fillRect(0, y, tip + 12, hh);
      }
      for (let i = 0; i < 28; i++) {
        const v = Math.min(1, Math.max(0, e * 28 - i + 0.6)),
          u = fract(i * 0.618 - phase * (0.3 + rnd(i, 4) * 0.08)),
          x = 4 + u * (tip - 3),
          py = (h * (8 + rnd(i, 6) * 16)) / 32,
          f = Math.min(1, u * 16, (1 - u) * 16);
        if (i % 2 === 0) {
          logo(
            it,
            x,
            py,
            3.6 + rnd(i, 1) * 1.6,
            v * f * (0.72 + rnd(i, 2) * 0.28),
          );
        } else {
          c.globalAlpha = v * f * 0.65;
          c.beginPath();
          c.arc(x, py, 0.55 + rnd(i, 8) * 0.7, 0, Math.PI * 2);
          c.fillStyle = dark ? "#fff" : "#18191d";
          c.fill();
          c.globalAlpha = 1;
        }
      }
      c.restore();
      c.globalAlpha = 1;
    }
  }
  function draw(it, t, dark = themeDark) {
    const { c, w, h, d, kind } = it;
    if (!w || !h) return;
    const target = it.chosen;
    const renderNow = performance.now();
    if (it.family === "Gemini") {
      const dt = Math.max(
        0,
        Math.min(0.05, (renderNow - (it.lastRenderNow ?? renderNow)) / 1000),
      );
      it.lastRenderNow = renderNow;
      it.visual = reduced.matches
        ? target
        : it.visual + (target - it.visual) * (1 - Math.exp(-dt / 0.07));
    } else
      it.visual = reduced.matches
        ? target
        : it.visual + (target - it.visual) * 0.21;
    if (Math.abs(target - it.visual) < 0.001) it.visual = target;
    const energy = it.visual,
      L = 30 + (w - 30) * energy,
      speed = 0.34 + energy * 1.36;
    if (it.family === "Gemini") {
      const elapsed = Math.max(
        0,
        Math.min(0.25, t - (it.lastGeminiClock ?? t)),
      );
      it.lastGeminiClock = t;
      it.geminiFlow = (it.geminiFlow || 0) + elapsed * speed;
    }
    c.setTransform(d, 0, 0, d, 0, 0);
    c.clearRect(0, 0, w, h);
    it.e.style.setProperty("--pos", energy * 100 + "%");
    if (kind === "claude-ember") {
      const a = 15,
        tip = a + (w - 30) * energy,
        active = Math.min(w - 2, tip + 10),
        top = (h * 3) / 32,
        hh = (h * 26) / 32,
        mid = h / 2;
      const fract = (x) => x - Math.floor(x),
        rnd = (i, k = 1) =>
          fract(Math.sin(i * 76.823 + k * 31.367) * 43758.5453);
      const delta = Math.max(0, Math.min(0.25, t - (it.claudeClock ?? t)));
      it.claudeClock = t;
      it.claudePhase = (it.claudePhase || 0) + delta * (0.3 + energy * 1.3);
      const phase = it.claudePhase;
      rounded(c, 1, top, w - 2, hh, hh / 2);
      c.fillStyle = dark ? "#372b27" : "#efe5dc";
      c.fill();
      if ((w - 30) * energy > 1) {
        c.save();
        rounded(c, 1, top, active, hh, Math.min(active / 2, hh / 2));
        c.clip();
        const g = c.createLinearGradient(0, top, tip, hh);
        g.addColorStop(0, dark ? "#664038" : "#fff0dc");
        g.addColorStop(0.45, dark ? "#865545" : "#f8d1aa");
        g.addColorStop(1, dark ? "#a7543b" : "#e8a28c");
        c.fillStyle = g;
        c.fillRect(0, top, active, hh);
        for (let k = 0; k < 3; k++) {
          const x = fract(k / 3 + phase * 0.14) * active,
            rg = c.createRadialGradient(
              x,
              mid,
              0,
              x,
              mid,
              Math.max(22, active * 0.24),
            );
          rg.addColorStop(0, ["#fff6ddaa", "#ffb17e77", "#ffedd1aa"][k]);
          rg.addColorStop(1, "#ffffff00");
          c.globalAlpha = 0.88;
          c.fillStyle = rg;
          c.fillRect(0, top, active, hh);
          c.globalAlpha = 1;
        }
        for (let i = 0; i < 30; i++) {
          const vis = Math.min(1, Math.max(0, energy * 30 - i + 0.6)),
            u = fract(i * 0.61803399 - phase * (0.32 + rnd(i, 4) * 0.035)),
            x = 4 + u * (active - 7),
            y =
              (h * (7 + rnd(i, 6) * 18 + Math.sin(phase * 1.2 + i) * 1.1)) / 32,
            f = Math.min(1, u * 18, (1 - u) * 18);
          if (i % 5 !== 0)
            logo(
              it,
              x,
              y,
              3.2 + rnd(i, 1) * 2.3,
              vis *
                f *
                (0.48 + 0.52 * (0.5 + 0.5 * Math.sin(phase * 2 + i * 1.4))),
            );
          else {
            c.globalAlpha = vis * f;
            c.beginPath();
            c.arc(x, y, 0.7, 0, Math.PI * 2);
            c.fillStyle = "#d9775790";
            c.fill();
            c.globalAlpha = 1;
          }
        }
        c.restore();
      }
      it.last = t;
      it.burst *= 0.91;
      return;
    }
    if (kind === "deep-shoal") {
      const tip = 15 + (w - 30) * energy,
        active = Math.min(w - 2, tip + 10),
        top = (h * 3) / 32,
        hh = (h * 26) / 32,
        mid = h / 2;
      const fract = (x) => x - Math.floor(x),
        rnd = (i, k = 1) =>
          fract(Math.sin(i * 76.823 + k * 31.367) * 43758.5453);
      const delta = Math.max(0, Math.min(0.25, t - (it.deepClock ?? t)));
      it.deepClock = t;
      it.deepPhase = (it.deepPhase || 0) + delta * (0.3 + energy * 1.3);
      const phase = it.deepPhase;
      rounded(c, 1, top, w - 2, hh, hh / 2);
      c.fillStyle = dark ? "#242a42" : "#e9edf8";
      c.fill();
      if ((w - 30) * energy > 1) {
        c.save();
        rounded(c, 1, top, active, hh, Math.min(active / 2, hh / 2));
        c.clip();
        const g = c.createLinearGradient(0, top, tip, hh);
        g.addColorStop(0, dark ? "#233e68" : "#e0f4ff");
        g.addColorStop(0.46, dark ? "#304ba1" : "#b7d6ff");
        g.addColorStop(1, dark ? "#434883" : "#aebaff");
        c.fillStyle = g;
        c.fillRect(0, top, active, hh);
        for (let k = 0; k < 3; k++) {
          const x = fract(k / 3 + phase * 0.17) * active,
            rg = c.createRadialGradient(
              x,
              mid,
              0,
              x,
              mid,
              Math.max(22, active * 0.24),
            );
          rg.addColorStop(0, ["#efffffaa", "#c4d2ff99", "#dfeeffaa"][k]);
          rg.addColorStop(1, "#ffffff00");
          c.globalAlpha = 0.8;
          c.fillStyle = rg;
          c.fillRect(0, top, active, hh);
          c.globalAlpha = 1;
        }
        for (let i = 0; i < 32; i++) {
          const v = Math.min(1, Math.max(0, energy * 32 - i + 0.6)),
            u = fract(i * 0.61803399 - phase * (0.33 + rnd(i, 4) * 0.05)),
            x = 4 + u * (active - 7),
            y = (h * (7 + rnd(i, 6) * 18 + Math.sin(phase + i) * 1.2)) / 32,
            f = Math.min(1, u * 18, (1 - u) * 18);
          logo(
            it,
            x,
            y,
            3.4 + rnd(i, 1) * 2.7,
            v * f * (0.52 + 0.48 * (0.5 + 0.5 * Math.sin(phase * 2 + i * 1.4))),
          );
        }
        c.restore();
      }
      it.last = t;
      it.burst *= 0.91;
      return;
    }
    if (kind === "other-random") {
      const tip = 15 + (w - 30) * energy,
        active = Math.min(w - 2, tip + 10),
        top = (h * 3) / 32,
        hh = (h * 26) / 32,
        mid = h / 2;
      const fract = (x) => x - Math.floor(x),
        rnd = (i, k = 1) =>
          fract(Math.sin(i * 76.823 + k * 31.367) * 43758.5453);
      const delta = Math.max(0, Math.min(0.25, t - (it.otherClock ?? t)));
      it.otherClock = t;
      it.otherPhase = (it.otherPhase || 0) + delta * (0.3 + energy * 1.3);
      const phase = it.otherPhase,
        style = it.otherStyle ?? 0;
      rounded(c, 1, top, w - 2, hh, hh / 2);
      c.fillStyle = dark ? "#393832" : "#ebe8e2";
      c.fill();
      if ((w - 30) * energy > 1) {
        c.save();
        rounded(c, 1, top, active, hh, Math.min(active / 2, hh / 2));
        c.clip();
        const colors =
          style === 0
            ? dark
              ? ["#785f38", "#8a6b38", "#6d5737"]
              : ["#fff1d6", "#ead6aa", "#dcc18a"]
            : style === 1
              ? dark
                ? ["#405e54", "#557b66", "#486653"]
                : ["#e6f2eb", "#b5d2bf", "#a2c2a8"]
              : dark
                ? ["#696b77", "#827b80", "#77747c"]
                : ["#f7f5f2", "#ded8dd", "#d6dce4"];
        const g = c.createLinearGradient(0, top, tip, top + hh);
        g.addColorStop(0, colors[0]);
        g.addColorStop(0.5, colors[1]);
        g.addColorStop(1, colors[2]);
        c.fillStyle = g;
        c.fillRect(0, top, active, hh);
        const accents = dark
          ? ["#fff1ce", "#e8fff2", "#fffaf4"]
          : ["#a77e3c", "#487a5e", "#85818e"];
        const n = style === 1 ? 4 : 3;
        for (let k = 0; k < n; k++) {
          let u = fract(phase * (style === 2 ? 0.12 : 0.16) + k / n),
            x = u * active,
            rg = c.createRadialGradient(
              x,
              mid,
              0,
              x,
              mid,
              Math.max(22, active * (style === 1 ? 0.18 : 0.24)),
            );
          rg.addColorStop(0, ["#fffae5b5", "#effff6aa", "#ffffffc0"][style]);
          rg.addColorStop(1, "#ffffff00");
          c.globalAlpha = Math.sin(Math.PI * u) ** (style === 0 ? 1 : 2);
          c.fillStyle = rg;
          c.fillRect(0, top, active, hh);
          c.globalAlpha = 1;
        }
        function spark(x, y, r, a) {
          if (a < 0.02) return;
          c.save();
          c.globalAlpha = a;
          c.fillStyle = accents[style];
          c.beginPath();
          c.moveTo(x, y - r);
          c.quadraticCurveTo(x + r * 0.23, y - r * 0.23, x + r, y);
          c.quadraticCurveTo(x + r * 0.23, y + r * 0.23, x, y + r);
          c.quadraticCurveTo(x - r * 0.23, y + r * 0.23, x - r, y);
          c.quadraticCurveTo(x - r * 0.23, y - r * 0.23, x, y - r);
          c.fill();
          c.restore();
        }
        const count = style === 0 ? 35 : 38;
        for (let i = 0; i < count; i++) {
          const vis = Math.min(1, Math.max(0, energy * count - i + 0.6));
          let x, y, f, r, a;
          if (style === 0) {
            const u = fract(i * 0.61803399 - phase * (0.28 + rnd(i, 4) * 0.05));
            x = 4 + u * (active - 8);
            y = (h * (7 + rnd(i, 6) * 18)) / 32;
            f = Math.min(1, u * 18, (1 - u) * 18);
            r = 1.3 + rnd(i, 1) * 1.3;
            a =
              vis *
              f *
              (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(phase * 2 + i * 1.4)));
          } else if (style === 1) {
            x = 5 + fract(i * 0.61803399) * (active - 10);
            y = (h * (7 + rnd(i, 8) * 18)) / 32;
            const pulse =
              (0.5 + 0.5 * Math.cos(phase * 2.7 - x * 0.039 + i * 0.08)) ** 1.6;
            r = 1.3 + rnd(i, 4) * 0.8 + pulse * 0.35;
            a = vis * (0.22 + 0.73 * pulse);
          } else {
            const u = fract(rnd(i, 2) + phase * (0.25 + rnd(i, 9) * 0.23));
            f = Math.sin(Math.PI * u) ** 2;
            x = 5 + fract(i * 0.61803399) * (active - 10) + (u - 0.5) * 6;
            y = (h * (7 + rnd(i, 6) * 18)) / 32;
            r = 1.4 + rnd(i, 1) * 1.05 + f * 0.45;
            a = vis * f;
          }
          spark(x, y, r, a);
        }
        c.restore();
      }
      it.last = t;
      it.burst *= 0.91;
      return;
    }
    if (kind === "grok-eclipse") {
      const tip = 15 + (w - 30) * energy,
        active = Math.min(w - 2, tip + 10),
        top = (h * 3) / 32,
        hh = (h * 26) / 32,
        mid = h / 2;
      const fract = (x) => x - Math.floor(x),
        rnd = (i, k = 1) =>
          fract(Math.sin(i * 76.823 + k * 31.367) * 43758.5453);
      const delta = Math.max(0, Math.min(0.25, t - (it.grokClock ?? t)));
      it.grokClock = t;
      it.grokPhase = (it.grokPhase || 0) + delta * (0.3 + energy * 1.3);
      const phase = it.grokPhase;
      rounded(c, 1, top, w - 2, hh, hh / 2);
      c.fillStyle = dark ? "#383a41" : "#e4e3e3";
      c.fill();
      if ((w - 30) * energy > 1) {
        c.save();
        rounded(c, 1, top, active, hh, Math.min(active / 2, hh / 2));
        c.clip();
        const g = c.createLinearGradient(0, top, tip, top + hh);
        g.addColorStop(0, "#222630");
        g.addColorStop(0.5, "#343b46");
        g.addColorStop(1, "#101419");
        c.fillStyle = g;
        c.fillRect(0, top, active, hh);
        for (let k = 0; k < 3; k++) {
          const u = fract(phase * 0.13 + k / 3),
            x = u * active,
            fade = Math.sin(Math.PI * u),
            rg = c.createRadialGradient(
              x,
              mid,
              0,
              x,
              mid,
              Math.max(25, active * 0.14),
            );
          rg.addColorStop(0, "#edf1ff92");
          rg.addColorStop(1, "#ffffff00");
          c.globalAlpha = fade * 0.8;
          c.fillStyle = rg;
          c.fillRect(0, top, active, hh);
          const shadow = c.createRadialGradient(x, mid, 0, x, mid, 11);
          shadow.addColorStop(0, "#101318ed");
          shadow.addColorStop(0.53, "#171c24b8");
          shadow.addColorStop(1, "#10131800");
          c.globalAlpha = fade;
          c.fillStyle = shadow;
          c.fillRect(0, top, active, hh);
          c.globalAlpha = 1;
        }
        const source = it.sprite;
        if (source && !it.whiteGrok) {
          const cv = document.createElement("canvas");
          cv.width = cv.height = 64;
          const cx = cv.getContext("2d");
          cx.drawImage(source, 0, 0, 64, 64);
          cx.globalCompositeOperation = "source-in";
          cx.fillStyle = "#fff";
          cx.fillRect(0, 0, 64, 64);
          it.whiteGrok = cv;
        }
        if (it.whiteGrok)
          for (let i = 0; i < 40; i++) {
            const vis = Math.min(1, Math.max(0, energy * 40 - i + 0.6)),
              u = fract(i * 0.61803399 - phase * (0.26 + rnd(i, 4) * 0.065)),
              f = Math.min(1, u * 17, (1 - u) * 17),
              x = 4 + u * (active - 8),
              y = (h * (7 + rnd(i, 6) * 18)) / 32,
              size = 3.3 + rnd(i, 7) * 1.9;
            c.globalAlpha =
              vis *
              f *
              (0.36 + 0.64 * (0.5 + 0.5 * Math.sin(phase * 2.2 + i * 2.4)));
            c.drawImage(it.whiteGrok, x - size / 2, y - size / 2, size, size);
          }
        c.globalAlpha = 1;
        c.restore();
      }
      it.last = t;
      it.burst *= 0.91;
      return;
    }
    if (kind === "minimax-ruby") {
      const tip = 15 + (w - 30) * energy,
        active = Math.min(w - 2, tip + 10),
        top = (h * 3) / 32,
        hh = (h * 26) / 32,
        mid = h / 2;
      const fract = (x) => x - Math.floor(x),
        rnd = (i, k = 1) =>
          fract(Math.sin(i * 76.823 + k * 31.367) * 43758.5453);
      const delta = Math.max(0, Math.min(0.25, t - (it.miniClock ?? t)));
      it.miniClock = t;
      it.miniPhase = (it.miniPhase || 0) + delta * (0.3 + energy * 1.3);
      const phase = it.miniPhase;
      rounded(c, 1, top, w - 2, hh, hh / 2);
      c.fillStyle = dark ? "#432d32" : "#f0e4e5";
      c.fill();
      if ((w - 30) * energy > 1) {
        c.save();
        rounded(c, 1, top, active, hh, Math.min(active / 2, hh / 2));
        c.clip();
        const g = c.createLinearGradient(0, top, tip, top + hh);
        g.addColorStop(0, "#8c3445");
        g.addColorStop(0.5, "#6e253c");
        g.addColorStop(1, "#461e2b");
        c.fillStyle = g;
        c.fillRect(0, top, active, hh);
        for (let k = 0; k < 4; k++) {
          let u = fract(phase * 0.13 + k / 4),
            x = u * active,
            y = mid + (Math.sin(k) * 5 * h) / 32,
            rg = c.createRadialGradient(
              x,
              y,
              0,
              x,
              y,
              Math.max(22, active * 0.18),
            );
          rg.addColorStop(0, "#ed7f7070");
          rg.addColorStop(1, "#ffffff00");
          c.globalAlpha = 0.85;
          c.fillStyle = rg;
          c.fillRect(0, top, active, hh);
          c.globalAlpha = 1;
        }
        for (let i = 0; i < 40; i++) {
          let vis = Math.min(1, Math.max(0, energy * 40 - i + 0.6)),
            u = fract(i * 0.61803399 - phase * (0.28 + rnd(i, 4) * 0.06)),
            x = 4 + u * (active - 8),
            y = (h * (7 + rnd(i, 6) * 18)) / 32,
            f = Math.min(1, u * 17, (1 - u) * 17),
            pulse = 0.5 + 0.5 * Math.sin(phase * 1.8 + i * 2.4);
          logo(it, x, y, 3.4 + rnd(i, 7) * 2.2, vis * f * (0.4 + 0.6 * pulse));
          if (i % 5 === 0) {
            c.fillStyle = "rgba(255,205,178," + vis * f * pulse * 0.8 + ")";
            c.beginPath();
            c.arc(x + 1, y, 0.54 + pulse * 0.44, 0, Math.PI * 2);
            c.fill();
          }
        }
        c.restore();
      }
      it.last = t;
      it.burst *= 0.91;
      return;
    }
    if (kind === "glm-obsidian") {
      const tip = 15 + (w - 30) * energy,
        active = Math.min(w - 2, tip + 10),
        top = (h * 3) / 32,
        hh = (h * 26) / 32,
        mid = h / 2;
      const fract = (x) => x - Math.floor(x),
        rnd = (i, k = 1) =>
          fract(Math.sin(i * 76.823 + k * 31.367) * 43758.5453);
      const delta = Math.max(0, Math.min(0.25, t - (it.glmClock ?? t)));
      it.glmClock = t;
      it.glmPhase = (it.glmPhase || 0) + delta * (0.3 + energy * 1.3);
      const phase = it.glmPhase;
      rounded(c, 1, top, w - 2, hh, hh / 2);
      c.fillStyle = dark ? "#37383c" : "#e4e4e4";
      c.fill();
      if ((w - 30) * energy > 1) {
        c.save();
        rounded(c, 1, top, active, hh, Math.min(active / 2, hh / 2));
        c.clip();
        const g = c.createLinearGradient(0, top, tip, top + hh);
        g.addColorStop(0, "#5d5f64");
        g.addColorStop(0.45, "#36373b");
        g.addColorStop(1, "#202124");
        c.fillStyle = g;
        c.fillRect(0, top, active, hh);
        for (let k = 0; k < 3; k++) {
          const x = fract(phase * 0.14 + k / 3) * active,
            rg = c.createRadialGradient(
              x,
              mid,
              0,
              x,
              mid,
              Math.max(24, active * 0.23),
            );
          rg.addColorStop(0, "#ffffff31");
          rg.addColorStop(1, "#ffffff00");
          c.fillStyle = rg;
          c.fillRect(0, top, active, hh);
        }
        const source = it.sprite;
        if (source && !it.whiteGLM) {
          const cv = document.createElement("canvas");
          cv.width = cv.height = 64;
          const cx = cv.getContext("2d");
          cx.drawImage(source, 0, 0, 64, 64);
          cx.globalCompositeOperation = "source-in";
          cx.fillStyle = "#fff";
          cx.fillRect(0, 0, 64, 64);
          it.whiteGLM = cv;
        }
        if (it.whiteGLM)
          for (let i = 0; i < 34; i++) {
            const vis = Math.min(1, Math.max(0, energy * 34 - i + 0.7)),
              u = fract(i * 0.61803399 - phase * (0.23 + rnd(i, 7) * 0.055)),
              f = Math.min(1, u * 16, (1 - u) * 16),
              x = 4 + u * (active - 8),
              y = (h * (7 + rnd(i, 6) * 18)) / 32,
              size = 3.3 + rnd(i, 4) * 2.2;
            c.globalAlpha =
              vis *
              f *
              (0.26 + 0.7 * (0.5 + 0.5 * Math.sin(phase * 1.8 + i * 2.4)));
            c.drawImage(it.whiteGLM, x - size / 2, y - size / 2, size, size);
          }
        c.globalAlpha = 1;
        c.restore();
      }
      it.last = t;
      it.burst *= 0.91;
      return;
    }
    if (kind === "qwen-cloud") {
      const tip = 15 + (w - 30) * energy,
        active = Math.min(w - 2, tip + 10),
        top = (h * 3) / 32,
        hh = (h * 26) / 32,
        mid = h / 2;
      const fract = (x) => x - Math.floor(x),
        rnd = (i, k = 1) =>
          fract(Math.sin(i * 76.823 + k * 31.367) * 43758.5453);
      const delta = Math.max(0, Math.min(0.25, t - (it.qwenClock ?? t)));
      it.qwenClock = t;
      it.qwenPhase = (it.qwenPhase || 0) + delta * (0.3 + energy * 1.3);
      const phase = it.qwenPhase;
      rounded(c, 1, top, w - 2, hh, hh / 2);
      c.fillStyle = dark ? "#302a42" : "#eae7f4";
      c.fill();
      if ((w - 30) * energy > 1) {
        c.save();
        rounded(c, 1, top, active, hh, Math.min(active / 2, hh / 2));
        c.clip();
        const g = c.createLinearGradient(0, top, tip, top + hh);
        g.addColorStop(0, dark ? "#343769" : "#dce8ff");
        g.addColorStop(0.42, dark ? "#544391" : "#c9ccff");
        g.addColorStop(1, dark ? "#6b478a" : "#dfbcf7");
        c.fillStyle = g;
        c.fillRect(0, top, active, hh);
        for (let k = 0; k < 3; k++) {
          const x = fract(k / 3 + phase * 0.16) * active,
            rg = c.createRadialGradient(
              x,
              mid,
              0,
              x,
              mid,
              Math.max(22, active * 0.24),
            );
          rg.addColorStop(0, ["#f4f9ffbb", "#c6b3ff88", "#ffdefaaa"][k]);
          rg.addColorStop(1, "#ffffff00");
          c.globalAlpha = 0.88;
          c.fillStyle = rg;
          c.fillRect(0, top, active, hh);
          c.globalAlpha = 1;
        }
        for (let i = 0; i < 30; i++) {
          const vis = Math.min(1, Math.max(0, energy * 30 - i + 0.6)),
            u = fract(i * 0.61803399 - phase * (0.31 + rnd(i, 4) * 0.05)),
            x = 4 + u * (active - 7),
            y = (h * (7 + rnd(i, 6) * 18 + Math.sin(phase + i) * 1.3)) / 32,
            f = Math.min(1, u * 18, (1 - u) * 18);
          logo(
            it,
            x,
            y,
            3.5 + rnd(i, 1) * 2.3,
            vis * f * (0.5 + 0.5 * (0.5 + 0.5 * Math.sin(phase * 2 + i * 1.4))),
          );
        }
        c.restore();
      }
      it.last = t;
      it.burst *= 0.91;
      return;
    }
    if (kind === "gpt-vortex") {
      drawGPT(it, t, energy, dark);
      it.last = t;
      it.burst *= 0.91;
      return;
    }
    c.save();
    rounded(c, 0, 0, L, h, h / 2);
    c.clip();
    const pale = (hex, amount = 0.73) => {
      const num = parseInt(hex.slice(1), 16);
      const channels = [(num >> 16) & 255, (num >> 8) & 255, num & 255].map(
        (x) => Math.round(x + (255 - x) * amount),
      );
      return "rgb(" + channels.join(",") + ")";
    };
    const g = c.createLinearGradient(0, 0, L, h),
      strength = 0.8 - energy * 0.1;
    if (it.family === "Gemini") {
      const spectrum = ["#3186FF", "#08B962", "#FABC12", "#F94543"],
        shade = it.sampleShade?.(renderNow) || [0, 0.015, 0.03, 0];
      spectrum.forEach((col, i) =>
        g.addColorStop(i / 3, pale(col, strength + shade[i])),
      );
    }

    c.fillStyle = g;
    c.globalAlpha = 1;
    c.fillRect(0, 0, L, h);
    // Animated large-scale energy field; scale/speed tied to effort.
    if (energy > 0.01) {
      for (let k = 0; k < 3; k++) {
        const phaseTime = it.geminiFlow || 0;
        const x =
            (0.2 + k * 0.3 + Math.sin(phaseTime * 0.62 + k * 2.1) * 0.16) * L,
          y = (0.35 + Math.cos(t * 0.9 + k) * 0.27) * h;
        const rg = c.createRadialGradient(
          x,
          y,
          1,
          x,
          y,
          Math.max(h * 1.4, L * 0.32),
        );
        rg.addColorStop(0, ["#a7ecff", "#ffc2ec", "#ffdfac"][k] + "49");
        rg.addColorStop(1, "#fff0");
        c.globalAlpha = 0.6 + energy * 0.25;
        c.fillStyle = rg;
        c.fillRect(0, 0, L, h);
      }
      for (let i = 0; i < 22; i++) {
        const continuous = it.geminiFlow || 0;
        const phase =
          (i * 0.61803398875 +
            1 -
            ((continuous * (0.17 + random(i, 2) * 0.045)) % 1)) %
          1;
        const x = 6 + phase * Math.max(1, L - 12),
          y = 7 + random(i, 8) * (h - 14) + Math.sin(continuous + i) * 1.7,
          a =
            (0.52 + 0.48 * (0.5 + 0.5 * Math.sin(t * 2.1 + i * 1.27))) *
            (0.8 + energy * 0.2);
        const size = 4.8 + random(i, 4) * 1.8 + energy * 0.4;
        const visibility =
          Math.min(1, Math.max(0, energy * 22 - i + 0.5)) *
          Math.min(1, phase * 14, (1 - phase) * 14);
        logo(it, x, y, size, a * visibility);
      }
    }
    if (it.burst > 0.025) {
      const x = L - h / 2,
        r = (1 - it.burst) * 25 + 3;
      c.globalAlpha = it.burst * 0.65;
      c.strokeStyle = "#fff";
      c.lineWidth = 1.4;
      c.beginPath();
      c.arc(x, h / 2, r, 0, Math.PI * 2);
      c.stroke();
    }
    c.restore();
    c.globalAlpha = 1;
    it.last = t;
    it.burst *= 0.91;
  }
  let last = performance.now(),
    clock = 0,
    paintLast = 0;
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!document.hidden && !reduced.matches) {
      if (!paused) clock += dt * motionSpeed;
      if (now - paintLast > 15) {
        items.forEach((i) => {
          if (
            !paused ||
            (i.family === "Gemini" &&
              (Math.abs(i.visual - i.chosen) > 0.001 ||
                now - (i.geminiColor?.start ?? 0) < 280))
          )
            draw(i, clock);
        });
        paintLast = now;
      }
    }
    if (!reduced.matches) requestAnimationFrame(frame);
  }
  if (items.length) {
    function syncGallery() {
      last = performance.now();
      if (reduced.matches) {
        items.forEach((i) => {
          i.burst = 0;
          draw(i, clock);
        });
      } else requestAnimationFrame(frame);
    }
    reduced.addEventListener("change", syncGallery);
    syncGallery();
  }
  if (items.length) {
    document.querySelector("#max").onclick = () =>
      items.forEach((i) => i.apply(3));
    document.querySelector("#mid").onclick = () =>
      items.forEach((i) => i.apply(1));
    document.querySelector("#mode").onclick = (e) => {
      themeDark = !themeDark;
      document.body.classList.toggle("dark", themeDark);
      e.target.textContent = themeDark ? "浅色预览" : "深色预览";
      items.forEach((i) => {
        if (["GPT", "GLM", "Grok"].includes(i.family))
          i.e.style.setProperty("--accent", themeDark ? "#f1f1f1" : "#171717");
        if (i.family === "其他模型")
          i.e.style.setProperty(
            "--accent",
            (themeDark
              ? ["#e0c791", "#a4d6b8", "#ddd9e0"]
              : ["#987338", "#487a5e", "#777580"])[i.otherStyle ?? 0],
          );
        draw(i, i.last);
      });
    };
    document.querySelector("#speed").onclick = (e) => {
      motionSpeed = motionSpeed === 2.5 ? 4 : motionSpeed === 4 ? 1 : 2.5;
      e.target.textContent = "动效 " + motionSpeed + "×";
    };
    document.querySelector("#pause").onclick = (e) => {
      paused = !paused;
      if (paused)
        items.forEach((i) => {
          i.visual = i.chosen;
          i.burst = 0;
          draw(i, clock);
        });
      e.target.textContent = paused ? "恢复动效" : "暂停动效";
    };
  }

  /**
   * Create an independent canvas animation. The host controls the actual model and effort.
   * No model API or quota calls are performed.
   */
  window.LicyModelMotion = Object.freeze({
    providers: Object.freeze(defs.map(([family]) => family)),
    createRenderer({
      canvas,
      family = "其他模型",
      effort = 2,
      theme = "light",
      speed = 2.5,
      iconUrl,
      host = canvas,
    } = {}) {
      if (!(canvas instanceof HTMLCanvasElement))
        throw new TypeError("canvas must be an HTMLCanvasElement");
      const c = canvas.getContext("2d");
      if (!c) throw new Error("Canvas 2D unavailable");
      const clampEffort = (n) =>
        Math.min(3, Math.max(0, Math.round(Number(n) || 0)));
      let setting = theme === "dark",
        rate = Math.max(0.25, Math.min(4, Number(speed) || 2.5)),
        disposed = false,
        request = 0,
        clock = 0,
        lastTime = performance.now(),
        stopped = false,
        generation = 0;
      const it = {
        c,
        e: host,
        can: canvas,
        w: 0,
        h: 0,
        d: 1,
        chosen: clampEffort(effort) / 3,
        visual: clampEffort(effort) / 3,
        burst: 0,
        last: 0,
        variant: 0,
      };
      function paint() {
        if (disposed) return;
        draw(it, clock, setting);
      }
      function randomOther() {
        it.otherStyle =
          it.otherStyle === undefined
            ? Math.floor(Math.random() * 3)
            : (it.otherStyle + 1 + Math.floor(Math.random() * 2)) % 3;
      }
      function configure(name, url) {
        if (disposed) return;
        const changed = it.modelName !== name;
        it.modelName = name;
        const provider = defs.find((d) => d[0] === name) || defs.at(-1);
        it.family = provider[0];
        it.kind = provider[3];
        if (changed && it.family === "其他模型") randomOther();
        it.sprite = undefined;
        it.whiteGrok = undefined;
        it.whiteGLM = undefined;
        const id = ++generation;
        const asset = url ?? brandLogos[it.family]?.color;
        if (asset) {
          const im = new Image();
          im.onload = () => {
            if (disposed || generation !== id) return;
            const spr = document.createElement("canvas");
            spr.width = spr.height = 64;
            spr.getContext("2d").drawImage(im, 0, 0, 64, 64);
            it.sprite = spr;
            paint();
          };
          im.src = asset;
        }
        if (changed) {
          for (const key of Object.keys(it))
            if (key.endsWith("Clock")) it[key] = clock;
          it.geminiFlow = 0;
          it.lastRenderNow = performance.now();
        }
        paint();
      }
      function resize() {
        if (disposed) return;
        const w = canvas.clientWidth,
          h = canvas.clientHeight;
        if (!w || !h) return;
        it.d = Math.min(devicePixelRatio || 1, 2);
        it.w = w;
        it.h = h;
        canvas.width = Math.round(w * it.d);
        canvas.height = Math.round(h * it.d);
        paint();
      }
      function tick(now) {
        if (disposed || stopped || reduced.matches) return;
        const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
        lastTime = now;
        if (!document.hidden) {
          clock += dt * rate;
          paint();
        }

        request = requestAnimationFrame(tick);
      }
      configure(family, iconUrl);
      const observer = new ResizeObserver(resize);
      observer.observe(canvas);
      resize();
      function sync() {
        cancelAnimationFrame(request);
        if (disposed) return;
        lastTime = performance.now();
        if (stopped || reduced.matches) {
          it.visual = it.chosen;
          paint();
        } else request = requestAnimationFrame(tick);
      }
      reduced.addEventListener("change", sync);
      sync();
      return Object.freeze({
        setEffort(value) {
          it.chosen = clampEffort(value) / 3;
          if (stopped || reduced.matches) it.visual = it.chosen;
          paint();
        },
        setModel(name, options = {}) {
          configure(name, options.iconUrl);
        },
        setTheme(value) {
          setting = value === "dark";
          paint();
        },
        setSpeed(value) {
          rate = Math.max(0.25, Math.min(4, Number(value) || 2.5));
        },
        pause() {
          stopped = true;
          sync();
        },
        resume() {
          stopped = false;
          sync();
        },
        destroy() {
          if (disposed) return;
          disposed = true;
          reduced.removeEventListener("change", sync);
          generation++;
          cancelAnimationFrame(request);
          observer.disconnect();
          c.clearRect(0, 0, canvas.width, canvas.height);
        },
      });
    },
  });
})();
