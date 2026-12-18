/* The camera layer: film stocks, shutter, viewfinder, frame counter and lenses.
   To add or change a film, edit FILMS here and add a matching [data-film] block in styles.css. */
(() => {
  const FILMS = [
    { id: "portra", name: "Portra 400", note: "Warm, true to life", iso: "ISO 400 · f/2.8 · 1/250", can: "linear-gradient(90deg,#e2412b,#f4cf55)" },
    { id: "ektachrome", name: "Ektachrome E100", note: "Cool daylight slide", iso: "ISO 100 · f/5.6 · 1/500", can: "linear-gradient(90deg,#0f6bdc,#9ad7c9)" },
    { id: "trix", name: "Tri-X 400", note: "Classic black and white", iso: "ISO 400 · f/8 · 1/125", can: "linear-gradient(90deg,#111,#d9d7d0)" },
    { id: "cinestill", name: "CineStill 800T", note: "Night, tungsten glow", iso: "ISO 800 · f/1.8 · 1/60", can: "linear-gradient(90deg,#17233d,#ff4d3a)" },
    { id: "velvia", name: "Velvia 50", note: "Loud, saturated color", iso: "ISO 50 · f/11 · 1/30", can: "linear-gradient(90deg,#ec1c3c,#00804f)" }
  ];
  const $ = (id) => document.getElementById(id);
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
                  set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };

  /* Film picker */
  const rolls = $("rolls"), btn = $("camBtn"), shutter = $("shutter");
  rolls.insertAdjacentHTML("beforeend", FILMS.map((f) =>
    `<button class="roll" data-stock="${f.id}" aria-pressed="false"><i class="can" style="background:${f.can}"></i><span><b>${f.name}</b><em>${f.note}</em></span></button>`).join(""));
  let turns = 0;

  function load(id, animate) {
    const f = FILMS.find((x) => x.id === id) || FILMS[0];
    const apply = () => {
      root.dataset.film = f.id;
      $("camFilm").textContent = f.name;
      $("vfFilm").textContent = f.name;
      $("vfIso").textContent = f.iso;
      rolls.querySelectorAll(".roll").forEach((r) => r.setAttribute("aria-pressed", String(r.dataset.stock === f.id)));
      document.querySelector('meta[name="theme-color"]')?.setAttribute("content", getComputedStyle(root).getPropertyValue("--paper"));
    };
    if (animate && !reduce) {
      shutter.classList.remove("snap"); void shutter.offsetWidth; shutter.classList.add("snap");
      setTimeout(apply, 210);
      turns += 72; btn.querySelector(".dial").style.transform = `rotate(${turns}deg)`;
    } else apply();
    store.set("film", f.id);
  }
  load(store.get("film") || "portra", false);

  btn.addEventListener("click", () => {
    const open = rolls.hidden;
    rolls.hidden = !open;
    btn.setAttribute("aria-expanded", String(open));
    if (open) rolls.querySelector('[aria-pressed="true"]')?.focus();
  });
  rolls.addEventListener("click", (e) => {
    const r = e.target.closest(".roll"); if (!r) return;
    if (r.dataset.stock !== root.dataset.film) load(r.dataset.stock, true);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !rolls.hidden) { rolls.hidden = true; btn.setAttribute("aria-expanded", "false"); btn.focus(); }
  });
  document.addEventListener("click", (e) => {
    if (!rolls.hidden && !e.target.closest(".camera")) { rolls.hidden = true; btn.setAttribute("aria-expanded", "false"); }
  });

  /* Viewfinder: the focus point follows the pointer on the cover photo */
  const cover = document.querySelector(".cover-photo");
  if (cover) {
    cover.addEventListener("pointermove", (e) => {
      const b = cover.getBoundingClientRect();
      cover.style.setProperty("--fx", Math.min(88, Math.max(12, ((e.clientX - b.left) / b.width) * 100)) + "%");
      cover.style.setProperty("--fy", Math.min(84, Math.max(14, ((e.clientY - b.top) / b.height) * 100)) + "%");
    });
    cover.addEventListener("pointerleave", () => { cover.style.removeProperty("--fx"); cover.style.removeProperty("--fy"); });
  }

  /* Frame counter: which "frame" (section) you are on */
  const frames = [...document.querySelectorAll("main > section, footer")];
  const label = $("frameNo");
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) {
        const n = frames.indexOf(en.target) + 1;
        label.textContent = `Frame ${String(n).padStart(2, "0")} / ${String(frames.length).padStart(2, "0")}`;
      }
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  frames.forEach((f) => io.observe(f));

  /* Lenses: zoom the collage like swapping focal lengths */
  const collage = $("creativeImgs");
  document.querySelectorAll(".lens").forEach((b) => b.addEventListener("click", () => {
    document.querySelectorAll(".lens").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    collage.style.setProperty("--zoom", b.dataset.lens);
  }));
})();
