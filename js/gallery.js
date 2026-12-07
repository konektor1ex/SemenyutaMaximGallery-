/* Gallery: equal-width masonry + fullscreen viewer.
   The grid is positioned in JS so every painting keeps its exact aspect ratio
   (no cropping, no fixed-size cells). Columns are filled shortest-first, so any
   number of new works tiles without gaps or artefacts. */

(() => {
  const grid = document.querySelector("[data-gallery]");
  if (!grid) return;

  const items = Array.from(grid.querySelectorAll(".work"));
  const ratios = items.map((item) => {
    const img = item.querySelector("img");
    const w = Number(img.getAttribute("width"));
    const h = Number(img.getAttribute("height"));
    return w > 0 && h > 0 ? w / h : 1;
  });

  let lastWidth = -1;

  const layout = () => {
    const width = grid.clientWidth;
    if (!width || Math.abs(width - lastWidth) < 0.5) return;
    lastWidth = width;

    const gap = parseFloat(getComputedStyle(grid).columnGap) || width / 149.5;
    const cols =
      width >= 1100 ? 5 : width >= 860 ? 4 : width >= 620 ? 3 : width >= 420 ? 2 : 1;
    const colWidth = (width - gap * (cols - 1)) / cols;
    const heights = new Array(cols).fill(0);

    items.forEach((item, i) => {
      let col = 0;
      for (let j = 1; j < cols; j += 1) {
        if (heights[j] < heights[col]) col = j;
      }
      const height = colWidth / ratios[i];
      item.style.width = `${colWidth}px`;
      item.style.height = `${height}px`;
      item.style.transform = `translate(${col * (colWidth + gap)}px, ${heights[col]}px)`;
      heights[col] += height + gap;
    });

    grid.style.height = `${Math.max(0, Math.max(...heights) - gap)}px`;
  };

  let frame = 0;
  const schedule = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(layout);
  };

  new ResizeObserver(schedule).observe(grid);
  window.addEventListener("resize", schedule, { passive: true });
  grid.classList.add("is-masonry");
  layout();

  /* ---------- fullscreen viewer ---------- */

  const box = document.getElementById("lightbox");
  if (!box) return;

  const img = document.getElementById("lightbox-img");
  const title = document.getElementById("lightbox-title");
  const desc = document.getElementById("lightbox-desc");
  const count = document.getElementById("lightbox-count");
  const closeBtn = box.querySelector(".lightbox__close");
  const prevBtn = box.querySelector(".lightbox__nav--prev");
  const nextBtn = box.querySelector(".lightbox__nav--next");
  const page = document.querySelector("main");

  const works = items.map((item) => {
    const link = item.querySelector(".work__link");
    const thumb = item.querySelector("img");
    return {
      src: link.getAttribute("href"),
      title: link.dataset.title,
      description: link.dataset.description || "",
      width: Number(link.dataset.fullWidth) || 0,
      height: Number(link.dataset.fullHeight) || 0,
      alt: thumb.alt,
    };
  });

  let index = 0;
  let lastFocus = null;
  let hideTimer = 0;

  const preload = (i) => {
    const work = works[(i + works.length) % works.length];
    if (work) new Image().src = work.src;
  };

  const show = (i) => {
    index = (i + works.length) % works.length;
    const work = works[index];

    img.src = work.src;
    img.alt = work.alt;
    img.width = work.width;
    img.height = work.height;
    title.textContent = work.title;
    desc.textContent = work.description;
    count.textContent = `${index + 1} / ${works.length}`;

    preload(index + 1);
    preload(index - 1);
  };

  const onKey = (event) => {
    if (event.key === "Escape") {
      close();
      return;
    }
    if (event.key === "ArrowLeft") {
      show(index - 1);
      return;
    }
    if (event.key === "ArrowRight") {
      show(index + 1);
      return;
    }
    if (event.key === "Tab") {
      const focusables = [closeBtn, prevBtn, nextBtn];
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  };

  function open(i) {
    lastFocus = document.activeElement;
    show(i);
    window.clearTimeout(hideTimer);
    box.hidden = false;
    requestAnimationFrame(() => box.classList.add("is-open"));
    document.documentElement.classList.add("is-locked");
    if (page) page.inert = true;
    closeBtn.focus();
    document.addEventListener("keydown", onKey);
  }

  function close() {
    box.classList.remove("is-open");
    document.documentElement.classList.remove("is-locked");
    if (page) page.inert = false;
    document.removeEventListener("keydown", onKey);
    hideTimer = window.setTimeout(() => {
      box.hidden = true;
      img.removeAttribute("src");
    }, 200);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  items.forEach((item, i) => {
    item.querySelector(".work__link").addEventListener("click", (event) => {
      event.preventDefault();
      open(i);
    });
  });

  closeBtn.addEventListener("click", close);
  prevBtn.addEventListener("click", () => show(index - 1));
  nextBtn.addEventListener("click", () => show(index + 1));

  box.addEventListener("click", (event) => {
    if (event.target === box) close();
  });

  let touchX = 0;
  let touchY = 0;
  box.addEventListener("touchstart", (event) => {
    const t = event.changedTouches[0];
    touchX = t.clientX;
    touchY = t.clientY;
  }, { passive: true });
  box.addEventListener("touchend", (event) => {
    const t = event.changedTouches[0];
    const dx = t.clientX - touchX;
    const dy = t.clientY - touchY;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) {
      show(index + (dx < 0 ? 1 : -1));
    }
  }, { passive: true });
})();
