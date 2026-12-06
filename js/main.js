if (!Object.hasOwn(HTMLElement.prototype, "popover")) {
  import("https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js");
}

const header = document.querySelector(".site-header");
const headerInner = header?.querySelector(".header-inner");
const siteMenu = document.getElementById("site-menu");
const navLinks = siteMenu ? Array.from(siteMenu.querySelectorAll('a[href^="#"]')) : [];
const printBtn = document.getElementById("print-cv-btn");

let lastMeasuredWidth = 0;

function updateNavLayout(forceMeasure = false) {
  if (!header || !headerInner || !siteMenu) return;

  const currentWidth = header.clientWidth;
  const wasWide = header.classList.contains("is-wide");

  // While collapsed, only remeasure when header width grows to avoid thrashing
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
        // Ignore if popover cannot be reopened during layout change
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

// Close mobile popover menu when a navigation link is clicked
navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    if (
      siteMenu &&
      !header?.classList.contains("is-wide") &&
      siteMenu.matches(":popover-open") &&
      typeof siteMenu.hidePopover === "function"
    ) {
      siteMenu.hidePopover();
    }

    navLinks.forEach((item) => item.removeAttribute("aria-current"));
    link.setAttribute("aria-current", "page");
  });
});

// Sync active nav link while scrolling through sections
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

printBtn?.addEventListener("click", () => {
  window.print();
});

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
