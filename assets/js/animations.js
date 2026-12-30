/* Scroll animations. Without GSAP, or with reduced motion on, the page stays still and complete. */
(() => {
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });

  // Wraps each word of a heading so it can slide up from behind an edge.
  const splitWords = (heading) => {
    if (!heading.querySelector(".word")) {
      const words = heading.textContent.trim().split(/\s+/);
      heading.textContent = "";
      words.forEach((text, i) => {
        const outer = document.createElement("span");
        const inner = document.createElement("span");
        outer.className = "word";
        inner.textContent = text;
        outer.append(inner);
        heading.append(i ? " " : "", outer);
      });
    }
    return heading.querySelectorAll(".word > span");
  };

  gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
    // 1. Hero: the picture wall starts large and straight, then shrinks and tilts.
    //    The headline clears so the work is seen in full before the curve rises.
    if (document.querySelector(".hero")) {
      gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: ".hero", start: "top top", end: "+=200%", pin: true, scrub: 0.5 }
      })
        .fromTo(".wall", { scale: 1.3, rotation: 0 }, { scale: 1, rotation: -9, duration: 1 }, 0)
        .fromTo(".wall-col:nth-child(odd)", { yPercent: 7 }, { yPercent: -7, duration: 1 }, 0)
        .fromTo(".wall-col:nth-child(even)", { yPercent: -7 }, { yPercent: 7, duration: 1 }, 0)
        .fromTo(".hero-copy", { opacity: 1 }, { opacity: 0, duration: 0.18 }, 0.42)
        .fromTo(".scrim", { opacity: 1 }, { opacity: 0, duration: 0.25 }, 0.48)
        .fromTo(".hero .curve", { scaleY: 0 }, { scaleY: 1, duration: 0.25 }, 0.75);

      // The curve flattens as the white section moves up.
      gsap.fromTo(".hero .curve-path",
        { attr: { d: "M0 100 Q50 -100 100 100 Z" } },
        { attr: { d: "M0 100 Q50 100 100 100 Z" }, ease: "none", immediateRender: false,
          scrollTrigger: { trigger: "[data-after-hero]", start: "top bottom", end: "top 15%", scrub: true } });
    }

    // 2. Statements fill with colour, line by line.
    gsap.utils.toArray(".fill").forEach((el) => {
      gsap.fromTo(el, { "--p": "0%" }, { "--p": "100%", ease: "none",
        scrollTrigger: { trigger: el, start: "top 75%", end: "bottom 40%", scrub: 0.4 } });
    });

    // 4. The line that joins the four steps draws itself.
    const line = document.querySelector("[data-step-line]");
    if (line) gsap.fromTo(line, { "--draw": 0 }, { "--draw": 1, ease: "none",
      scrollTrigger: { trigger: line.parentElement, start: "top 75%", end: "bottom 60%", scrub: 0.4 } });

    // 5. Section headings: words rise one after another.
    gsap.utils.toArray("main h2:not(.sr-only), .page-title").forEach((heading) => {
      gsap.from(splitWords(heading), { yPercent: 115, duration: 0.8, ease: "power3.out", stagger: 0.06,
        scrollTrigger: { trigger: heading, start: "top 85%" } });
    });

    // 6. Examples: each photo uncovers from the bottom, then its message arrives.
    gsap.utils.toArray(".shot").forEach((shot) => {
      gsap.timeline({ scrollTrigger: { trigger: shot, start: "top 80%" } })
        .fromTo(shot, { clipPath: "inset(100% 0% 0% 0% round 8px)" }, { clipPath: "inset(0% 0% 0% 0% round 8px)", duration: 1, ease: "power3.inOut" })
        .from(shot.querySelector("img"), { scale: 1.25, duration: 1.3, ease: "power2.out" }, 0.1)
        .from(shot.querySelector(".note"), { y: 40, opacity: 0, duration: 0.6, ease: "back.out(1.6)" }, 0.8)
        .from(shot.nextElementSibling.children, { y: 24, opacity: 0, duration: 0.6, ease: "power2.out", stagger: 0.08 }, 0.4);
    });

    // 7. Services: name comes in from the left, details from the right.
    gsap.utils.toArray("[data-services] > li").forEach((row) => {
      const [name, ...details] = row.firstElementChild.children;
      gsap.timeline({ scrollTrigger: { trigger: row, start: "top 85%" }, defaults: { duration: 0.8, ease: "power3.out" } })
        .from(name, { x: -60, opacity: 0 })
        .from(details, { x: 40, opacity: 0, stagger: 0.1 }, 0.15);
    });

    // 8. Steps: appear in order, and each number pops as it lands.
    const steps = gsap.utils.toArray(".step");
    if (steps.length) {
      gsap.set(steps, { opacity: 0, y: 40 });
      gsap.set(".step-dot", { scale: 0 });
      ScrollTrigger.batch(steps, { start: "top 85%", once: true, onEnter: (batch) => {
        gsap.to(batch, { opacity: 1, y: 0, duration: 0.7, ease: "power3.out", stagger: 0.18 });
        gsap.to(batch.map((step) => step.querySelector(".step-dot")), { scale: 1, duration: 0.6, ease: "back.out(2.2)", stagger: 0.18, delay: 0.15 });
      } });
    }

    // 9. Packages: rows rise and prices count up.
    gsap.utils.toArray("[data-packages] > li, [data-package-columns] > li").forEach((row) => {
      const price = row.querySelector("strong");
      const amount = Number(price.textContent.replace(/[^\d.]/g, ""));
      const count = { value: 0 };
      gsap.timeline({ scrollTrigger: { trigger: row, start: "top 88%" } })
        .from(row.children, { y: 40, opacity: 0, duration: 0.7, ease: "power3.out", stagger: 0.1 })
        .to(count, { value: amount, duration: 1, ease: "power2.out",
          onUpdate: () => { price.textContent = "£" + Math.round(count.value); } }, 0.1);
    });

    // Inner pages: opening text and picture arrive, and the curve flattens on scroll.
    const pageHero = document.querySelector(".page-hero");
    if (pageHero) {
      gsap.from(pageHero.querySelectorAll("[data-intro]"), { y: 30, opacity: 0, duration: 0.8, ease: "power3.out", stagger: 0.12, delay: 0.25 });
      gsap.from(pageHero.querySelectorAll("[data-rise]"), { y: 60, duration: 0.8, ease: "power3.out" });
      gsap.fromTo(pageHero.querySelectorAll(".curve"), { scaleY: 1 }, { scaleY: 0, ease: "none",
        scrollTrigger: { trigger: pageHero, start: "top top", end: "bottom 20%", scrub: true } });
      pageHero.querySelectorAll("[data-visual]").forEach((visual, i) => {
        gsap.from(visual, { y: 140, rotation: 0, opacity: 0, duration: 1.1, ease: "power3.out", delay: 0.2 + i * 0.12 });
        gsap.to(visual.parentElement, { y: -50 - i * 30, ease: "none",
          scrollTrigger: { trigger: pageHero, start: "top top", end: "bottom top", scrub: true } });
      });
    }

    // Lists of points: each row slides in.
    gsap.utils.toArray("[data-rows] > li").forEach((row) => {
      gsap.from(row.children, { y: 36, opacity: 0, duration: 0.7, ease: "power3.out", stagger: 0.1,
        scrollTrigger: { trigger: row, start: "top 88%" } });
    });

    // 10. Closing: the hero curve returns and flattens, then the text lifts in.
    const closing = document.querySelector("[data-closing]");
    if (closing) {
      gsap.fromTo(".curve-top", { scaleY: 1 }, { scaleY: 0, ease: "none",
        scrollTrigger: { trigger: closing, start: "top bottom", end: "top 25%", scrub: true } });
      gsap.from(closing.querySelectorAll("p, .btn"), { y: 30, opacity: 0, duration: 0.7, ease: "power3.out", stagger: 0.12, delay: 0.3,
        scrollTrigger: { trigger: closing.querySelector("h2"), start: "top 85%" } });
    }
  });

  // 11. Services: an image follows the cursor. Mouse only, so touch screens are left alone.
  gsap.matchMedia().add("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
    const list = document.querySelector("[data-services]");
    const preview = document.querySelector("[data-service-preview]");
    if (!list || !preview) return;

    const rows = [...list.children];
    const images = [...preview.children];
    const moveX = gsap.quickTo(preview, "x", { duration: 0.5, ease: "power3.out" });
    const moveY = gsap.quickTo(preview, "y", { duration: 0.5, ease: "power3.out" });
    let current = -1;
    let layer = 1;

    // Sits beside the cursor, on whichever side has more room, and stays on screen.
    const position = (e) => {
      const size = preview.offsetWidth;
      const x = e.clientX < innerWidth * 0.55 ? e.clientX + 28 : e.clientX - size - 28;
      const y = gsap.utils.clamp(84, Math.max(84, innerHeight - size - 12), e.clientY - size / 2);
      return [x, y];
    };

    const move = (e) => {
      const [x, y] = position(e);
      const index = rows.findIndex((row) => row.contains(e.target));
      if (index < 0 || !images[index]) return;
      if (current < 0) {
        moveX(x, x);
        moveY(y, y);
        gsap.to(preview, { autoAlpha: 1, scale: 1, duration: 0.4, ease: "power3.out", overwrite: "auto" });
      } else {
        moveX(x);
        moveY(y);
      }
      if (index !== current) {
        gsap.set(images[index], { zIndex: ++layer });
        if (current >= 0) {
          const from = index > current ? "inset(100% 0% 0% 0%)" : "inset(0% 0% 100% 0%)";
          gsap.fromTo(images[index], { clipPath: from }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.5, ease: "power3.out", overwrite: true });
        } else {
          gsap.set(images[index], { clipPath: "inset(0% 0% 0% 0%)", overwrite: true });
        }
        current = index;
      }
    };
    const hide = () => {
      current = -1;
      gsap.to(preview, { autoAlpha: 0, scale: 0.8, duration: 0.3, ease: "power2.out", overwrite: "auto" });
    };

    gsap.set(preview, { scale: 0.8 });
    list.addEventListener("mousemove", move);
    list.addEventListener("mouseleave", hide);
    return () => {
      list.removeEventListener("mousemove", move);
      list.removeEventListener("mouseleave", hide);
    };
  });

  // Sample phone and listing follow the text beside them.
  gsap.matchMedia().add("(min-width: 768px)", () => {
    gsap.utils.toArray("[data-features]").forEach((block) => {
      const visual = block.querySelector("[data-state]");
      const items = [...block.querySelectorAll(".feature")];
      const show = (active) => {
        visual.dataset.state = active;
        items.forEach((item, i) => { item.dataset.on = String(i === active); });
      };
      show(0);
      items.forEach((item, i) => ScrollTrigger.create({ trigger: item, start: "top 55%", end: "bottom 55%",
        onEnter: () => show(i), onEnterBack: () => show(i) }));
      return () => items.forEach((item) => delete item.dataset.on);
    });
  });

  // Social posts: the row moves sideways while the section is held in place.
  gsap.matchMedia().add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
    const gallery = document.querySelector(".gallery");
    if (!gallery) return;
    gallery.classList.add("is-pinned");
    const distance = () => gallery.scrollWidth - document.documentElement.clientWidth;
    gsap.to(gallery, { x: () => -distance(), ease: "none",
      scrollTrigger: { trigger: gallery.closest("section"), start: "top top", end: () => "+=" + distance(), pin: true, scrub: 0.5, invalidateOnRefresh: true, refreshPriority: 1 } });
    return () => gallery.classList.remove("is-pinned");
  });

  // Examples: a lens follows the cursor over each photo. Mouse only.
  gsap.matchMedia().add("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
    const cleanups = gsap.utils.toArray(".shot").map((shot) => {
      const lens = document.createElement("div");
      const ring = document.createElement("div");
      const photo = shot.querySelector("img").cloneNode();
      lens.className = "lens";
      ring.className = "lens-ring";
      photo.alt = "";
      photo.loading = "lazy";
      lens.append(photo);
      shot.querySelector("img").after(lens, ring);

      const at = { x: 0, y: 0, r: 0 };
      const draw = () => {
        lens.style.clipPath = `circle(${at.r}px at ${at.x}px ${at.y}px)`;
        photo.style.transformOrigin = `${at.x}px ${at.y}px`;
        ring.style.width = ring.style.height = at.r * 2 + "px";
        ring.style.transform = `translate(${at.x - at.r}px, ${at.y - at.r}px)`;
        ring.style.opacity = at.r > 2 ? 1 : 0;
      };
      gsap.set(photo, { scale: 1.35 });
      draw();

      const point = (e) => {
        const box = shot.getBoundingClientRect();
        return { x: e.clientX - box.left, y: e.clientY - box.top };
      };
      const enter = (e) => {
        if (at.r < 2) Object.assign(at, point(e));
        shot.classList.add("is-over");
        gsap.to(at, { r: 78, duration: 0.5, ease: "back.out(1.7)", overwrite: "auto", onUpdate: draw });
      };
      const move = (e) => gsap.to(at, { ...point(e), duration: 0.35, ease: "power3.out", overwrite: "auto", onUpdate: draw });
      const leave = () => {
        shot.classList.remove("is-over");
        gsap.to(at, { r: 0, duration: 0.3, ease: "power2.in", overwrite: "auto", onUpdate: draw });
      };
      shot.addEventListener("mouseenter", enter);
      shot.addEventListener("mousemove", move);
      shot.addEventListener("mouseleave", leave);
      return () => {
        shot.removeEventListener("mouseenter", enter);
        shot.removeEventListener("mousemove", move);
        shot.removeEventListener("mouseleave", leave);
        shot.classList.remove("is-over");
        lens.remove();
        ring.remove();
      };
    });
    return () => cleanups.forEach((cleanup) => cleanup());
  });

  // Fonts and images can change the page height.
  addEventListener("load", () => ScrollTrigger.refresh());
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
})();
