const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const isTouch = window.matchMedia("(hover: none)").matches;

/* ---------- Preloader ---------- */
document.body.classList.add("loading");
window.addEventListener("load", () => {
  setTimeout(() => {
    document.getElementById("preloader").classList.add("done");
    document.body.classList.remove("loading");
    document.querySelector(".split-text").classList.add("in");
    document.querySelectorAll(".hero .reveal-up").forEach((el, i) => {
      el.style.setProperty("--d", `${0.4 + i * 0.15}s`);
      el.classList.add("visible");
    });
  }, reduceMotion ? 0 : 1500);
});

/* ---------- Split hero name into chars ---------- */
document.querySelectorAll(".split-text").forEach((el) => {
  const words = el.textContent.trim().split(/\s+/);
  el.textContent = "";
  let i = 0;
  words.forEach((word) => {
    const w = document.createElement("span");
    w.className = "word";
    [...word].forEach((ch) => {
      const s = document.createElement("span");
      s.className = "char";
      s.textContent = ch;
      s.style.transitionDelay = `${0.5 + i++ * 0.05}s`;
      w.appendChild(s);
    });
    el.appendChild(w);
    el.appendChild(document.createTextNode(" "));
  });
});

/* ---------- Typing effect ---------- */
(() => {
  const words = ["full-stack web apps.", "scalable backends.", "beautiful UIs.", "smooth animations.", "engineered solutions."];
  const el = document.querySelector(".typed");
  let w = 0, c = 0, deleting = false;
  function tick() {
    const word = words[w];
    el.textContent = word.slice(0, c);
    if (!deleting && c < word.length) c++;
    else if (deleting && c > 0) c--;
    else if (!deleting) { deleting = true; return setTimeout(tick, 1400); }
    else { deleting = false; w = (w + 1) % words.length; }
    setTimeout(tick, deleting ? 45 : 95);
  }
  setTimeout(tick, 1800);
})();

