const SELECTORS = {
  header: "[data-header]",
  menuToggle: "[data-menu-toggle]",
  nav: "[data-nav]",
  copyEmail: "[data-copy-email]",
  reveal: ".reveal",
  section: "main section[id]",
  interactiveSurface: ".stack-item, .project-card, .contact-link",
};

const body = document.body;
const header = document.querySelector(SELECTORS.header);
const menuToggle = document.querySelector(SELECTORS.menuToggle);
const nav = document.querySelector(SELECTORS.nav);
const navLinks = [...document.querySelectorAll(`${SELECTORS.nav} a`)];
const copyEmailButton = document.querySelector(SELECTORS.copyEmail);
const revealElements = [...document.querySelectorAll(SELECTORS.reveal)];
const sections = [...document.querySelectorAll(SELECTORS.section)];
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const hasFinePointer = window.matchMedia("(pointer: fine)").matches;

requestAnimationFrame(() => {
  body.classList.add("is-loaded");
});

const setHeaderState = () => {
  if (!header) return;

  const shouldElevate = window.scrollY > 24 || body.classList.contains("nav-open");
  header.classList.toggle("is-scrolled", shouldElevate);
};

const closeMenu = () => {
  if (!menuToggle) return;

  body.classList.remove("nav-open");
  menuToggle.setAttribute("aria-label", "Abrir menu");
  menuToggle.setAttribute("aria-expanded", "false");
  setHeaderState();
};

const setupNavigation = () => {
  if (!header || !menuToggle || !nav) return;

  menuToggle.addEventListener("click", () => {
    const isOpen = body.classList.toggle("nav-open");
    menuToggle.setAttribute("aria-label", isOpen ? "Fechar menu" : "Abrir menu");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    setHeaderState();
  });

  nav.addEventListener("click", (event) => {
    if (event.target.matches("a")) closeMenu();
  });

  document.addEventListener("click", (event) => {
    if (body.classList.contains("nav-open") && !header.contains(event.target)) {
      closeMenu();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !body.classList.contains("nav-open")) return;

    closeMenu();
    menuToggle.focus();
  });
};

const copyText = async (text) => {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const input = document.createElement("textarea");
  input.value = text;
  input.setAttribute("readonly", "");
  input.style.position = "fixed";
  input.style.opacity = "0";
  document.body.appendChild(input);
  input.select();
  document.execCommand("copy");
  input.remove();
};

const setupEmailCopy = () => {
  if (!copyEmailButton) return;

  const defaultLabel = copyEmailButton.textContent.trim();

  copyEmailButton.addEventListener("click", async () => {
    const email = copyEmailButton.dataset.copyEmail;

    try {
      await copyText(email);
      copyEmailButton.textContent = "Email copiado";
      copyEmailButton.classList.add("is-copied");
    } catch {
      copyEmailButton.textContent = "Nao foi possivel copiar";
    }

    window.setTimeout(() => {
      copyEmailButton.textContent = defaultLabel;
      copyEmailButton.classList.remove("is-copied");
    }, 2200);
  });
};

const setupRevealAnimations = () => {
  if (!revealElements.length) return;

  revealElements.forEach((element, index) => {
    const delay = prefersReducedMotion ? 0 : Math.min(index * 70, 420);
    element.style.setProperty("--reveal-delay", `${delay}ms`);
  });

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealElements.forEach((element) => element.classList.add("is-visible"));
    return;
  }

  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.18 }
  );

  revealElements.forEach((element) => revealObserver.observe(element));
};

const setupPointerGlow = () => {
  if (!hasFinePointer || prefersReducedMotion) return;

  const surfaces = [...document.querySelectorAll(SELECTORS.interactiveSurface)];

  surfaces.forEach((surface) => {
    let frame = 0;

    surface.addEventListener("pointermove", (event) => {
      if (frame) return;

      frame = requestAnimationFrame(() => {
        const rect = surface.getBoundingClientRect();
        const x = ((event.clientX - rect.left) / rect.width) * 100;
        const y = ((event.clientY - rect.top) / rect.height) * 100;

        surface.style.setProperty("--pointer-x", `${x}%`);
        surface.style.setProperty("--pointer-y", `${y}%`);
        frame = 0;
      });
    });

    surface.addEventListener("pointerleave", () => {
      surface.style.removeProperty("--pointer-x");
      surface.style.removeProperty("--pointer-y");
    });
  });
};

const setupActiveSection = () => {
  if (!sections.length || !navLinks.length || !("IntersectionObserver" in window)) return;

  const activeSectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        navLinks.forEach((link) => {
          const isActive = link.getAttribute("href") === `#${entry.target.id}`;

          link.classList.toggle("is-active", isActive);
          if (isActive) {
            link.setAttribute("aria-current", "page");
          } else {
            link.removeAttribute("aria-current");
          }
        });
      });
    },
    { rootMargin: "-42% 0px -52% 0px", threshold: 0 }
  );

  sections.forEach((section) => activeSectionObserver.observe(section));
};

setupNavigation();
setupEmailCopy();
setupRevealAnimations();
setupPointerGlow();
setupActiveSection();

window.addEventListener("scroll", setHeaderState, { passive: true });
window.addEventListener("resize", () => {
  if (window.innerWidth > 860) closeMenu();
});

setHeaderState();
