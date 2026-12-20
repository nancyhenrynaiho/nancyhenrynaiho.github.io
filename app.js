/* Builds the page from content.json. Edit content.json, not this file.
   Empty fields ("") are simply hidden on the page. */
fetch("content.json", { cache: "no-cache" }).then((r) => r.json()).then((S) => {
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const link = (url, text) => url ? `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(text)} ↗</a>` : "";

  $("name").textContent = S.name.replace(/-/g, "\u2011"); // keep "Henry-Naiho" together
  const set = (id, v) => { $(id).textContent = v || ""; $(id).hidden = !v; };
  set("issue", S.issue);
  set("pullQuote", S.pullQuote);
  set("pullQuoteSource", S.pullQuoteSource);
  document.querySelector(".quote-band").hidden = !S.pullQuote;
  $("footName").textContent = S.name;
  $("headline").textContent = S.headline;
  $("intro").textContent = S.intro;
  $("photo").src = S.photo;
  $("photo").alt = S.photoAlt || S.name;

  const btns = [`<a class="btn" href="mailto:${esc(S.email)}">Email me</a>`];
  const li = S.links.find((l) => /linkedin/i.test(l.url));
  if (li) btns.push(`<a class="btn ghost" href="${esc(li.url)}" target="_blank" rel="noopener">LinkedIn</a>`);
  if (S.resume) btns.push(`<a class="btn ghost" href="${esc(S.resume)}" target="_blank" rel="noopener">Résumé</a>`);
  $("heroBtns").innerHTML = btns.join("");

  $("facts").innerHTML = (S.facts || []).map((f) => `<div><b>${esc(f.value)}</b><span>${esc(f.label)}</span></div>`).join("");

  $("expList").innerHTML = S.experience.map((x) => `<li class="row">
      <div><h3>${esc(x.org)}</h3>${[x.when, x.where].filter(Boolean).length ? `<div class="meta">${esc([x.when, x.where].filter(Boolean).join(" · "))}</div>` : ""}</div>
      <div>${x.role ? `<p class="role">${esc(x.role)}</p>` : ""}${x.text ? `<p>${esc(x.text)}</p>` : ""}${(x.points || []).length ? `<ul class="pts">${x.points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>` : ""}</div>
    </li>`).join("");

  const vCard = (v) => `<article class="venture${v.image ? " has-img" : ""}">
      ${v.image ? `<img class="v-img" src="${esc(v.image)}" alt="${esc(v.imageAlt || v.name)}" loading="lazy">` : ""}<div class="v-body"><span class="tag">${esc(v.tag)}</span><h3>${esc(v.name)}</h3>${v.badge ? `<p class="badge">${esc(v.badge)}</p>` : ""}<p>${esc(v.text)}</p>${link(v.url, "Visit")}</div>
    </article>`;
  $("ventureList").innerHTML = S.ventures.filter((v) => !v.past).map(vCard).join("");
  const past = S.ventures.filter((v) => v.past);
  $("pastList").innerHTML = past.map(vCard).join("");
  $("pastList").hidden = document.querySelector(".past-k").hidden = !past.length;
  $("ventureNote").textContent = S.ventureNote || "";
  $("ventureNote").hidden = !S.ventureNote;

  $("researchList").innerHTML = S.research.map((r) => `<div class="row">
      <div><h3>${esc(r.title)}</h3><div class="meta">${esc(r.type)}</div></div>
      <div>${r.text ? `<p>${esc(r.text)}</p>` : ""}${link(r.url, "Read")}</div>
    </div>`).join("");

  const C = S.creative;
  $("creativeTitle").textContent = C.title;
  $("creativeText").textContent = C.text;
  $("creativeList").innerHTML = C.highlights.map((h) => `<li>${esc(h)}</li>`).join("");
  $("creativeLink").href = C.url;
  $("creativeLink").textContent = "See the portfolio ↗";
  $("creativeImgs").innerHTML = C.images.map((i) => `<img src="${esc(i.src)}" alt="${esc(i.alt)}" loading="lazy">`).join("");
  $("leadList").innerHTML = (S.leadership || []).map((l) => `<article><h3>${esc(l.title)}</h3>${l.when ? `<div class="meta">${esc(l.when)}</div>` : ""}${l.text ? `<p>${esc(l.text)}</p>` : ""}</article>`).join("");
  const photo = (id, p) => {
    const f = $(id); if (!f) return;
    if (!p || !p.src) { f.hidden = true; return; }
    f.querySelector("img").src = p.src; f.querySelector("img").alt = p.alt || "";
    f.querySelector("figcaption").textContent = p.caption || "";
    f.closest("section").classList.add("with-photo");
  };
  photo("leadPhoto", S.leadershipPhoto);
  photo("notesPhoto", S.notesPhoto);
  $("awards").innerHTML = (S.awards || []).map((a) => `<li>${esc(a)}</li>`).join("");
  $("skills").innerHTML = (S.skills || []).map((a) => `<li>${esc(a)}</li>`).join("");
  document.getElementById("notes").hidden = !(S.awards || []).length && !(S.skills || []).length;

  $("mail").textContent = S.email;
  $("mail").href = "mailto:" + S.email;
  $("links").innerHTML = S.links.map((l) => `<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)} ↗</a>`).join("");
  $("yr").textContent = new Date().getFullYear();
});

/* Menu links scroll without adding #section to the address */
document.addEventListener("click", (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const t = document.getElementById(a.getAttribute("href").slice(1));
  if (!t) return;
  e.preventDefault();
  t.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
});
