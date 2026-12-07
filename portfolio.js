const categories = {
  identity: ["Pausa — айдентика кофейни", "Antithesis — айдентика бренда одежды", "Nura — айдентика чайного бренда", "Aeris — айдентика стоматологической клиники", "Node — айдентика фестиваля современного искусства", "NovaBank — айдентика онлайн-банка", "foam — айдентика и дизайн упаковки", "OXRA — логотип гончарной мастерской"],
  sites: ["Halten — интернет-магазин электросамокатов", "Aeris — сайт клиники", "Boundary — интернет-магазин", "WATG — сайт", "Yohji Yamamoto — интернет-магазин"],
  apps: ["NovaBank — приложение для онлайн-банка", "Smile — приложение для онлайн-кинотеатра"],
  posters: ["Node — don't blink", "Node — let art happen", "Node — festival", "Node — art happens between us", "Pausa — paws are welcome", "Pausa — life sounds better on vinyl", "Omniscient", "Типографический постер", "Baldur", "Afterlyfe", "Yeat", "Lifestyle"],
  banners: ["Магазин в vk и max", "UDS seller", "Продажи без комиссии", "Telegram, vk, max", "Свой магазин. своя цена", "Свой интернет-магазин бесплатно"],
  merch: ["UDS — футболка, вид сзади", "UDS — футболка, вид спереди"],
};
const captions = {
  identity: [
    "Pausa — брендинг кофейни", "Antithesis — логотип бренда одежды",
    "Nura — брендинг и упаковка премиального чая",
    "Aeris — брендинг частной стоматологии",
    "Node — айдентика фестиваля современного искусства",
    "Nova-bank — айдентика носителей онлайн-банка",
    "foam — айдентика и дизайн упаковки",
    "OXRA — логотип гончарной мастерской",
  ],
  sites: [
    "Halten — интернет-магазин электросамокатов",
    "Aeris — лендинг частной стоматологии",
    "Boundary — интернет-магазин ювелирных украшений",
    "WATG — лендинг архитектурной компании",
    "YY shop — интернет-магазин авангардной одежды",
  ],
  apps: ["NovaBank — приложение для онлайн-банка", "Smile — приложение для онлайн-кинотеатра"],
  merch: ["Unit 01 — мерч IT-компании", "UDS — фирменная одежда IT-компании"],
};

const assets = window.portfolioAssets ?? {};
const siteLinks = {
  "sites/1": "https://www.behance.net/gallery/252178707/HALTEN",
  "sites/2": "https://aeris-dental.site/",
  "sites/3": "https://dprofile.ru/case/190820/boundary-e-commerce",
  "sites/4": "https://watg-architects.webflow.io/",
  "sites/5": "https://www.behance.net/gallery/216409393/Yohji-Yamamoto-Shop-E-commerce-Website",
};
const detailPages = {
  "home/1": "pausa", "home/2": "antithesis", "home/3": "nura",
  "home/4": "aeris", "home/5": "node", "home/6": "novabank", "home/7": "foam", "home/8": "oxra",
  "apps/1": "novabank_app", "apps/2": "smile_app",
  "merch/1": "unit01", "merch/2": "uds",
};
const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
const works = document.querySelector("#works");
const preview = document.querySelector(".preview");
const previewImage = preview.querySelector(".preview-image");
const previewTitle = preview.querySelector("#preview-title");
const previewCounter = preview.querySelector(".preview-counter");
let previewCategory = null;
let previewIndex = 0;
let previewRequest = 0;
const fullImages = new Map();
let category = "identity";
let requestedCategory = category;
const ready = new Map();
const cardCache = new Map();
const compactImages = window.matchMedia?.("(max-width: 1279px), (max-width: 1366px) and (pointer: coarse)").matches;
const darkLayout = true;

function makeImage(key, alt) {
  const path = assets[key];
  if (!path) return null;
  const image = new Image();
  image.alt = alt;
  image.decoding = "async";
  image.loading = "eager";
  image.src = path;
  return image;
}

function createUrl(selected) {
  const url = new URL(location.href);
  url.hash = selected === "identity" ? "" : "tab=" + selected;
  return url;
}

function fullImage(key) {
  if (!fullImages.has(key)) {
    const image = new Image();
    image.src = assets[key];
    fullImages.set(key, image.decode().then(() => image).catch(() => null));
  }
  return fullImages.get(key);
}

