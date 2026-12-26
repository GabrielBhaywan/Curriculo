const siteMenu = document.getElementById("site-menu");
const navLinks = siteMenu ? Array.from(siteMenu.querySelectorAll("a")) : [];
const sectionLinks = navLinks.filter((link) => link.getAttribute("href")?.startsWith("#"));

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
