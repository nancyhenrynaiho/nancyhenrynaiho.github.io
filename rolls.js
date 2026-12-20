/* Backdrop rolls: unroll colored sections and slide content in as they scroll into view. */
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const groups = [
    [".cover-lines > *", 0.08],
    ["#resume .opener, #resume .row", 0.06],
    ["#ventures .opener, #ventures .venture, #ventures .past-k, #ventures .note", 0.1],
    [".quote-band blockquote", 0],
    ["#research .opener, #research .row", 0.08],
    ["#lens .opener, #lens .collage img, #lens .lens-text", 0.08],
    ["#leadership .opener, #leadership .side-photo, #leadership .lead article", 0.12],
    ["#notes .notes > *", 0.12],
    ["footer .wrap > *", 0.08]
  ];
  const start = () => {
    const items = [];
    groups.forEach(([sel, step]) => {
      document.querySelectorAll(sel).forEach((el, i) => {
        if (el.hidden) return;
        el.classList.add("rv");
        el.style.setProperty("--d", (step * Math.min(i, 6) + (el.closest(".roll") ? 0.45 : 0)) + "s");
        items.push(el);
      });
    });
    const rolls = [...document.querySelectorAll(".roll")];
    if (reduce || !("IntersectionObserver" in window)) {
      rolls.concat(items).forEach((el) => el.classList.add("in"));
      return;
    }
    /* A clipped roll only shows its 26px tube, so watch for any part of it and unroll then.
       Content inside a roll comes in with its roll; other content comes in on its own. */
    const rollIO = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add("in");
        e.target.querySelectorAll(".rv").forEach((el) => el.classList.add("in"));
        rollIO.unobserve(e.target);
      });
    }, { threshold: 0, rootMargin: "0px 0px -18% 0px" });
    rolls.forEach((r) => rollIO.observe(r));
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    items.filter((el) => !el.closest(".roll")).forEach((el) => io.observe(el));
  };
  /* app.js fills the page from content.json, so wait for it to finish */
  const ready = () => document.querySelector("#expList .row");
  if (ready()) start();
  else {
    const mo = new MutationObserver(() => { if (ready()) { mo.disconnect(); requestAnimationFrame(start); } });
    mo.observe(document.body, { childList: true, subtree: true });
    setTimeout(() => { mo.disconnect(); if (!document.querySelector(".rv")) start(); }, 4000);
  }
})();