function renderPreview() {
  const name = previewCategory;
  const index = previewIndex;
  const key = `${name}/${index + 1}`;
  const request = ++previewRequest;
  previewTitle.textContent = categories[name][index];
  previewCounter.textContent = `${index + 1} / ${categories[name].length}`;
  previewImage.alt = categories[name][index];
  previewImage.src = `./assets/${compactImages ? "thumbs-small" : "thumbs"}/${key}.jpg`;
  fullImage(key).then(image => {
    if (image && request === previewRequest && preview.open) previewImage.src = image.src;
  });
  for (const adjacent of [(index + 1) % categories[name].length, (index - 1 + categories[name].length) % categories[name].length]) {
    fullImage(`${name}/${adjacent + 1}`);
  }
}

function movePreview(direction) {
  if (!preview.open || !previewCategory) return;
  previewIndex = (previewIndex + direction + categories[previewCategory].length) % categories[previewCategory].length;
  renderPreview();
}

function runPreview(name, index) {
  previewCategory = name;
  previewIndex = index;
  preview.showModal();
  renderPreview();
}

function buildCards(name, background = false) {
  const source = name === "identity" ? "home" : name;
  const orderedIndexes = name === "identity" ? [6, 2, 7, 0, 3, 4, 1, 5] : categories[name].map((_, index) => index);
  return orderedIndexes.map((index, position) => {
    const title = categories[name][index];
    const key = source + "/" + (index + 1);
    const art = assets[key] ? new Image() : null;
    const detailUrl = detailPages[key] ? `./cases/${detailPages[key]}` : null;
    const externalUrl = siteLinks[key];
    const card = document.createElement(detailUrl || externalUrl ? "a" : art ? "button" : "div");
    card.className = "card";
    if (art) {
      const plane = document.createElement("span");
      plane.className = "card-plane";
      art.alt = title;
      art.loading = position < (compactImages ? 2 : 3) ? "eager" : "lazy";
      art.decoding = "async";
      art.fetchPriority = background ? "low" : position < (compactImages ? 2 : 3) ? "high" : "low";
      art.src = name === "identity"
        ? assets[key]
        : `./assets/${compactImages ? "thumbs-small" : "thumbs"}/${key}.jpg`;
      plane.append(art);
      if (captions[name]) {
        const caption = document.createElement("span");
        caption.className = "card-caption";
        caption.textContent = captions[name][index].replace(" — ", " —\n");
        plane.append(caption);
      }
      card.append(plane);
      attachCardMotion(card, plane);
      if (detailUrl) {
        card.href = detailUrl;
        card.setAttribute("aria-label", title + " — открыть проект");
      } else if (externalUrl) {
        card.href = externalUrl;
        card.target = "_blank";
        card.rel = "noopener noreferrer";
        card.setAttribute("aria-label", title + " — открыть в новой вкладке");
      } else {
        card.type = "button";
        card.setAttribute("aria-label", title + " — открыть изображение");
        card.addEventListener("click", () => runPreview(name, index));
      }
    } else {
      card.textContent = title;
    }
    return card;
  });
}

// The link stays fixed in the grid; only its inner plane rotates.
const tiltMedia = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
function attachCardMotion(card, plane) {
  const caption = plane.querySelector(".card-caption");
  let x = 0, y = 0, vx = 0, vy = 0, targetX = 0, targetY = 0, frame = 0;
  let pointerX = 0, pointerY = 0, captionActive = false, captionFrame = 0;
  function hideCaption() {
    captionActive = false;
    card.classList.remove("is-caption-active");
  }
  function placeCaption() {
    captionFrame = 0;
    if (!captionActive || !caption) return;
    const rect = card.getBoundingClientRect();
    if (pointerX < rect.left || pointerX > rect.right || pointerY < rect.top || pointerY > rect.bottom) {
      hideCaption();
      return;
    }
    const half = caption.offsetWidth / 2;
    caption.style.left = `${Math.max(half + 10, Math.min(rect.width - half - 10, pointerX - rect.left))}px`;
    caption.style.top = `${Math.max(10, Math.min(rect.height - caption.offsetHeight - 10, pointerY - rect.top + 20))}px`;
  }
  function tick() {
    frame = 0;
    vx = (vx + (targetX - x) * .085) * .76;
    vy = (vy + (targetY - y) * .085) * .76;
    x += vx; y += vy;
    plane.style.transform = `rotateX(${x.toFixed(3)}deg) rotateY(${y.toFixed(3)}deg)`;
    if (Math.abs(vx) + Math.abs(vy) + Math.abs(targetX - x) + Math.abs(targetY - y) > .012) {
      frame = requestAnimationFrame(tick);
    } else {
      x = targetX; y = targetY; vx = vy = 0;
      if (!targetX && !targetY) plane.style.transform = "";
    }
  }
  function start() { if (!frame) frame = requestAnimationFrame(tick); }
  card.addEventListener("pointermove", event => {
    if (!tiltMedia.matches || event.pointerType !== "mouse") return;
    pointerX = event.clientX;
    pointerY = event.clientY;
    const rect = card.getBoundingClientRect();
    const nx = Math.max(-1, Math.min(1, (event.clientX - rect.left) / rect.width * 2 - 1));
    const ny = Math.max(-1, Math.min(1, (event.clientY - rect.top) / rect.height * 2 - 1));
    targetX = -ny * 5.2;
    targetY = nx * 5.2;
    if (caption) {
      captionActive = true;
      card.classList.add("is-caption-active");
      placeCaption();
    }
    start();
  }, { passive: true });
  card.addEventListener("pointerleave", () => {
    targetX = targetY = 0;
    hideCaption();
    start();
  });
  window.addEventListener("scroll", () => {
    if (captionActive && !captionFrame) captionFrame = requestAnimationFrame(placeCaption);
  }, { passive: true });
  tiltMedia.addEventListener("change", () => {
    targetX = targetY = 0;
    hideCaption();
    if (frame) cancelAnimationFrame(frame);
    frame = 0; x = y = vx = vy = 0;
    plane.style.transform = "";
    caption?.style.removeProperty("left");
    caption?.style.removeProperty("top");
  });
}

