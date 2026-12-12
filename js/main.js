/* BluePeakAI — Supersweet-Inspired Motion, Lenis & Interactive Engine */
document.addEventListener("DOMContentLoaded", () => {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 1. Initialize Lenis Smooth Scroll (matches supersweet.ninja lenis@1.3.19)
  let lenisInstance = null;
  if (!prefersReduced && typeof window.Lenis === "function") {
    lenisInstance = new window.Lenis({
      lerp: 0.09,
      smoothWheel: true,
      wheelMultiplier: 1
    });

    const raf = (time) => {
      lenisInstance.raf(time);
      requestAnimationFrame(raf);
    };
    requestAnimationFrame(raf);
  }

  // Smooth anchor scrolling
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (e) => {
      const id = anchor.getAttribute("href");
      if (!id || id === "#") return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      if (lenisInstance) {
        lenisInstance.scrollTo(target, { offset: -72 });
      } else {
        target.scrollIntoView({ behavior: "smooth" });
      }
    });
  });

  // 2. Header Scroll State
  const header = document.querySelector(".site-header");
  if (header && !header.classList.contains("on-light")) {
    const syncHeader = () => {
      header.classList.toggle("scrolled", window.scrollY > 36);
    };
    syncHeader();
    window.addEventListener("scroll", syncHeader, { passive: true });
  }

  // 3. Mobile Drawer Navigation
  const menuBtn = document.querySelector(".menu-toggle");
  const drawer = document.querySelector(".mobile-drawer");
  if (menuBtn && drawer) {
    menuBtn.addEventListener("click", () => {
      const open = drawer.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", String(open));
      document.body.style.overflow = open ? "hidden" : "";
    });

    drawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        drawer.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
        document.body.style.overflow = "";
      });
    });
  }

  // 4. IntersectionObserver for Reveal, Popping Stickers, Chat Bubbles, & Alternating Tilt Cards
  const revealTargets = document.querySelectorAll(".reveal, .who-wrap, .principle-card, .chat-row");
  if ("IntersectionObserver" in window && revealTargets.length) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );
    revealTargets.forEach((el) => io.observe(el));
  } else {
    revealTargets.forEach((el) => el.classList.add("in-view"));
  }

  // 6. Scroll-Linked Framer Physics:
  //    - Hero curtain parallax
  //    - Double-zoom Growth OS showcase (outer 0.78->1, inner 1.22->1)
  //    - Sticky Service Cards 3D tilt & shrink as next card overtakes
  const heroStage = document.querySelector(".hero-stage");
  const zoomOuter = document.querySelector(".zoom-frame-outer");
  const zoomInner = document.querySelector(".zoom-frame-inner");
  const serviceSlots = Array.from(document.querySelectorAll(".service-card-slot"));

  const clamp01 = (v) => Math.max(0, Math.min(1, v));

  let scrollTicking = false;
  const updateScrollFX = () => {
    scrollTicking = false;
    if (prefersReduced) return;

    const vh = window.innerHeight || 800;
    const isDesktop = window.innerWidth > 1024;

    // A) Hero curtain depth parallax
    if (heroStage) {
      const rect = heroStage.getBoundingClientRect();
      const progress = clamp01(-rect.top / Math.max(rect.height, 1));
      heroStage.style.transform = `translate3d(0, ${progress * 36}px, 0) scale(${1 - progress * 0.04})`;
      heroStage.style.opacity = String(1 - progress * 0.35);
    }

    // B) Double-Zoom Showcase (outer 0.80 -> 1, inner 1.18 -> 1)
    if (zoomOuter && zoomInner) {
      const rect = zoomOuter.getBoundingClientRect();
      const progress = clamp01((vh - rect.top) / (vh * 0.78));
      const outerScale = 0.8 + progress * 0.2;
      const innerScale = 1.18 - progress * 0.18;
      zoomOuter.style.transform = `scale(${outerScale.toFixed(4)})`;
      zoomInner.style.transform = `scale(${innerScale.toFixed(4)})`;
    }

    // C) Sticky Service Cards 3D Tilt & Scale-Down (onScrollTarget)
    if (serviceSlots.length > 1) {
      serviceSlots.forEach((slot, idx) => {
        const card = slot.querySelector(".service-card");
        if (!card) return;
        if (!isDesktop || idx === serviceSlots.length - 1) {
          card.style.transform = "none";
          return;
        }
        const nextSlot = serviceSlots[idx + 1];
        const nextTop = nextSlot.getBoundingClientRect().top;
        const startY = vh * 0.92;
        const endY = 140;
        const overlap = clamp01((startY - nextTop) / (startY - endY));
        const scale = 1 - overlap * 0.08;
        const rotate = overlap * (idx % 2 === 0 ? -2.2 : 2.2);
        card.style.transform = `perspective(1200px) scale(${scale.toFixed(4)}) rotate(${rotate.toFixed(2)}deg)`;
      });
    }
  };

  const requestScrollFX = () => {
    if (!scrollTicking) {
      scrollTicking = true;
      requestAnimationFrame(updateScrollFX);
    }
  };

  window.addEventListener("scroll", requestScrollFX, { passive: true });
  window.addEventListener("resize", requestScrollFX);
  requestScrollFX();

  // 7. Portfolio Category Filter & Supersweet Carousel Arrow Navigation
  const filterPills = document.querySelectorAll(".filter-pill");
  const workCards = document.querySelectorAll(".work-card");
  const carousel = document.querySelector(".portfolio-carousel");

  if (filterPills.length && workCards.length) {
    filterPills.forEach((pill) => {
      pill.addEventListener("click", () => {
        const cat = pill.dataset.filter;
        filterPills.forEach((p) => p.classList.remove("active"));
        pill.classList.add("active");

        workCards.forEach((card) => {
          const tags = card.dataset.category || "";
          const show = cat === "all" || tags.includes(cat);
          card.classList.toggle("hidden-item", !show);
        });

        if (carousel) {
          carousel.scrollTo({ left: 0, behavior: "smooth" });
        }
      });
    });
  }

  const prevArrow = document.querySelector("[data-carousel-prev]");
  const nextArrow = document.querySelector("[data-carousel-next]");
  if (carousel && prevArrow && nextArrow) {
    const step = 404;
    prevArrow.addEventListener("click", () => {
      carousel.scrollBy({ left: -step, behavior: "smooth" });
    });
    nextArrow.addEventListener("click", () => {
      carousel.scrollBy({ left: step, behavior: "smooth" });
    });
  }

  // 10. Click-to-Copy Email Pill
  const copyBtn = document.querySelector(".copy-email-btn");
  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const email = copyBtn.dataset.email || "ai.bluepeak@gmail.com";
      const badge = copyBtn.querySelector(".copy-status");
      try {
        await navigator.clipboard.writeText(email);
      } catch {
        // Clipboard permission unavailable
      }
      if (badge) {
        badge.classList.add("visible");
        setTimeout(() => badge.classList.remove("visible"), 2200);
      }
    });
  }

  // 11. WhatsApp Pre-filled Enquiry Form
  const contactForm = document.getElementById("contact-form");
  const formStatus = document.getElementById("form-status");
  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(contactForm);
      const name = String(fd.get("name") || "").trim();
      const email = String(fd.get("email") || "").trim();
      const business = String(fd.get("business") || "").trim();
      const service = String(fd.get("service") || "").trim();
      const budget = String(fd.get("budget") || "").trim();
      const message = String(fd.get("message") || "").trim();

      const lines = [
        "Hi BluePeakAI, I'd like to discuss a project.",
        `Name: ${name}`,
        `Email: ${email}`,
        business ? `Business: ${business}` : null,
        `Service: ${service}`,
        budget ? `Budget: ${budget}` : null,
        `Project details: ${message}`
      ].filter(Boolean);

      const url = `https://wa.me/919510225364?text=${encodeURIComponent(lines.join("\n"))}`;
      if (formStatus) {
        formStatus.textContent = "Opening WhatsApp with your pre-filled project brief...";
      }
      window.open(url, "_blank", "noopener");
    });
  }

  // 11. Performance-Optimized Video Loader & Viewport Pause/Play
  const markVideoReady = (vid) => {
    if (vid.readyState >= 2) {
      vid.classList.add("is-ready");
    } else {
      vid.addEventListener("loadeddata", () => vid.classList.add("is-ready"), { once: true });
    }
  };

  const heroVid = document.querySelector(".hero-bg-video");
  if (heroVid) {
    markVideoReady(heroVid);
  }

  const saveData = Boolean(navigator.connection && navigator.connection.saveData);
  const lazyVideos = document.querySelectorAll("video[data-src]");

  if (lazyVideos.length && !saveData && "IntersectionObserver" in window) {
    const isMobile = window.innerWidth <= 820;
    const videoIO = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const vid = entry.target;
          if (isMobile && vid.dataset.desktopOnly === "true") return;

          if (entry.isIntersecting) {
            if (!vid.src && vid.dataset.src) {
              vid.src = vid.dataset.src;
              markVideoReady(vid);
            }
            vid.play().catch(() => {});
          } else if (vid.src && !vid.paused) {
            vid.pause();
          }
        });
      },
      { rootMargin: "320px 0px", threshold: 0.01 }
    );

    lazyVideos.forEach((vid) => videoIO.observe(vid));
  }

  // 12. Background Video Audio Toggles (Growth OS & Experience Banner)
  const audioToggleBtns = document.querySelectorAll("[data-video-audio]");
  if (audioToggleBtns.length) {
    audioToggleBtns.forEach((btn) => {
      const targetId = btn.dataset.videoAudio;
      const vid = targetId ? document.getElementById(targetId) : null;
      if (!vid) return;

      btn.addEventListener("click", () => {
        const willUnmute = vid.muted;
        // Mute all other stage videos first
        document.querySelectorAll("video").forEach((other) => {
          if (other !== vid) other.muted = true;
        });
        audioToggleBtns.forEach((otherBtn) => {
          if (otherBtn !== btn) {
            otherBtn.classList.remove("is-unmuted");
            otherBtn.textContent = "Sound Off";
          }
        });

        vid.muted = !willUnmute;
        if (vid.paused) vid.play().catch(() => {});
        btn.classList.toggle("is-unmuted", !vid.muted);
        btn.textContent = vid.muted ? "Sound Off" : "Sound On";
      });
    });
  }

  // 13. Back to Top Bento Tile (Lenis smooth scroll)
  const backToTopBtn = document.querySelector("[data-scroll-top]");
  if (backToTopBtn) {
    backToTopBtn.addEventListener("click", () => {
      if (lenisInstance) {
        lenisInstance.scrollTo(0);
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });
  }

  // 14. Mobile Swipeable Card Deck Animations & Pagination Dots
  const initMobileSwipeDeck = (trackSelector, cardSelector, withDots) => {
    const track = document.querySelector(trackSelector);
    if (!track) return;
    const cards = Array.from(track.querySelectorAll(cardSelector));
    if (cards.length < 2) return;

    let dotsWrap = null;
    let dots = [];

    if (withDots) {
      dotsWrap = document.createElement("div");
      dotsWrap.className = "mobile-deck-dots";
      dotsWrap.setAttribute("aria-label", "Service card pagination");
      cards.forEach((card, i) => {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = i === 0 ? "mobile-deck-dot active" : "mobile-deck-dot";
        dot.setAttribute("aria-label", `Go to card ${i + 1}`);
        dot.addEventListener("click", () => {
          card.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
        });
        dotsWrap.appendChild(dot);
        dots.push(dot);
      });
      track.insertAdjacentElement("afterend", dotsWrap);
    }

    const updateActiveCard = () => {
      if (window.innerWidth > 820) {
        cards.forEach((c) => c.classList.remove("is-dimmed"));
        if (dotsWrap) dotsWrap.style.display = "none";
        return;
      }
      if (dotsWrap) dotsWrap.style.display = "flex";

      const trackCenter = track.scrollLeft + track.clientWidth / 2;
      let closestIdx = 0;
      let minDist = Infinity;

      cards.forEach((card, idx) => {
        if (card.classList.contains("hidden-item")) return;
        const cardCenter = card.offsetLeft + card.offsetWidth / 2;
        const dist = Math.abs(trackCenter - cardCenter);
        if (dist < minDist) {
          minDist = dist;
          closestIdx = idx;
        }
      });

      cards.forEach((card, idx) => {
        card.classList.toggle("is-dimmed", idx !== closestIdx);
      });
      dots.forEach((dot, idx) => {
        dot.classList.toggle("active", idx === closestIdx);
      });
    };

    let ticking = false;
    track.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(() => {
            ticking = false;
            updateActiveCard();
          });
        }
      },
      { passive: true }
    );
    window.addEventListener("resize", updateActiveCard);
    updateActiveCard();
  };

  initMobileSwipeDeck(".services-stack", ".service-card-slot", true);
  initMobileSwipeDeck(".portfolio-carousel", ".work-card", false);

  // 15. Dynamic Copyright Year
  const year = new Date().getFullYear();
  document.querySelectorAll("[data-year]").forEach((el) => {
    el.textContent = String(year);
  });
});
