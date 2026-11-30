const overview = document.querySelector(".travel-overview");
const timeline = overview.querySelector(".travel-timeline");
const links = [...timeline.querySelectorAll("a")];
const days = links.map((link) => document.getElementById(link.hash.slice(1)));
const mobileTimeline = matchMedia("(max-width: 720px)");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
let currentDay = 0;
let scrollFrame;

function highlightDay() {
  scrollFrame = undefined;
  const marker = mobileTimeline.matches ? overview.offsetHeight + 28 : 100;
  let index = days.findLastIndex((day) => day.getBoundingClientRect().top <= marker);
  index = Math.max(0, index);
  if (index === currentDay) return;

  links[currentDay].removeAttribute("aria-current");
  const currentLink = links[index];
  currentLink.setAttribute("aria-current", "location");
  currentDay = index;

  if (mobileTimeline.matches) {
    const bounds = timeline.getBoundingClientRect();
    const item = currentLink.getBoundingClientRect();
    if (item.left < bounds.left || item.right > bounds.right) {
      timeline.scrollTo({
        left: timeline.scrollLeft + item.left - bounds.left - (bounds.width - item.width) / 2,
        behavior: reducedMotion.matches ? "instant" : "smooth",
      });
    }
  }
}

function scheduleHighlight() {
  scrollFrame ??= requestAnimationFrame(highlightDay);
}

function updateStickyOffset() {
  document.documentElement.style.setProperty(
    "--travel-sticky-offset",
    mobileTimeline.matches ? `${overview.offsetHeight + 14}px` : "1.5rem",
  );
  scheduleHighlight();
}

addEventListener("scroll", scheduleHighlight, { passive: true });
addEventListener("resize", updateStickyOffset);
if ("ResizeObserver" in window) new ResizeObserver(updateStickyOffset).observe(overview);
updateStickyOffset();

if ("IntersectionObserver" in window) {
  const entranceObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("is-entering");
      entranceObserver.unobserve(entry.target);
      entry.target.addEventListener("animationend", () => {
        entry.target.classList.remove("is-entering");
      }, { once: true });
    }
  });
  if (!reducedMotion.matches) days.forEach((day) => entranceObserver.observe(day));
}

const dialog = document.querySelector(".travel-lightbox");
if (typeof dialog.showModal === "function") {
  const image = dialog.querySelector("img");
  const previous = dialog.querySelector("[data-photo-prev]");
  const next = dialog.querySelector("[data-photo-next]");
  const close = dialog.querySelector("[data-photo-close]");
  let gallery = [];
  let photoIndex = 0;
  let opener;

  function showPhoto(index) {
    photoIndex = (index + gallery.length) % gallery.length;
    const photo = gallery[photoIndex];
    image.alt = photo.querySelector("img").alt;
    image.src = photo.href;
  }

  document.addEventListener("click", (event) => {
    const photo = event.target.closest("[data-photo]");
    if (!photo || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    opener = photo;
    gallery = [...photo.closest(".travel-gallery").querySelectorAll("[data-photo]")];
    previous.disabled = next.disabled = gallery.length < 2;
    showPhoto(gallery.indexOf(photo));
    dialog.showModal();
  });

  previous.addEventListener("click", () => showPhoto(photoIndex - 1));
  next.addEventListener("click", () => showPhoto(photoIndex + 1));
  close.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") showPhoto(photoIndex - 1);
    if (event.key === "ArrowRight") showPhoto(photoIndex + 1);
  });
  dialog.addEventListener("close", () => {
    image.removeAttribute("src");
    opener?.focus({ preventScroll: true });
  });
}