function showWorks() {
  works.dataset.category = category;
  works.replaceChildren(...cardCache.get(category));

  for (const tab of tabs) {
    const active = tab.dataset.category === category;
    tab.setAttribute("aria-selected", String(active));
    tab.tabIndex = active ? 0 : -1;
    if (active) works.setAttribute("aria-labelledby", tab.id);
  }
}

function renderRoute() {
  const requested = new URLSearchParams(location.hash.slice(1)).get("tab");
  selectCategory(Object.hasOwn(categories, requested) ? requested : "identity");
}

async function selectCategory(next) {
  if (next !== category) document.querySelector('.tabs')?.dispatchEvent(new CustomEvent('tabflow', { detail: { to: next } }));
  requestedCategory = next;
  if (next === category && works.children.length) return;
  for (const tab of tabs) tab.setAttribute("aria-selected", String(tab.dataset.category === next));
  // Keep the previous cards until the first visible row is decoded.
  ensureCards(next);
  cardCache.get(next).slice(0, compactImages ? 2 : 3).forEach(card => { const image = card.querySelector("img"); if (image) image.fetchPriority = "high"; });
  await ready.get(next);
  if (requestedCategory !== next) return;
  category = next;
  showWorks();
}

function selectTab(tab) {
  history.replaceState({}, "", createUrl(tab.dataset.category));
  selectCategory(tab.dataset.category);
}

