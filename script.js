const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

/* ---------- Theme toggle (auto by default, remembers the visitor's choice) ---------- */
(() => {
  const root = document.documentElement;
  const btn = $(".theme-btn");
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  const isDark = () => root.dataset.theme ? root.dataset.theme === "dark" : media.matches;
  function paint() {
    const dark = isDark();
    root.classList.toggle("is-dark", dark);
    btn.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
  }
  btn.addEventListener("click", () => {
    const next = isDark() ? "light" : "dark";
    root.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch (e) {}
    paint();
  });
  media.addEventListener("change", paint);
  paint();
})();

/* ---------- Scroll reveal (staggered within each group) ---------- */
$$(".cases, .caps, .principles, .timeline").forEach((group) => {
  $$(".reveal", group).forEach((el, i) => el.style.setProperty("--d", `${i * 0.08}s`));
});

const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add("in");
    io.unobserve(e.target);
  });
}, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
$$(".reveal").forEach((el) => io.observe(el));

/* ---------- Count up the hero facts ---------- */
if (!reduceMotion) {
  $$(".count").forEach((el) => {
    const to = +el.dataset.to;
    el.textContent = "0";
    setTimeout(() => {
      const t0 = performance.now();
      (function step(now) {
        const k = Math.min((now - t0) / 900, 1);
        el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3)));
        if (k < 1) requestAnimationFrame(step);
      })(t0);
    }, 600);
  });
}

/* ---------- Nav: border on scroll + active section ---------- */
const nav = $(".nav");
const sections = $$("main section[id]");
const links = $$(".nav-links a");
function onScroll() {
  nav.classList.toggle("scrolled", scrollY > 8);
  let current = "";
  sections.forEach((s) => { if (scrollY >= s.offsetTop - innerHeight * 0.35) current = s.id; });
  links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === `#${current}`));
}
addEventListener("scroll", onScroll, { passive: true });
onScroll();

/* ---------- Mobile menu ---------- */
const menuBtn = $(".menu-btn");
const menu = $(".nav nav");
function setMenu(open) {
  menu.classList.toggle("open", open);
  menuBtn.setAttribute("aria-expanded", String(open));
  menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}
menuBtn.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
links.forEach((a) => a.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

/* ---------- Copy email ---------- */
const copyBtn = $(".copy");
copyBtn.addEventListener("click", async () => {
  const label = $(".copy-label", copyBtn);
  try {
    await navigator.clipboard.writeText(copyBtn.dataset.email);
    label.textContent = "Copied to clipboard ✓";
  } catch (e) {
    label.textContent = copyBtn.dataset.email;
  }
  copyBtn.classList.add("done");
  setTimeout(() => { label.textContent = "Copy email address"; copyBtn.classList.remove("done"); }, 2200);
});

$("#year").textContent = new Date().getFullYear();
