const siteMenu = document.getElementById("site-menu");
const navLinks = siteMenu ? Array.from(siteMenu.querySelectorAll("a")) : [];
const sectionLinks = navLinks.filter((link) => link.getAttribute("href")?.startsWith("#"));

const spotlightCards = document.querySelectorAll(
  ".info-card, .skill-card, .experience-card, .feature-panel, .timeline-item, .hobby-feature-card, .detail-card, .cta-banner"
);

spotlightCards.forEach((card) => {
  card.classList.add("spotlight-card");
  card.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch") return;
    const bounds = card.getBoundingClientRect();
    card.style.setProperty("--spotlight-x", `${event.clientX - bounds.left}px`);
    card.style.setProperty("--spotlight-y", `${event.clientY - bounds.top}px`);
  });
});

document.querySelectorAll("[data-holo-card]").forEach((card) => {
  card.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch") return;
    const bounds = card.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    card.style.setProperty("--tilt-x", `${-y * 12}deg`);
    card.style.setProperty("--tilt-y", `${x * 12}deg`);
  });
  card.addEventListener("pointerleave", () => {
    card.style.setProperty("--tilt-x", "0deg");
    card.style.setProperty("--tilt-y", "0deg");
  });
});

// Particle Text no logo: partículas montam o nome e se dispersam ao passar o cursor.
document.querySelectorAll("[data-particle-text]").forEach((label) => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const text = label.textContent.trim();
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d", { alpha: true });
  if (!context) return;
  const bounds = label.getBoundingClientRect();
  const width = Math.max(1, bounds.width);
  const height = Math.max(1, bounds.height);
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  context.scale(ratio, ratio);
  context.font = getComputedStyle(label).font;
  context.textBaseline = "middle";
  context.fillStyle = "#1c1917";
  context.fillText(text, 0, height / 2);

  const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
  const targets = [];
  const step = Math.max(2, Math.round(2 * ratio));
  for (let y = 0; y < canvas.height; y += step) {
    for (let x = 0; x < canvas.width; x += step) {
      if (pixels.data[(y * canvas.width + x) * 4 + 3] > 110) {
        targets.push({ x: x / ratio, y: y / ratio });
      }
    }
  }

  if (!targets.length) return;
  label.append(canvas);
  label.classList.add("is-particle-ready");
  const particles = targets.map((target, index) => ({
    ...target,
    x: Math.random() * width,
    y: Math.random() * height,
    size: index % 9 === 0 ? 1.8 : 1.15,
    accent: index % 13 === 0,
  }));
  let scattered = false;
  let frame = 0;
  let raf = 0;

  const draw = () => {
    context.clearRect(0, 0, width, height);
    let moving = false;
    particles.forEach((particle, index) => {
      const destination = scattered
        ? { x: particle.targetX, y: particle.targetY }
        : targets[index];
      const dx = destination.x - particle.x;
      const dy = destination.y - particle.y;
      particle.x += dx * 0.12;
      particle.y += dy * 0.12;
      if (Math.abs(dx) + Math.abs(dy) > 0.5) moving = true;
      context.fillStyle = particle.accent ? "#eab308" : "#1c1917";
      context.beginPath();
      context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      context.fill();
    });
    frame += 1;
    if (moving && frame < 90) raf = requestAnimationFrame(draw);
    else raf = 0;
  };

  particles.forEach((particle) => {
    particle.targetX = particle.x + (Math.random() - 0.5) * width * 1.8;
    particle.targetY = particle.y + (Math.random() - 0.5) * height * 2.8;
  });
  draw();

  label.addEventListener("pointerenter", () => {
    scattered = true;
    frame = 0;
    particles.forEach((particle) => {
      particle.targetX = particle.x + (Math.random() - 0.5) * width * 1.8;
      particle.targetY = particle.y + (Math.random() - 0.5) * height * 2.8;
    });
    if (!raf) draw();
  });
  label.addEventListener("pointerleave", () => {
    scattered = false;
    frame = 0;
    if (!raf) draw();
  });
});

document.querySelectorAll(".experience-img").forEach((image) => {
  const showFallback = () => {
    const visual = image.closest(".experience-visual");
    visual?.querySelector(".experience-illustration")?.removeAttribute("aria-hidden");
    image.remove();
  };

  image.addEventListener("error", showFallback, { once: true });
  if (image.complete && image.naturalWidth === 0) showFallback();
});

// Mantém a pílula ativa alinhada à seção visível na página inicial.
const sections = sectionLinks
  .map((link) => document.getElementById(link.getAttribute("href").slice(1)))
  .filter(Boolean);

if (sections.length && "IntersectionObserver" in window) {
  const sectionObserver = new IntersectionObserver((entries) => {
    const visible = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (!visible) return;

    const activeHref = `#${visible.target.id}`;
    sectionLinks.forEach((link) => {
      if (link.getAttribute("href") === activeHref) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
  }, { rootMargin: "-25% 0px -55% 0px", threshold: [0.1, 0.4] });

  sections.forEach((section) => sectionObserver.observe(section));
}

// Entrada split flap inspirada no React Bits, em JavaScript/CSS sem dependências.
const title = document.querySelector("[data-split-flap]");
if (title && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const lines = Array.from(title.querySelectorAll(".split-flap-line"));
  const plainText = lines.map((line) => line.textContent.trim()).join(" ");
  title.setAttribute("aria-label", plainText);
  lines.forEach((line) => {
    line.setAttribute("aria-hidden", "true");
    Array.from(line.textContent).forEach((character, index) => {
      const flap = document.createElement("span");
      flap.className = "flap-char";
      flap.textContent = character === " " ? "\u00a0" : character;
      flap.style.setProperty("--flap-delay", `${index * 18}ms`);
      line.append(flap);
    });
    line.firstChild?.remove();
  });
}

// Rolagem suave para o topo da página
document.querySelectorAll('a[href="#topo"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  });
});