for (const [index, tab] of tabs.entries()) {
  tab.addEventListener("click", () => selectTab(tab));
  tab.addEventListener("keydown", (event) => {
    const destination = {
      ArrowLeft: (index - 1 + tabs.length) % tabs.length,
      ArrowRight: (index + 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    }[event.key];
    if (destination === undefined) return;
    event.preventDefault();
    tabs[destination].focus();
    selectTab(tabs[destination]);
  });
}

const footer = document.querySelector("#contacts-template").content.cloneNode(true);
for (const key of ["ui/signature", "ui/signature-end"]) {
  const image = makeImage(key, "");
  if (image && darkLayout) image.src = `./assets/ui/dark/${key.split("/")[1]}.svg`;
  if (image) footer.querySelector(".signature").append(image);
}
document.querySelector("#home-footer").prepend(footer);

const wordmark = makeImage("ui/title", "Digital designer");
if (wordmark) {
  const picture = document.createElement("picture");
  const source = document.createElement("source");
  source.media = "(max-width: 599px)";
  source.srcset = "./assets/ui/blue/title-mobile.png";
  const darkSource = document.createElement("source");
  darkSource.media = "(min-width: 960px)";
  darkSource.srcset = "./assets/ui/dark/title.svg";
  picture.append(source, darkSource, wordmark);
  document.querySelector("#wordmark").replaceChildren(picture);
}
if (assets["ui/tabs"]) document.querySelector(".tabs").classList.add("has-tabs");

const hero = document.querySelector(".hero");
let smoothScroller = null;
const returnToProjects = new URLSearchParams(location.search).get("view") === "projects";
// Keep the browser's native document scroll and anchors. Smooth only wheel
// input on desktop; touch and reduced-motion visitors use their native scroll.
if (window.matchMedia("(min-width: 960px) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) {
  const scrollScript = document.createElement("script");
  scrollScript.src = "./vendor/lenis-1.3.29.min.js";
  scrollScript.onload = () => {
    if (!window.Lenis) return;
    smoothScroller = new window.Lenis({
      autoRaf: true,
      anchors: true,
      smoothWheel: true,
      syncTouch: false,
      lerp: .11,
      wheelMultiplier: .88,
      prevent: node => Boolean(node.closest?.(".preview")),
    });
  };
  document.head.append(scrollScript);
}
document.querySelectorAll('a[href^="#"]').forEach(link => link.addEventListener("click", event => {
  const target = document.querySelector(link.getAttribute("href"));
  if (!target) return;
  event.preventDefault();
  history.pushState(null, "", link.getAttribute("href"));
  if (smoothScroller) smoothScroller.scrollTo(target, { duration: 1.35 });
  else target.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
}));
const heroCta = document.querySelector(".hero-cta");
const ctaMotion = window.matchMedia("(min-width: 1280px) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
let ctaScale = 1, ctaVelocity = 0, ctaTarget = 1, ctaFrame = 0;
function animateCta() {
  ctaFrame = 0;
  ctaVelocity = (ctaVelocity + (ctaTarget - ctaScale) * .13) * .78;
  ctaScale += ctaVelocity;
  heroCta.style.transform = `scale(${ctaScale.toFixed(4)})`;
  if (Math.abs(ctaVelocity) > .0002 || Math.abs(ctaTarget - ctaScale) > .0002) {
    ctaFrame = requestAnimationFrame(animateCta);
  } else {
    ctaScale = ctaTarget;
    heroCta.style.transform = `scale(${ctaTarget})`;
  }
}
function setCtaTarget(active) {
  if (!ctaMotion.matches) return;
  heroCta.style.transition = "none";
  const next = active ? 1.055 : 1;
  if (active && ctaTarget !== next) ctaVelocity += .038;
  ctaTarget = next;
  if (!ctaFrame) ctaFrame = requestAnimationFrame(animateCta);
}
heroCta.addEventListener("pointerenter", () => setCtaTarget(true));
heroCta.addEventListener("pointerleave", () => setCtaTarget(false));
heroCta.addEventListener("focus", () => setCtaTarget(true));
heroCta.addEventListener("blur", () => setCtaTarget(false));
ctaMotion.addEventListener("change", () => {
  if (ctaFrame) cancelAnimationFrame(ctaFrame);
  ctaFrame = 0; ctaScale = ctaTarget = 1; ctaVelocity = 0;
  heroCta.style.transform = "";
  heroCta.style.transition = "";
});
const parallaxMedia = window.matchMedia("(min-width: 1280px) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
let heroX = 0, heroY = 0, goalX = 0, goalY = 0, heroFrame = 0;
function animateHero() {
  heroFrame = 0;
  heroX += (goalX - heroX) * .085;
  heroY += (goalY - heroY) * .085;
  hero.style.setProperty("--hero-move-x", `${heroX.toFixed(2)}px`);
  hero.style.setProperty("--hero-move-y", `${heroY.toFixed(2)}px`);
  hero.style.setProperty("--hero-chip-x", `${(heroX * 1.45).toFixed(2)}px`);
  hero.style.setProperty("--hero-chip-y", `${(heroY * 1.45).toFixed(2)}px`);
  if (Math.abs(goalX - heroX) > .03 || Math.abs(goalY - heroY) > .03) heroFrame = requestAnimationFrame(animateHero);
}
function startHeroMotion() { if (!heroFrame) heroFrame = requestAnimationFrame(animateHero); }
hero.addEventListener("pointermove", (event) => {
  if (!parallaxMedia.matches || event.pointerType !== "mouse") return;
  const box = hero.getBoundingClientRect();
  goalX = -((event.clientX - box.left) / box.width * 2 - 1) * 18;
  goalY = -((event.clientY - box.top) / box.height * 2 - 1) * 14;
  startHeroMotion();
}, { passive: true });
hero.addEventListener("pointerleave", () => { goalX = goalY = 0; startHeroMotion(); });
parallaxMedia.addEventListener("change", () => { goalX = goalY = 0; startHeroMotion(); });

// Keep the exported triangular pointer over every card.
const cursorMedia = window.matchMedia("(min-width: 1280px) and (hover: hover) and (pointer: fine)");
{
  const cursor = document.createElement("div");
  cursor.className = "custom-cursor";
  cursor.setAttribute("aria-hidden", "true");
  cursor.innerHTML = '<img class="cursor-arrow" src="./assets/ui/dark/cursor.svg" width="16.2" height="17.9" alt="">';
  document.body.append(cursor);
  document.documentElement.classList.toggle("has-custom-cursor", cursorMedia.matches);
  document.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse" || !cursorMedia.matches) return;
    cursor.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;
    cursor.classList.add("is-visible");
  }, { passive: true });
  document.addEventListener("pointerout", (event) => {
    if (!event.relatedTarget) cursor.classList.remove("is-visible");
  });
  window.addEventListener("blur", () => cursor.classList.remove("is-visible"));
  cursorMedia.addEventListener("change", () => {
    document.documentElement.classList.toggle("has-custom-cursor", cursorMedia.matches);
    cursor.classList.toggle("is-visible", false);
  });
}

// Build a category on its first visit. Reuse its decoded cards on later visits.
function ensureCards(name, background = false) {
  if (cardCache.has(name)) return;
  const cards = buildCards(name, background);
  cardCache.set(name, cards);
  const images = cards.map(card => card.querySelector(".card-plane > img")).filter(image => image instanceof Image);
  ready.set(name, Promise.all(images.slice(0, compactImages ? 2 : 3).map(image => image.decode().catch(() => undefined))));
}
ensureCards("identity");

preview.addEventListener("click", (event) => {
  if (event.target === preview) preview.close();
});
preview.querySelector(".preview-prev").addEventListener("click", () => movePreview(-1));
preview.querySelector(".preview-next").addEventListener("click", () => movePreview(1));
preview.addEventListener("keydown", (event) => {
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault();
    movePreview(event.key === "ArrowLeft" ? -1 : 1);
  }
});
preview.addEventListener("close", () => { previewCategory = null; ++previewRequest; });
window.addEventListener("hashchange", renderRoute);
// The default category is painted without waiting for the remaining categories.
showWorks();
if (location.hash) renderRoute();

const loader = document.querySelector("#site-loader");
if (loader) {
  const progress = loader.querySelector(".site-loader-percent");
  const started = performance.now();
  let finished = false;
  function countUp() {
    if (finished) return;
    progress.textContent = Math.min(92, Math.floor((performance.now() - started) / 18)) + "%";
    requestAnimationFrame(countUp);
  }
  requestAnimationFrame(countUp);
  const heroImages = Array.from(document.querySelectorAll(".hero img"));
  const heroAvatar = darkLayout ? new Image() : null;
  if (heroAvatar) heroAvatar.src = "./assets/optimized/hero-head-beanie.webp";
  const readyToShow = Promise.all([
    document.fonts.load('500 16px "Golos Text"').catch(() => undefined),
    ...heroImages.map(image => image.decode().catch(() => undefined)),
    ...(heroAvatar ? [heroAvatar.decode().catch(() => undefined)] : []),
  ]);
  Promise.race([readyToShow, new Promise(resolve => setTimeout(resolve, 2500))]).then(() => {
    finished = true;
    progress.textContent = "100%";
    requestAnimationFrame(() => requestAnimationFrame(() => {
      document.documentElement.classList.add("is-ready");
      document.dispatchEvent(new Event("avn:hero-ready"));
      setTimeout(() => {
        document.documentElement.classList.remove("is-loading", "is-ready");
        loader.remove();
        if (returnToProjects) {
          const cleanUrl = new URL(location.href);
          cleanUrl.searchParams.delete("view");
          history.replaceState(null, "", cleanUrl.pathname + cleanUrl.search + "#projects");
          window.scrollTo(0, 0);
          requestAnimationFrame(() => {
            const target = document.querySelector("#projects");
            if (smoothScroller) smoothScroller.scrollTo(target, { duration: 1.35 });
            else target.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
          });
        }
      }, 190);
    }));
  });
}

// Prime category first rows on intent, then one at a time near the project grid.
const saveData = navigator.connection?.saveData || /(^|-)2g$/.test(navigator.connection?.effectiveType || "");
for (const tab of tabs) {
  const warm = () => { if (!saveData) ensureCards(tab.dataset.category, true); };
  tab.addEventListener("pointerenter", warm, { passive: true });
  tab.addEventListener("focus", warm);
  tab.addEventListener("touchstart", warm, { passive: true });
}
if (!saveData && "IntersectionObserver" in window) {
  const observer = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    observer.disconnect();
    const queue = tabs.map(tab => tab.dataset.category).filter(name => name !== "identity");
    const warmNext = () => {
      if (!queue.length || document.hidden) return;
      const name = queue.shift();
      ensureCards(name, true);
      ready.get(name).finally(() => setTimeout(warmNext, 150));
    };
    document.fonts.ready.then(() => setTimeout(warmNext, 250));
  }, { rootMargin: "500px" });
  document.addEventListener("avn:hero-ready", () => observer.observe(document.querySelector("#projects")), { once: true });
}
