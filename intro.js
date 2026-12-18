/* Opening camera: focus, snap, reveal the site. */
(() => {
  const cam = document.getElementById("cam");
  if (!cam) return;
  const blades = document.getElementById("blades");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let done = false;
  document.body.classList.add("cam-on");
  document.getElementById("shoot").focus({ preventScroll: true });

  cam.addEventListener("pointermove", (e) => {
    if (done) return;
    cam.style.setProperty("--fx", Math.min(90, Math.max(10, (e.clientX / innerWidth) * 100)) + "%");
    cam.style.setProperty("--fy", Math.min(80, Math.max(16, (e.clientY / innerHeight) * 100)) + "%");
  });

  function reveal() {
    cam.classList.add("gone");
    document.body.classList.remove("cam-on");
    document.body.classList.add("develop");
    window.scrollTo(0, 0);
  }

  function shoot() {
    if (done) return;
    done = true;
    if (reduce) { reveal(); return; }
    cam.classList.add("focusing");
    setTimeout(() => cam.classList.add("focused"), 260);
    setTimeout(() => blades.classList.add("snap"), 720);
    setTimeout(reveal, 950);
    setTimeout(() => { blades.classList.remove("snap"); blades.classList.add("flash"); }, 1220);
    setTimeout(() => blades.classList.remove("flash"), 1800);
  }

  cam.addEventListener("click", (e) => { if (!e.target.closest("#skip")) shoot(); });
  document.getElementById("skip").addEventListener("click", () => { done = true; reveal(); });
  document.addEventListener("keydown", (e) => {
    if (done) return;
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); shoot(); }
    if (e.key === "Escape") { done = true; reveal(); }
  });
})();
