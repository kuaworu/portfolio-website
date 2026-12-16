const root = document.documentElement;
const themeToggle = document.querySelector(".theme-toggle");
const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".navigation");
const year = document.querySelector("#current-year");
const unlockScreen = document.querySelector("#unlock-screen");
const unlockButton = document.querySelector("#unlock-button");
const skipUnlockKey = "skipUnlockForNavigation";
const skipUnlock = sessionStorage.getItem(skipUnlockKey) === "true";
sessionStorage.removeItem(skipUnlockKey);
const starPositions = [
  [4, 9], [11, 22], [18, 7], [25, 18], [32, 5], [8, 25], [89, 29], [95, 21],
  [2, 29], [2, 53], [17, 90], [98, 4], [79, 61], [97, 51], [62, 6], [69, 17],
  [77, 9], [84, 23], [93, 11], [7, 37], [15, 48], [23, 33], [31, 44], [6, 36],
  [49, 49], [57, 39], [66, 47], [74, 35], [82, 50], [91, 39], [4, 67], [13, 81],
  [21, 63], [29, 77], [38, 68], [46, 84], [55, 65], [64, 79], [72, 68], [81, 84],
  [89, 65], [97, 78], [28, 26, 1.5], [72, 15, 1.5], [59, 57, 1.5], [9, 57, 1.5],
  [94, 91, 1.5], [2, 16], [13, 13], [22, 25], [35, 10], [42, 20], [52, 7],
  [59, 22], [68, 28], [75, 20], [86, 8], [96, 14], [10, 44], [19, 58],
  [27, 51], [36, 60], [44, 54], [52, 32], [61, 43], [69, 52], [77, 43],
  [85, 57], [94, 47], [7, 74], [18, 87], [34, 86], [43, 72], [52, 93],
  [60, 83], [71, 92], [78, 60], [87, 78], [96, 67],
];
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const starfield = document.createElement("div");
starfield.className = "starfield";
starfield.setAttribute("aria-hidden", "true");
const stars = starPositions.map(([x, y, size = 1]) => {
  const element = document.createElement("span");
  element.className = `starfield__star${size > 1 ? " starfield__star--large" : ""}`;
  element.style.left = `${x}%`;
  element.style.top = `${y}%`;
  starfield.append(element);
  return { element, x, y };
});
if (unlockScreen) {
  unlockScreen.prepend(starfield);
} else {
  document.body.prepend(starfield);
}

function setTheme(theme) {
  root.dataset.theme = theme;
  if (themeToggle) {
    themeToggle.setAttribute(
      "aria-label",
      theme === "dark" ? "Switch to light theme" : "Switch to dark theme",
    );
  }
}

const savedTheme = localStorage.getItem("theme");
const systemPrefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
setTheme(savedTheme || (systemPrefersDark ? "dark" : "light"));

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const nextTheme = root.dataset.theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    localStorage.setItem("theme", nextTheme);
  });
}

function closeMenu() {
  navigation.classList.remove("is-open");
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Open navigation");
}

menuToggle.addEventListener("click", () => {
  const isOpen = navigation.classList.toggle("is-open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
});

navigation.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", closeMenu);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeMenu();
});

document.addEventListener("click", (event) => {
  if (!navigation.contains(event.target) && !menuToggle.contains(event.target)) {
    closeMenu();
  }
});

document.querySelectorAll('a[href]').forEach((link) => {
  const destination = new URL(link.href, window.location.href);
  if (destination.pathname.endsWith("/index.html") && destination.pathname !== window.location.pathname) {
    link.addEventListener("click", () => {
      sessionStorage.setItem(skipUnlockKey, "true");
    });
  }
});

year.textContent = new Date().getFullYear();

if (unlockScreen && unlockButton && !skipUnlock) {
  document.body.classList.add("is-locked");
  document.querySelectorAll("body > :not(#unlock-screen)").forEach((element) => {
    element.inert = true;
  });

  window.setTimeout(() => {
    unlockScreen.classList.add("is-ready");
    unlockButton.disabled = false;
  }, 900);

  unlockButton.addEventListener("click", () => {
    unlockScreen.classList.add("is-leaving");
    unlockButton.disabled = true;
    window.setTimeout(() => {
      document.body.prepend(starfield);
      document.body.classList.remove("is-locked");
      document.querySelectorAll("body > :not(#unlock-screen)").forEach((element) => {
        element.inert = false;
      });
      unlockScreen.remove();
    }, prefersReducedMotion ? 0 : 1350);
  });
} else if (unlockScreen) {
  unlockScreen.remove();
  document.body.prepend(starfield);
}

if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
  let pointerFrame = 0;
  let activeTiltCard = null;

  window.addEventListener("pointermove", (event) => {
    if (pointerFrame) cancelAnimationFrame(pointerFrame);

    pointerFrame = requestAnimationFrame(() => {
      root.style.setProperty("--cursor-x", `${event.clientX}px`);
      root.style.setProperty("--cursor-y", `${event.clientY}px`);
      root.classList.add("cursor-light-active");

      const viewportWidth = root.clientWidth;
      const viewportHeight = root.clientHeight;
      stars.forEach(({ element, x, y }) => {
        const starX = (x / 100) * viewportWidth;
        const starY = (y / 100) * viewportHeight;
        element.classList.toggle("is-lit", Math.hypot(event.clientX - starX, event.clientY - starY) < 110);
      });

      if (!prefersReducedMotion) {
        const card = event.target instanceof Element
          ? event.target.closest(".hero-card, .project-card, .website-card, .coursework-card")
          : null;

        if (card) {
          if (activeTiltCard && activeTiltCard !== card) {
            activeTiltCard.classList.remove("is-tilting");
          }
          const bounds = card.getBoundingClientRect();
          const x = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
          const y = Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height));
          card.style.setProperty("--tilt-x", `${(0.5 - y) * 7}deg`);
          card.style.setProperty("--tilt-y", `${(x - 0.5) * 7}deg`);
          card.classList.add("is-tilting");
          activeTiltCard = card;
        } else {
          activeTiltCard?.classList.remove("is-tilting");
          activeTiltCard = null;
        }
      }

      pointerFrame = 0;
    });
  });

  document.documentElement.addEventListener("pointerleave", () => {
    root.classList.remove("cursor-light-active");
    stars.forEach(({ element }) => element.classList.remove("is-lit"));
    activeTiltCard?.classList.remove("is-tilting");
    activeTiltCard = null;
  });
}