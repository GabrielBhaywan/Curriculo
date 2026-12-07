if (!Object.hasOwn(HTMLElement.prototype, "popover")) {
  import("https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js");
}

const header = document.querySelector(".site-header");
const headerInner = header?.querySelector(".header-inner");
const siteMenu = document.getElementById("site-menu");
const allMenuLinks = siteMenu ? Array.from(siteMenu.querySelectorAll("a")) : [];
const navLinks = siteMenu ? Array.from(siteMenu.querySelectorAll('a[href^="#"]')) : [];

let lastMeasuredWidth = 0;

/**
 * Alterna entre barra de navegação inline (is-wide) e menu popover
 * de acordo com o espaço disponível no cabeçalho.
 */
function updateNavLayout(forceMeasure = false) {
  if (!header || !headerInner || !siteMenu) return;

  const currentWidth = header.clientWidth;
  const wasWide = header.classList.contains("is-wide");

  // Enquanto recolhido, só remede quando a largura cresce para evitar thrashing
  if (!forceMeasure && !wasWide && currentWidth <= lastMeasuredWidth) {
    return;
  }
  lastMeasuredWidth = currentWidth;

  const wasOpen = !wasWide && siteMenu.matches(":popover-open");

  header.classList.add("is-measuring");
  header.classList.add("is-wide");
  siteMenu.removeAttribute("popover");

  const fitsInline = headerInner.scrollWidth <= headerInner.clientWidth;

  if (!fitsInline) {
    header.classList.remove("is-wide");
    siteMenu.setAttribute("popover", "auto");
    if (wasOpen && typeof siteMenu.showPopover === "function") {
      try {
        siteMenu.showPopover();
      } catch {
        // Ignora se o popover não puder ser reaberto durante a transição de layout
      }
    }
  }

  requestAnimationFrame(() => {
    header.classList.remove("is-measuring");
  });
}

if (header && siteMenu) {
  const resizeObserver = new ResizeObserver(() => {
    updateNavLayout(false);
  });
  resizeObserver.observe(header);
  resizeObserver.observe(siteMenu);
  updateNavLayout(true);
}

// Fecha o menu popover no mobile ao clicar em qualquer link
allMenuLinks.forEach((link) => {
  link.addEventListener("click", () => {
    if (
      siteMenu &&
      !header?.classList.contains("is-wide") &&
      siteMenu.matches(":popover-open") &&
      typeof siteMenu.hidePopover === "function"
    ) {
      siteMenu.hidePopover();
    }

    if (link.getAttribute("href")?.startsWith("#")) {
      navLinks.forEach((item) => item.removeAttribute("aria-current"));
      link.setAttribute("aria-current", "page");
    }
  });
});

// Sincroniza o item ativo da barra de navegação durante a rolagem
const sections = navLinks
  .map((link) => {
    const id = link.getAttribute("href")?.slice(1);
    return id ? document.getElementById(id) : null;
  })
  .filter(Boolean);

if (sections.length > 0 && "IntersectionObserver" in window) {
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

      if (!visible) return;
      const activeHref = `#${visible.target.id}`;
      navLinks.forEach((link) => {
        if (link.getAttribute("href") === activeHref) {
          link.setAttribute("aria-current", "page");
        } else {
          link.removeAttribute("aria-current");
        }
      });
    },
    { rootMargin: "-25% 0px -55% 0px", threshold: [0.1, 0.4] }
  );

  sections.forEach((section) => sectionObserver.observe(section));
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
