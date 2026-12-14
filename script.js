// ===================================
// DIIVOKE CREATIVE — SHARED SCRIPT
// ===================================

// Formspree AJAX queue shim — queues initForm() calls until the real
// @formspree/ajax script (loaded via CDN with `defer` on every page)
// finishes loading and replaces this stub with the real implementation.
window.formspree = window.formspree || function () {
  (formspree.q = formspree.q || []).push(arguments);
};

document.addEventListener("DOMContentLoaded", () => {
  /* ---------- Randomize order of items in [data-shuffle-grid] containers ---------- */
  document.querySelectorAll("[data-shuffle-grid]").forEach((grid) => {
    const items = Array.from(grid.children);
    for (let i = items.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [items[i], items[j]] = [items[j], items[i]];
    }
    items.forEach((item) => grid.appendChild(item));
  });

  /* ---------- Media grid lightbox (click to enlarge, arrow-key/button navigation) ---------- */
  document.querySelectorAll(".media-grid").forEach((grid) => {
    const items = Array.from(grid.querySelectorAll(".media-grid-item"));
    if (!items.length) return;

    const lightbox = document.createElement("div");
    lightbox.className = "media-lightbox";
    lightbox.innerHTML = `
      <button type="button" class="media-lightbox-close" aria-label="Close">
        <svg width="16" height="16" viewBox="0 0 14 14" fill="none"><path d="M1 1l12 12M13 1L1 13" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
      </button>
      <button type="button" class="media-lightbox-arrow media-lightbox-prev" aria-label="Previous">
        <svg width="18" height="18" viewBox="0 0 12 12" fill="none"><path d="M8 2L3 6l5 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </button>
      <div class="media-lightbox-content"></div>
      <button type="button" class="media-lightbox-arrow media-lightbox-next" aria-label="Next">
        <svg width="18" height="18" viewBox="0 0 12 12" fill="none"><path d="M4 2l5 4-5 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </button>
    `;
    document.body.appendChild(lightbox);

    const content = lightbox.querySelector(".media-lightbox-content");
    const closeBtn = lightbox.querySelector(".media-lightbox-close");
    const prevBtn = lightbox.querySelector(".media-lightbox-prev");
    const nextBtn = lightbox.querySelector(".media-lightbox-next");
    let currentIndex = 0;

    const renderItem = (index) => {
      const item = items[index];
      const sourceImg = item.querySelector("img");
      const sourceVideo = item.querySelector("video");
      content.innerHTML = "";
      if (sourceImg) {
        const img = document.createElement("img");
        img.src = sourceImg.currentSrc || sourceImg.src;
        img.alt = sourceImg.alt;
        content.appendChild(img);
      } else if (sourceVideo) {
        const video = document.createElement("video");
        const source = sourceVideo.querySelector("source");
        video.src = source ? source.src : sourceVideo.currentSrc;
        video.muted = true;
        video.loop = true;
        video.autoplay = true;
        video.playsInline = true;
        video.controls = true;
        content.appendChild(video);
      }
    };

    const open = (index) => {
      currentIndex = (index + items.length) % items.length;
      renderItem(currentIndex);
      lightbox.classList.add("open");
      document.body.classList.add("lightbox-open");
    };

    const close = () => {
      lightbox.classList.remove("open");
      document.body.classList.remove("lightbox-open");
      content.innerHTML = "";
    };

    const showNext = () => open(currentIndex + 1);
    const showPrev = () => open(currentIndex - 1);

    items.forEach((item, index) => {
      item.addEventListener("click", () => open(index));
    });

    closeBtn.addEventListener("click", close);
    nextBtn.addEventListener("click", showNext);
    prevBtn.addEventListener("click", showPrev);
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) close();
    });

    document.addEventListener("keydown", (e) => {
      if (!lightbox.classList.contains("open")) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") showNext();
      if (e.key === "ArrowLeft") showPrev();
    });
  });

  /* ---------- Mobile / full menu toggle ---------- */
  const menuBtn = document.querySelector("[data-menu-open]");
  const menuClose = document.querySelector("[data-menu-close]");
  const menuOverlay = document.querySelector(".menu-overlay");

  if (menuBtn && menuOverlay) {
    menuBtn.addEventListener("click", () => menuOverlay.classList.add("open"));
  }
  if (menuClose && menuOverlay) {
    menuClose.addEventListener("click", () => menuOverlay.classList.remove("open"));
  }

  /* ---------- Project list: menu shortcuts + next/prev project on case pages ---------- */
  // Single source of truth for project order. Add/remove projects here too.
  const PROJECTS = [
    { slug: "gfl-transfer-station", name: "Green Rock Strategies" },
    { slug: "lpga-tour", name: "LPGA Tour" },
    { slug: "jaguars-elite", name: "Jaguars Elite" },
    { slug: "hyrox-simulation", name: "Hyrox Simulation" },
    { slug: "athleta-power-of-she", name: "Athleta" },
    { slug: "gatorball-storybrand", name: "Gatorball Baseball Academy" },
    { slug: "real-estate", name: "Real Estate" },
    { slug: "football", name: "Football" },
    { slug: "endurance-racing", name: "Endurance Racing" },
    { slug: "peak-pulse", name: "Peak Pulse" },
  ];
  const inWorks = /\/works\//.test(location.pathname);
  const worksBase = inWorks ? "" : "works/";
  const currentSlug = (location.pathname.split("/").pop() || "").replace(/\.html$/, "");
  const currentIndex = inWorks ? PROJECTS.findIndex((p) => p.slug === currentSlug) : -1;

  if (menuOverlay) {
    const links = menuOverlay.querySelector(".menu-links");
    if (links) {
      const body = document.createElement("div");
      body.className = "menu-body";
      links.parentNode.insertBefore(body, links);
      body.appendChild(links);
      const list = document.createElement("div");
      list.className = "menu-projects";
      list.innerHTML = '<span class="menu-projects-label">Projects</span>' +
        PROJECTS.map((p, i) =>
          `<a href="${worksBase}${p.slug}.html"${i === currentIndex ? ' class="active"' : ""}>${p.name}</a>`
        ).join("");
      body.appendChild(list);
    }
  }

  if (currentIndex !== -1) {
    const prev = PROJECTS[(currentIndex - 1 + PROJECTS.length) % PROJECTS.length];
    const next = PROJECTS[(currentIndex + 1) % PROJECTS.length];
    const nav = document.createElement("nav");
    nav.className = "container project-pager";
    nav.setAttribute("aria-label", "More projects");
    nav.innerHTML = `
      <a class="project-pager-link project-pager-prev" href="${prev.slug}.html">
        <span class="project-pager-label">Previous</span>
        <span class="project-pager-name">${prev.name}</span>
      </a>
      <a class="project-pager-all" href="../work.html">All Projects</a>
      <a class="project-pager-link project-pager-next" href="${next.slug}.html">
        <span class="project-pager-label">Next Project</span>
        <span class="project-pager-name">${next.name}</span>
      </a>`;
    const contact = document.getElementById("contact");
    if (contact) contact.parentNode.insertBefore(nav, contact);
  }

  /* ---------- Work page category filter ---------- */
  document.querySelectorAll("[data-filter-bar]").forEach((bar) => {
    const grid = document.querySelector(bar.dataset.filterBar);
    if (!grid) return;
    const cards = Array.from(grid.querySelectorAll("[data-category]"));
    bar.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-filter]");
      if (!btn) return;
      bar.querySelectorAll("[data-filter]").forEach((b) => {
        const on = b === btn;
        b.classList.toggle("active", on);
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });
      const f = btn.dataset.filter;
      cards.forEach((c) => {
        c.hidden = f !== "all" && !c.dataset.category.split(" ").includes(f);
      });
    });
  });

  /* ---------- Live clock in nav (Florida, USA - H:MM AM/PM) ---------- */
  const clockEl = document.querySelector("[data-clock]");
  function updateClock() {
    if (!clockEl) return;
    const now = new Date();
    const timeStr = now.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
      timeZone: "America/New_York"
    });
    clockEl.textContent = `Florida, USA - ${timeStr}`;
  }
  updateClock();
  setInterval(updateClock, 30000);

  /* ---------- Generic accordion (service list + FAQ) ---------- */
  document.querySelectorAll("[data-accordion]").forEach((group) => {
    const items = group.querySelectorAll("[data-accordion-item]");
    items.forEach((item) => {
      const trigger = item.querySelector("[data-accordion-trigger]");
      trigger.addEventListener("click", () => {
        const isOpen = item.classList.contains("open");
        // Optional: close siblings for single-open behavior
        if (group.hasAttribute("data-accordion-single")) {
          items.forEach((i) => i.classList.remove("open"));
        }
        item.classList.toggle("open", !isOpen);
      });
    });
  });

  /* ---------- Video production category cards: zoom + flip ---------- */
  const categoryOverlay = document.querySelector("[data-category-overlay]");

  function expandCategoryCard(card) {
    if (card.classList.contains("expanded") || card.classList.contains("animating")) return;

    const rect = card.getBoundingClientRect();
    const placeholder = document.createElement("div");
    placeholder.className = "category-card-placeholder";
    placeholder.style.width = `${rect.width}px`;
    placeholder.style.height = `${rect.height}px`;
    card.parentNode.insertBefore(placeholder, card);
    card._placeholder = placeholder;

    document.body.appendChild(card);
    card.style.position = "fixed";
    card.style.top = `${rect.top}px`;
    card.style.left = `${rect.left}px`;
    card.style.width = `${rect.width}px`;
    card.style.height = `${rect.height}px`;
    card.style.margin = "0";

    card.classList.add("expanded");
    card.setAttribute("aria-expanded", "true");

    // Force a reflow so the browser registers the starting position
    // before we enable the transition and animate to the target size.
    void card.offsetWidth;

    card.classList.add("animating");
    requestAnimationFrame(() => {
      const cardRatio = rect.width / rect.height;
      let targetHeight = Math.min(window.innerHeight * 0.85, 640);
      let targetWidth = targetHeight * cardRatio;
      const maxWidth = window.innerWidth * 0.9;
      if (targetWidth > maxWidth) {
        targetWidth = maxWidth;
        targetHeight = targetWidth / cardRatio;
      }
      card.style.top = `${(window.innerHeight - targetHeight) / 2}px`;
      card.style.left = `${(window.innerWidth - targetWidth) / 2}px`;
      card.style.width = `${targetWidth}px`;
      card.style.height = `${targetHeight}px`;
      card.classList.add("flipped");
    });

    categoryOverlay?.classList.add("visible");
    card.querySelector(".category-card-close")?.focus();
  }

  function collapseCategoryCard(card) {
    if (!card.classList.contains("expanded") || !card._placeholder) return;

    const rect = card._placeholder.getBoundingClientRect();
    card.classList.remove("flipped");
    card.style.top = `${rect.top}px`;
    card.style.left = `${rect.left}px`;
    card.style.width = `${rect.width}px`;
    card.style.height = `${rect.height}px`;
    card.setAttribute("aria-expanded", "false");

    categoryOverlay?.classList.remove("visible");

    let cleaned = false;
    const cleanup = () => {
      if (cleaned) return;
      cleaned = true;
      card.removeEventListener("transitionend", onTransitionEnd);
      clearTimeout(fallbackTimer);
      card.classList.remove("expanded", "animating");
      card.style.position = "";
      card.style.top = "";
      card.style.left = "";
      card.style.width = "";
      card.style.height = "";
      card.style.margin = "";
      if (card._placeholder) {
        card._placeholder.parentNode.insertBefore(card, card._placeholder);
        card._placeholder.remove();
        card._placeholder = null;
      }
      card.focus();
    };
    const onTransitionEnd = (e) => {
      if (e.target === card && e.propertyName === "width") cleanup();
    };
    // Fallback in case transitionend doesn't fire (e.g. a backgrounded tab
    // throttling the animation) so the card can never get stuck mid-collapse.
    const fallbackTimer = setTimeout(cleanup, 600);
    card.addEventListener("transitionend", onTransitionEnd);
  }

  document.querySelectorAll(".category-card").forEach((card) => {
    card.addEventListener("click", (e) => {
      if (e.target.closest(".category-card-close")) return;
      expandCategoryCard(card);
    });
    card.addEventListener("keydown", (e) => {
      if ((e.key === "Enter" || e.key === " ") && !card.classList.contains("expanded")) {
        e.preventDefault();
        expandCategoryCard(card);
      }
    });
    card.querySelector(".category-card-close")?.addEventListener("click", (e) => {
      e.stopPropagation();
      collapseCategoryCard(card);
    });
  });

  categoryOverlay?.addEventListener("click", () => {
    const openCard = document.querySelector(".category-card.expanded");
    if (openCard) collapseCategoryCard(openCard);
  });

  /* ---------- Client project video tabs (multi-video case study pages) ---------- */
  const videoTabsContainer = document.querySelector("[data-video-tabs]");
  const videoTabPlayer = document.querySelector("[data-video-tab-player]");
  const videoTabCaption = document.querySelector("[data-video-tab-caption]");

  if (videoTabsContainer && videoTabPlayer) {
    const videoTabs = videoTabsContainer.querySelectorAll(".video-tab");
    const videoSource = videoTabPlayer.querySelector("source");
    const textGroups = document.querySelectorAll("[data-text-group]");

    videoTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        if (tab.classList.contains("active")) return;

        videoTabs.forEach((t) => {
          t.classList.remove("active");
          t.setAttribute("aria-selected", "false");
        });
        tab.classList.add("active");
        tab.setAttribute("aria-selected", "true");

        videoSource.src = tab.dataset.videoSrc;
        videoTabPlayer.setAttribute("poster", tab.dataset.videoPoster);
        videoTabPlayer.load();
        videoTabPlayer.play().catch(() => {});

        if (videoTabCaption) videoTabCaption.textContent = tab.dataset.videoCaption;

        if (tab.dataset.textGroup && textGroups.length) {
          textGroups.forEach((g) => g.classList.toggle("active", g.dataset.textGroup === tab.dataset.textGroup));
        }
      });
    });
  }

  /* ---------- Client project video category tabs (nested: category > individual video) ---------- */
  const videoCategoryTabsContainer = document.querySelector("[data-video-category-tabs]");

  if (videoCategoryTabsContainer && videoTabPlayer) {
    const categoryTabs = videoCategoryTabsContainer.querySelectorAll(".video-tab");
    const subGroups = document.querySelectorAll("[data-video-sub-group]");
    const gridGroups = document.querySelectorAll("[data-video-grid-group]");
    const photoGroups = document.querySelectorAll("[data-photo-grid-group]");
    const singlePlayerGroup = videoTabPlayer.closest(".video-tab-player-wrap");
    const videoSource = videoTabPlayer.querySelector("source");

    const loadVideo = (src, poster, caption) => {
      videoSource.src = src;
      videoTabPlayer.setAttribute("poster", poster);
      videoTabPlayer.load();
      videoTabPlayer.play().catch(() => {});
      if (videoTabCaption) videoTabCaption.textContent = caption;
    };

    const activateSubTab = (subTab) => {
      const group = subTab.closest("[data-video-sub-group]");
      group.querySelectorAll(".video-sub-tab").forEach((t) => {
        t.classList.remove("active");
        t.setAttribute("aria-selected", "false");
      });
      subTab.classList.add("active");
      subTab.setAttribute("aria-selected", "true");
      loadVideo(subTab.dataset.videoSrc, subTab.dataset.videoPoster, subTab.dataset.videoCaption);
    };

    const activateCategory = (tab) => {
      categoryTabs.forEach((t) => {
        t.classList.remove("active");
        t.setAttribute("aria-selected", "false");
      });
      tab.classList.add("active");
      tab.setAttribute("aria-selected", "true");

      const categoryKey = tab.dataset.categoryTab;
      const gridGroup = document.querySelector(`[data-video-grid-group="${categoryKey}"]`);
      const photoGroup = document.querySelector(`[data-photo-grid-group="${categoryKey}"]`);

      subGroups.forEach((g) => g.classList.toggle("active", g.dataset.videoSubGroup === categoryKey));

      gridGroups.forEach((g) => {
        const isActive = g === gridGroup;
        g.classList.toggle("active", isActive);
        if (!isActive) g.querySelectorAll("video").forEach((v) => v.pause());
      });

      photoGroups.forEach((g) => g.classList.toggle("active", g === photoGroup));

      if (gridGroup) {
        // Grid category (e.g. Media Day): hide the single shared player, videos autoplay on their own.
        if (singlePlayerGroup) singlePlayerGroup.classList.add("is-hidden");
        if (videoTabCaption) videoTabCaption.classList.add("is-hidden");
        videoTabPlayer.pause();
        gridGroup.querySelectorAll("video").forEach((v) => v.play().catch(() => {}));
        return;
      }

      if (photoGroup) {
        // Photo category (e.g. Summer Grant): hide the single shared player, show the photo grid.
        if (singlePlayerGroup) singlePlayerGroup.classList.add("is-hidden");
        if (videoTabCaption) videoTabCaption.classList.add("is-hidden");
        videoTabPlayer.pause();
        return;
      }

      if (singlePlayerGroup) singlePlayerGroup.classList.remove("is-hidden");
      if (videoTabCaption) videoTabCaption.classList.remove("is-hidden");

      if (tab.dataset.videoSrc) {
        // Single-video category: the video data lives directly on the category tab.
        loadVideo(tab.dataset.videoSrc, tab.dataset.videoPoster, tab.dataset.videoCaption);
      } else {
        // Multi-video category: reveal its sub-tabs and load the first one by default.
        const group = document.querySelector(`[data-video-sub-group="${categoryKey}"]`);
        const firstSubTab = group ? group.querySelector(".video-sub-tab") : null;
        if (firstSubTab) activateSubTab(firstSubTab);
      }
    };

    categoryTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        if (tab.classList.contains("active")) return;
        activateCategory(tab);
      });
    });

    subGroups.forEach((group) => {
      group.querySelectorAll(".video-sub-tab").forEach((subTab) => {
        subTab.addEventListener("click", () => {
          if (subTab.classList.contains("active")) return;
          activateSubTab(subTab);
        });
      });
    });
  }

  /* ---------- Photo slideshow (shuffled, auto-advancing, swipeable) + full-screen lightbox ---------- */
  // Photos come from an auto-generated manifest (e.g. assets/peak-pulse/photo-shoots/photos.js,
  // built by scripts/build-photo-shoots.py). data-photo-base prefixes its root-relative paths.
  document.querySelectorAll("[data-photo-slideshow]").forEach((slideshow) => {
    const shuffle = (list) => {
      const out = list.slice();
      for (let i = out.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [out[i], out[j]] = [out[j], out[i]];
      }
      return out;
    };

    // Random order on every load, but no two black-and-white photos back to back (including
    // across the loop from last to first): each B&W photo takes its own gap between colour ones.
    const spreadBlackAndWhite = (list) => {
      const color = shuffle(list.filter((p) => !p.bw));
      const bw = shuffle(list.filter((p) => p.bw));
      if (bw.length > color.length) return shuffle(list);
      const gaps = shuffle(color.map((_, i) => i)).slice(0, bw.length);
      const spread = color.flatMap((p, i) => (gaps.includes(i) ? [p, bw[gaps.indexOf(i)]] : [p]));
      const offset = Math.floor(Math.random() * spread.length);
      return spread.slice(offset).concat(spread.slice(0, offset));
    };

    const photos = spreadBlackAndWhite(window.PEAK_PULSE_PHOTO_SHOOTS || []);
    const stage = slideshow.querySelector("[data-photo-slideshow-stage]");
    const counter = slideshow.querySelector("[data-photo-slideshow-counter]");
    if (!photos.length || !stage) return;

    const base = slideshow.dataset.photoBase || "";
    const total = photos.length;
    const AUTOPLAY_MS = 3000;
    const RESUME_MS = 5000;
    const SWIPE_PX = 40;

    const slides = photos.map((photo) => {
      const img = document.createElement("img");
      img.className = "photo-slideshow-slide";
      img.alt = photo.alt;
      img.width = photo.width;
      img.height = photo.height;
      img.loading = "lazy";
      img.decoding = "async";
      img.draggable = false;
      stage.appendChild(img);
      return img;
    });

    let current = 0;
    let timer = null;
    let resumeTimer = null;
    let hovering = false;
    let inView = false;
    let lightboxOpen = false;

    // Only the current and next slides get a src, so the rest load on demand.
    const loadSlide = (i) => {
      if (!slides[i].src) slides[i].src = base + photos[i].slide;
    };

    const show = (i) => {
      current = (i + total) % total;
      loadSlide(current);
      loadSlide((current + 1) % total);
      slides.forEach((img, idx) => {
        img.classList.toggle("active", idx === current);
        img.setAttribute("aria-hidden", idx === current ? "false" : "true");
      });
      if (counter) counter.textContent = `${current + 1} / ${total}`;
    };

    const syncAutoplay = () => {
      const canPlay = inView && !hovering && !lightboxOpen && !resumeTimer && !document.hidden;
      if (canPlay && !timer) {
        timer = setInterval(() => show(current + 1), AUTOPLAY_MS);
      } else if (!canPlay && timer) {
        clearInterval(timer);
        timer = null;
      }
    };

    // Manual interaction pauses autoplay, which resumes a few seconds later.
    const pauseForInteraction = () => {
      clearTimeout(resumeTimer);
      resumeTimer = setTimeout(() => {
        resumeTimer = null;
        syncAutoplay();
      }, RESUME_MS);
      syncAutoplay();
    };

    const step = (delta) => {
      show(current + delta);
      pauseForInteraction();
    };

    // Detects horizontal swipes; returns a guard so the click that may follow a swipe is ignored.
    const addSwipe = (el, onSwipe) => {
      let startX = 0;
      let startY = 0;
      let swipedAt = 0;
      el.addEventListener("touchstart", (e) => {
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
        swipedAt = 0;
      }, { passive: true });
      el.addEventListener("touchend", (e) => {
        const dx = e.changedTouches[0].clientX - startX;
        const dy = e.changedTouches[0].clientY - startY;
        if (Math.abs(dx) > SWIPE_PX && Math.abs(dx) > Math.abs(dy)) {
          swipedAt = Date.now();
          onSwipe(dx < 0 ? 1 : -1);
        }
      }, { passive: true });
      return () => Date.now() - swipedAt < 400;
    };

    slideshow.querySelector("[data-photo-slideshow-prev]")?.addEventListener("click", () => step(-1));
    slideshow.querySelector("[data-photo-slideshow-next]")?.addEventListener("click", () => step(1));
    const justSwipedSlideshow = addSwipe(slideshow, step);

    slideshow.addEventListener("pointerenter", (e) => {
      if (e.pointerType !== "mouse") return;
      hovering = true;
      syncAutoplay();
    });
    slideshow.addEventListener("pointerleave", (e) => {
      if (e.pointerType !== "mouse") return;
      hovering = false;
      syncAutoplay();
    });

    if ("IntersectionObserver" in window) {
      new IntersectionObserver((entries) => {
        inView = entries[0].isIntersecting;
        syncAutoplay();
      }, { threshold: 0.3 }).observe(slideshow);
    } else {
      inView = true;
    }
    document.addEventListener("visibilitychange", syncAutoplay);

    /* Full-screen lightbox (reuses the .media-lightbox styles) */
    const lightbox = document.createElement("div");
    lightbox.className = "media-lightbox media-lightbox-full";
    lightbox.setAttribute("role", "dialog");
    lightbox.setAttribute("aria-modal", "true");
    lightbox.setAttribute("aria-label", "Photo viewer");
    lightbox.innerHTML = `
      <button type="button" class="media-lightbox-close" aria-label="Close">
        <svg width="16" height="16" viewBox="0 0 14 14" fill="none"><path d="M1 1l12 12M13 1L1 13" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
      </button>
      <button type="button" class="media-lightbox-arrow media-lightbox-prev" aria-label="Previous photo">
        <svg width="18" height="18" viewBox="0 0 12 12" fill="none"><path d="M8 2L3 6l5 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </button>
      <div class="media-lightbox-content"><img alt="" draggable="false"></div>
      <button type="button" class="media-lightbox-arrow media-lightbox-next" aria-label="Next photo">
        <svg width="18" height="18" viewBox="0 0 12 12" fill="none"><path d="M4 2l5 4-5 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </button>
      <span class="media-lightbox-counter"></span>
    `;
    document.body.appendChild(lightbox);

    const lightboxImg = lightbox.querySelector(".media-lightbox-content img");
    const lightboxCounter = lightbox.querySelector(".media-lightbox-counter");
    const lightboxClose = lightbox.querySelector(".media-lightbox-close");
    let lightboxIndex = 0;
    let lastFocus = null;

    const renderLightbox = (i) => {
      lightboxIndex = (i + total) % total;
      const photo = photos[lightboxIndex];
      // Show the (usually cached) slideshow size instantly, then swap in the full-res file.
      lightboxImg.src = base + photo.slide;
      lightboxImg.alt = photo.alt;
      const full = new Image();
      full.onload = () => {
        if (photos[lightboxIndex] === photo) lightboxImg.src = full.src;
      };
      full.src = base + photo.full;
      new Image().src = base + photos[(lightboxIndex + 1) % total].full;
      lightboxCounter.textContent = `${lightboxIndex + 1} / ${total}`;
    };

    const openLightbox = (i) => {
      lastFocus = document.activeElement;
      lightboxOpen = true;
      syncAutoplay();
      renderLightbox(i);
      lightbox.classList.add("open");
      document.body.classList.add("lightbox-open");
      lightboxClose.focus();
    };

    const closeLightbox = () => {
      lightbox.classList.remove("open");
      document.body.classList.remove("lightbox-open");
      lightboxOpen = false;
      show(lightboxIndex);
      pauseForInteraction();
      lastFocus?.focus();
    };

    stage.addEventListener("click", () => {
      if (justSwipedSlideshow()) return;
      openLightbox(current);
    });
    lightboxClose.addEventListener("click", closeLightbox);
    lightbox.querySelector(".media-lightbox-prev").addEventListener("click", () => renderLightbox(lightboxIndex - 1));
    lightbox.querySelector(".media-lightbox-next").addEventListener("click", () => renderLightbox(lightboxIndex + 1));
    const justSwipedLightbox = addSwipe(lightbox, (delta) => renderLightbox(lightboxIndex + delta));
    lightbox.addEventListener("click", (e) => {
      if (justSwipedLightbox()) return;
      if (e.target === lightbox || e.target.classList.contains("media-lightbox-content")) closeLightbox();
    });

    document.addEventListener("keydown", (e) => {
      if (lightboxOpen) {
        if (e.key === "Escape") closeLightbox();
        if (e.key === "ArrowRight") renderLightbox(lightboxIndex + 1);
        if (e.key === "ArrowLeft") renderLightbox(lightboxIndex - 1);
        return;
      }
      if (!inView || e.target.closest("input, textarea, select")) return;
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    });

    show(0);
  });

  /* ---------- One-at-a-time video reels (e.g. LPGA "Frames" / "1-Hour Turnarounds") ---------- */
  // Videos come from an auto-generated manifest (assets/lpga/videos.js, built by
  // scripts/build-lpga-videos.py). Reels with data-reel-sound play with full audio and are
  // never muted: playback starts from a click, and a play button shows if the browser blocks it.
  const reelEls = document.querySelectorAll("[data-video-reel]");
  const reelTabs = document.querySelectorAll("[data-reel-tab]");

  if (reelEls.length) {
    const reels = {};

    reelEls.forEach((reel) => {
      const key = reel.dataset.videoReel;
      // A reel lists its own videos in data-reel-items (JSON), or falls back to the LPGA manifest.
      let items = [];
      try {
        items = reel.dataset.reelItems ? JSON.parse(reel.dataset.reelItems) : (window.LPGA_VIDEOS || {})[key] || [];
      } catch (err) {
        items = [];
      }
      const video = reel.querySelector("[data-reel-video]");
      const stage = video ? video.closest(".video-reel-stage") : null;
      if (!items.length || !video || !stage) return;

      const base = reel.dataset.reelBase || "";
      const withSound = reel.hasAttribute("data-reel-sound");
      const title = reel.querySelector("[data-reel-title]");
      const counters = reel.querySelectorAll("[data-reel-counter]");
      const volume = reel.querySelector("[data-reel-volume]");
      const fullscreenBtn = reel.querySelector("[data-reel-fullscreen]");
      const fullscreenTarget = reel.querySelector("[data-reel-fullscreen-target]") || stage;
      const muteBtn = reel.querySelector("[data-reel-mute]");
      let index = 0;
      let inView = false;
      let unmuted = false;

      // One video: no arrows or counter, just the video and its title.
      if (items.length < 2) {
        reel.querySelectorAll("[data-reel-prev], [data-reel-next], [data-reel-counter]").forEach((el) => (el.hidden = true));
      }

      video.muted = !withSound;
      video.defaultMuted = !withSound;
      video.loop = true;

      const render = (i) => {
        index = (i + items.length) % items.length;
        const item = items[index];
        // Per-video shape (e.g. one vertical video in a reel of wide ones).
        if (item.shape) {
          stage.classList.toggle("video-reel-stage-portrait", item.shape === "portrait");
          stage.classList.toggle("video-reel-stage-landscape", item.shape !== "portrait");
        }
        // Per-video write-up below the player (e.g. Green Rock projects).
        if (item.textGroup) {
          document.querySelectorAll(".case-text-group[data-text-group]").forEach((g) =>
            g.classList.toggle("active", g.dataset.textGroup === item.textGroup)
          );
        }
        if (item.poster) video.poster = base + item.poster;
        else video.removeAttribute("poster");
        if (title) title.textContent = item.title;
        counters.forEach((c) => (c.textContent = `${index + 1} / ${items.length}`));
      };

      // Sets the source only when needed, so videos load on demand.
      const attach = () => {
        const src = base + items[index].src;
        if (video.getAttribute("src") !== src) video.src = src;
      };

      const play = () => {
        attach();
        video.muted = !(withSound || unmuted);
        const attempt = video.play();
        if (attempt) {
          attempt.catch(() => {
            // Autoplay with sound was blocked: show the play button, never fall back to muted.
            if (withSound) reel.classList.add("is-paused");
          });
        }
      };

      const pause = () => video.pause();

      const go = (delta) => {
        if (items.length < 2) return;
        video.pause();
        render(index + delta);
        play();
      };

      if (withSound) {
        video.addEventListener("play", () => reel.classList.remove("is-paused"));
        video.addEventListener("pause", () => reel.classList.add("is-paused"));
        reel.querySelector("[data-reel-play]")?.addEventListener("click", play);
        reel.querySelector("[data-reel-toggle]")?.addEventListener("click", () => (video.paused ? play() : pause()));
        volume?.addEventListener("input", () => (video.volume = Number(volume.value)));

        const canFullscreen = fullscreenTarget.requestFullscreen || fullscreenTarget.webkitRequestFullscreen || video.webkitEnterFullscreen;
        if (!canFullscreen && fullscreenBtn) fullscreenBtn.hidden = true;
        fullscreenBtn?.addEventListener("click", () => {
          const current = document.fullscreenElement || document.webkitFullscreenElement;
          if (current) {
            (document.exitFullscreen || document.webkitExitFullscreen).call(document);
          } else if (fullscreenTarget.requestFullscreen) {
            fullscreenTarget.requestFullscreen().catch(() => {});
          } else if (fullscreenTarget.webkitRequestFullscreen) {
            fullscreenTarget.webkitRequestFullscreen();
          } else if (video.webkitEnterFullscreen) {
            video.webkitEnterFullscreen(); // iPhone only supports fullscreen on the video itself
          }
        });
      }

      muteBtn?.addEventListener("click", () => {
        unmuted = !unmuted;
        video.muted = !unmuted;
        muteBtn.classList.toggle("is-unmuted", unmuted);
        muteBtn.setAttribute("aria-pressed", unmuted ? "true" : "false");
        muteBtn.setAttribute("aria-label", unmuted ? "Mute video" : "Unmute video");
        if (video.paused) play();
      });

      reel.querySelector("[data-reel-prev]")?.addEventListener("click", () => go(-1));
      reel.querySelector("[data-reel-next]")?.addEventListener("click", () => go(1));

      // No save/PiP/"show controls" context menu on any reel video.
      stage.addEventListener("contextmenu", (e) => e.preventDefault());

      let startX = 0;
      let startY = 0;
      stage.addEventListener("touchstart", (e) => {
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
      }, { passive: true });
      stage.addEventListener("touchend", (e) => {
        const dx = e.changedTouches[0].clientX - startX;
        const dy = e.changedTouches[0].clientY - startY;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1);
      }, { passive: true });

      // Tracks visibility so the keyboard arrows only drive the reel on screen.
      if ("IntersectionObserver" in window) {
        new IntersectionObserver((entries) => {
          inView = entries[0].isIntersecting;
        }).observe(stage);
      } else {
        inView = true;
      }

      render(0);
      if (withSound) reel.classList.add("is-paused");
      // Silent reels simply autoplay, muted and looped.
      else if (reel.classList.contains("active")) play();
      reels[key] = { reel, play, pause, go, isActive: () => reel.classList.contains("active"), isInView: () => inView };
    });

    reelTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        if (tab.classList.contains("active")) return;
        const key = tab.dataset.reelTab;
        reelTabs.forEach((t) => {
          t.classList.toggle("active", t === tab);
          t.setAttribute("aria-selected", t === tab ? "true" : "false");
        });
        // Panels that aren't reels (a video grid, a photo slideshow) switch with the tabs too.
        reelEls.forEach((el) => el.classList.toggle("active", el.dataset.videoReel === key));
        Object.entries(reels).forEach(([k, r]) => {
          // Only one video plays at a time; this click also unlocks playback with sound.
          if (k === key) r.play();
          else r.pause();
        });
      });
    });

    document.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      if (e.target.closest("input, textarea, select")) return;
      const fullscreenEl = document.fullscreenElement || document.webkitFullscreenElement;
      const active = Object.values(reels).find((r) => r.isActive() && (r.isInView() || (fullscreenEl && r.reel.contains(fullscreenEl))));
      if (active) active.go(e.key === "ArrowRight" ? 1 : -1);
    });
  }

  /* ---------- Autoplay-on-view videos with click-to-unmute ---------- */
  const autoplayWraps = document.querySelectorAll(".video-autoplay-wrap");

  if (autoplayWraps.length && "IntersectionObserver" in window) {
    const autoplayObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const video = entry.target.querySelector("video");
          if (!video) return;
          if (entry.isIntersecting) {
            video.play().catch(() => {});
          } else {
            video.pause();
          }
        });
      },
      { threshold: 0.4 }
    );

    autoplayWraps.forEach((wrap) => {
      const video = wrap.querySelector("video");
      if (!video) return;

      autoplayObserver.observe(wrap);

      const muteBtn = wrap.querySelector("[data-video-mute-toggle]");
      if (muteBtn) {
        muteBtn.addEventListener("click", () => {
          video.muted = !video.muted;
          muteBtn.classList.toggle("is-unmuted", !video.muted);
          muteBtn.setAttribute("aria-pressed", String(!video.muted));
          muteBtn.setAttribute("aria-label", video.muted ? "Unmute video" : "Mute video");
        });
      }
    });
  }

  /* ---------- Contact form (Formspree AJAX) ---------- */
  const contactForm = document.querySelector("[data-contact-form]");
  if (contactForm) {
    formspree("initForm", {
      formElement: "[data-contact-form]",
      formId: "xvzjyqno",
    });
  }

  /* ---------- Multi-step contact form ---------- */
  if (contactForm) {
    const steps = Array.from(contactForm.querySelectorAll("[data-form-step]"));
    const backBtn = contactForm.querySelector("[data-form-back]");
    const nextBtn = contactForm.querySelector("[data-form-next]");
    const submitBtn = contactForm.querySelector("[data-fs-submit-btn]");
    const nav = contactForm.querySelector(".form-nav");
    const totalSteps = steps.length;
    let currentStep = 1;

    const isStepValid = (step) => {
      const checkboxes = step.querySelectorAll('input[type="checkbox"]');
      if (checkboxes.length) return Array.from(checkboxes).some((cb) => cb.checked);
      const field = step.querySelector("input, textarea");
      return !!field && field.value.trim().length > 0;
    };

    const updateNextState = () => {
      nextBtn.disabled = !isStepValid(steps[currentStep - 1]);
    };

    const showStep = (n) => {
      steps.forEach((step) => {
        step.classList.toggle("is-active", Number(step.dataset.formStep) === n);
      });

      const isFirst = n === 1;
      const isLast = n === totalSteps;

      backBtn.classList.toggle("is-hidden", isFirst);
      nav.classList.toggle("is-first", isFirst);
      nextBtn.classList.toggle("is-hidden", isLast);
      submitBtn.classList.toggle("is-hidden", !isLast);

      updateNextState();

      steps[n - 1].querySelector("input, textarea")?.focus({ preventScroll: true });
    };

    contactForm.querySelectorAll("[data-step-input]").forEach((input) => {
      input.addEventListener("input", updateNextState);
      input.addEventListener("keydown", (e) => {
        if (e.key !== "Enter" || currentStep === totalSteps) return;
        e.preventDefault();
        if (!nextBtn.disabled) {
          currentStep += 1;
          showStep(currentStep);
        }
      });
    });

    contactForm.querySelectorAll('[data-form-step] input[type="checkbox"]').forEach((cb) => {
      cb.addEventListener("change", () => {
        cb.closest(".form-checkbox")?.classList.toggle("is-checked", cb.checked);
        updateNextState();
      });
    });

    nextBtn.addEventListener("click", () => {
      if (nextBtn.disabled || currentStep >= totalSteps) return;
      currentStep += 1;
      showStep(currentStep);
    });

    backBtn.addEventListener("click", () => {
      if (currentStep <= 1) return;
      currentStep -= 1;
      showStep(currentStep);
    });

    // Formspree resets the form on a successful submission; sync our step
    // state back to the start once that native reset has actually run.
    contactForm.addEventListener("reset", () => {
      setTimeout(() => {
        contactForm.querySelectorAll(".form-checkbox.is-checked").forEach((el) => el.classList.remove("is-checked"));
        currentStep = 1;
        showStep(currentStep);
      }, 0);
    });

    showStep(currentStep);
  }
});