/* ---------- Custom cursor ---------- */
if (!isTouch) {
  const dot = document.querySelector(".cursor-dot");
  const ring = document.querySelector(".cursor-ring");
  let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
  addEventListener("mousemove", (e) => {
    mx = e.clientX; my = e.clientY;
    dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`;
  });
  (function loop() {
    rx += (mx - rx) * 0.15; ry += (my - ry) * 0.15;
    ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;
    requestAnimationFrame(loop);
  })();
  document.querySelectorAll("a, button, .card, .skill-cloud span, input, textarea").forEach((el) => {
    el.addEventListener("mouseenter", () => ring.classList.add("hover"));
    el.addEventListener("mouseleave", () => ring.classList.remove("hover"));
  });
}

/* ---------- Magnetic elements ---------- */
if (!isTouch && !reduceMotion) {
  document.querySelectorAll(".magnetic").forEach((el) => {
    el.style.transition = "transform .3s cubic-bezier(.2,.8,.2,1)";
    el.addEventListener("mousemove", (e) => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2;
      const y = e.clientY - r.top - r.height / 2;
      el.style.transform = `translate(${x * 0.3}px, ${y * 0.4}px)`;
    });
    el.addEventListener("mouseleave", () => (el.style.transform = ""));
  });
}

/* ---------- Ripple on buttons ---------- */
document.querySelectorAll(".btn").forEach((btn) => {
  btn.addEventListener("click", (e) => {
    const r = btn.getBoundingClientRect();
    const size = Math.max(r.width, r.height);
    const s = document.createElement("span");
    s.className = "ripple";
    s.style.width = s.style.height = `${size}px`;
    s.style.left = `${e.clientX - r.left - size / 2}px`;
    s.style.top = `${e.clientY - r.top - size / 2}px`;
    btn.appendChild(s);
    setTimeout(() => s.remove(), 700);
  });
});

/* ---------- Particle network background ---------- */
(() => {
  const canvas = document.getElementById("particles");
  const ctx = canvas.getContext("2d");
  let W, H, pts = [];
  const mouse = { x: -999, y: -999 };
  function resize() {
    W = canvas.width = innerWidth;
    H = canvas.height = innerHeight;
    const n = Math.min(110, Math.floor((W * H) / 14000));
    pts = Array.from({ length: n }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.5, vy: (Math.random() - 0.5) * 0.5,
      r: Math.random() * 1.8 + 0.6,
    }));
  }
  resize();
  addEventListener("resize", resize);
  addEventListener("mousemove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });
  function draw() {
    ctx.clearRect(0, 0, W, H);
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;
      const dxm = p.x - mouse.x, dym = p.y - mouse.y, dm = Math.hypot(dxm, dym);
      if (dm < 120) { p.x += dxm / dm * 1.5; p.y += dym / dm * 1.5; }
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(200,180,255,.7)";
      ctx.fill();
      for (let j = i + 1; j < pts.length; j++) {
        const q = pts[j];
        const d = Math.hypot(p.x - q.x, p.y - q.y);
        if (d < 130) {
          ctx.strokeStyle = `rgba(139,92,246,${(1 - d / 130) * 0.35})`;
          ctx.lineWidth = 0.7;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
        }
      }
    }
    if (!reduceMotion) requestAnimationFrame(draw);
  }
  draw();
})();

/* ---------- Scroll reveal ---------- */
const revealObs = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    el.classList.add("visible");
    // skill bars
    el.querySelectorAll?.(".fill").forEach((f) => (f.style.width = f.dataset.w + "%"));
    // counters
    el.querySelectorAll?.(".counter").forEach(animateCounter);
    revealObs.unobserve(el);
  });
}, { threshold: 0.15 });

document.querySelectorAll(".reveal-up, .reveal-left, .reveal-right").forEach((el) => {
  if (el.closest(".hero")) return; // hero handled after preloader
  revealObs.observe(el);
});
// Stagger project cards
document.querySelectorAll(".projects .card").forEach((c, i) => c.style.setProperty("--d", `${i * 0.12}s`));

function animateCounter(el) {
  const target = +el.dataset.target;
  const dur = 2000;
  const start = performance.now();
  (function step(now) {
    const t = Math.min((now - start) / dur, 1);
    const eased = 1 - Math.pow(1 - t, 3);
    el.textContent = Math.floor(eased * target).toLocaleString();
    if (t < 1) requestAnimationFrame(step);
  })(start);
}

/* ---------- 3D tilt cards ---------- */
if (!isTouch) {
  document.querySelectorAll(".tilt").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      card.style.setProperty("--mx", `${x * 100}%`);
      card.style.setProperty("--my", `${y * 100}%`);
      if (!reduceMotion) card.style.transform = `perspective(900px) rotateY(${(x - 0.5) * 16}deg) rotateX(${(0.5 - y) * 16}deg) scale(1.03)`;
    });
    card.addEventListener("mouseleave", () => {
      card.style.transform = "";
    });
  });
}

/* ---------- Scroll-driven stuff ---------- */
const nav = document.querySelector(".nav");
const progress = document.querySelector(".scroll-progress");
const toTop = document.querySelector(".to-top");
const timeline = document.querySelector(".timeline");
const tlProgress = document.querySelector(".timeline-progress");
const blobs = document.querySelectorAll(".blob");
const sections = document.querySelectorAll("main section[id]");
const navLinks = document.querySelectorAll(".nav-links a");
let lastY = 0;

function onScroll() {
  const y = scrollY;
  const max = document.documentElement.scrollHeight - innerHeight;
  progress.style.transform = `scaleX(${y / max})`;
  nav.classList.toggle("scrolled", y > 50);
  nav.classList.toggle("hidden", y > lastY && y > 400 && !document.querySelector(".nav-links.open"));
  toTop.classList.toggle("show", y > 600);
  lastY = y;

  // timeline fill
  const r = timeline.getBoundingClientRect();
  const pct = Math.min(Math.max((innerHeight * 0.6 - r.top) / r.height, 0), 1);
  tlProgress.style.height = `${pct * 100}%`;

  // parallax blobs
  if (!reduceMotion) blobs.forEach((b, i) => (b.style.translate = `0 ${y * (0.1 + i * 0.05)}px`));

  // active nav link
  let current = "";
  sections.forEach((s) => { if (y >= s.offsetTop - innerHeight / 3) current = s.id; });
  navLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === `#${current}`));
}
addEventListener("scroll", onScroll, { passive: true });
onScroll();

toTop.addEventListener("click", () => scrollTo({ top: 0, behavior: "smooth" }));

/* ---------- Mobile menu ---------- */
const burger = document.querySelector(".burger");
const links = document.querySelector(".nav-links");
burger.addEventListener("click", () => {
  burger.classList.toggle("open");
  links.classList.toggle("open");
});
navLinks.forEach((a) => a.addEventListener("click", () => {
  burger.classList.remove("open");
  links.classList.remove("open");
}));

document.getElementById("year").textContent = new Date().getFullYear();
