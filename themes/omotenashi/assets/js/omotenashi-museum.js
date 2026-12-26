// Buckets the exhibition list by the visitor's local date. Without JS the list stays dated.
(() => {
  const dated = document.getElementById("dated");
  if (!dated) return;
  const root = document.querySelector(".om-exl");
  const pad = (n) => String(n).padStart(2, "0");
  const d = new Date();
  const today = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const isDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s);
  const lists = {};
  for (const b of ["now", "soon", "past"]) lists[b] = document.querySelector(`#${b} .om-exl__list`);
  if (!lists.now || !lists.soon || !lists.past) return;
  const counts = { now: 0, soon: 0, past: 0 };

  for (const li of [...dated.querySelectorAll(".om-exl__item")]) {
    const s = isDate(li.dataset.omStarts || "") ? li.dataset.omStarts : "";
    const e = isDate(li.dataset.omEnds || "") ? li.dataset.omEnds : "";
    let b = "now";
    if (s && s >= today) b = "soon"; // the first day is still Coming soon, flagged "Opens today"
    else if (e && e < today) b = "past";
    if (s === today) {
      const flag = li.querySelector(".om-exl__flag");
      if (flag) flag.textContent = ((root && root.dataset.omOpensToday) || "Opens today") + " · ";
    }
    lists[b].append(li);
    counts[b]++;
  }

  // The server order is newest start first: right for Now and Past, so Coming soon is reversed (next opening first).
  [...lists.soon.children].reverse().forEach((li) => lists.soon.append(li));

  for (const b of ["now", "soon", "past"]) {
    const on = counts[b] > 0;
    document.getElementById(b).hidden = !on;
    const link = document.querySelector(`[data-om-bucket-link="${b}"]`);
    if (!link) continue;
    link.hidden = !on;
    const n = link.querySelector("small");
    if (n) n.textContent = String(counts[b]);
  }
  dated.hidden = true;
  const dl = document.querySelector('[data-om-bucket-link="dated"]');
  if (dl) dl.hidden = true;
})();

// Escape closes the open mobile menu and puts focus back on its button.
document.addEventListener("keydown", (ev) => {
  if (ev.key !== "Escape") return;
  const menu = document.querySelector("details.om-menu[open]");
  if (!menu) return;
  menu.removeAttribute("open");
  const b = menu.querySelector("summary");
  if (b) b.focus();
});
