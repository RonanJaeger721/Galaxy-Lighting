const root = document.documentElement;
const productGrid = document.querySelector("[data-product-grid]");
const tempSlider = document.querySelector("[data-temp-slider]");
const tempLabel = document.querySelector("[data-temp-label]");
const fixturePreview = document.querySelector("[data-fixture-preview]");
const canUseHoverEffects = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const products = [
  {
    title: "Modern Wall Light Display",
    category: "wall",
    categoryLabel: "Wall lights",
    price: "from $6.50",
    image: "assets/shot-07.jpeg",
    description: "Backlit shapes, warm halos and modern statement pieces.",
  },
  {
    title: "Outdoor Lantern Wall Piece",
    category: "outdoor",
    categoryLabel: "Outdoor",
    price: "$17",
    image: "assets/shot-15.jpeg",
    description: "Vintage bronze finish with frosted glass for entrances.",
  },
  {
    title: "Solar & Flood Light Wall",
    category: "solar",
    categoryLabel: "Solar",
    price: "ask in store",
    image: "assets/shot-04.jpeg",
    description: "Floodlights, solar panels and practical security lighting.",
  },
  {
    title: "Crystal Chandelier Room",
    category: "chandelier",
    categoryLabel: "Chandeliers",
    price: "premium",
    image: "assets/shot-02.jpeg",
    description: "Gold, crystal and ring chandeliers for dramatic rooms.",
  },
  {
    title: "Black Pattern Wall Shade",
    category: "wall",
    categoryLabel: "Wall lights",
    price: "$6.50",
    image: "assets/shot-10.jpeg",
    description: "Matte black cutout shade with warm wall texture.",
  },
  {
    title: "White Garden Bollard",
    category: "outdoor",
    categoryLabel: "Outdoor",
    price: "$3",
    image: "assets/shot-09.jpeg",
    description: "Compact outdoor pillar light for pathways and patios.",
  },
  {
    title: "Lantern Feature Light",
    category: "outdoor",
    categoryLabel: "Outdoor",
    price: "$18",
    image: "assets/shot-11.jpeg",
    description: "Tall lantern body with a clean classic profile.",
  },
  {
    title: "Ceiling Crystal Glow",
    category: "chandelier",
    categoryLabel: "Chandeliers",
    price: "feature",
    image: "assets/shot-12.jpeg",
    description: "Warm ceiling piece with metallic shine and crystal sparkle.",
  },
];

function renderProducts(filter = "all") {
  productGrid.innerHTML = products
    .map(
      (product) => `
        <article class="product-card tilt-card" data-category="${product.category}" ${filter !== "all" && product.category !== filter ? "hidden" : ""}>
          <div class="product-media">
            <img src="${product.image}" alt="${product.title}" loading="lazy" />
            <span class="category-pill">${product.categoryLabel}</span>
            <span class="price-pill">${product.price}</span>
          </div>
          <div class="product-body">
            <h3>${product.title}</h3>
            <p>${product.description}</p>
          </div>
        </article>
      `
    )
    .join("");
  bindTiltCards();
}

function setTemperature(value) {
  const warm = [255, 206, 132];
  const cool = [142, 220, 255];
  const amount = Number(value) / 100;
  const blended = warm.map((channel, index) =>
    Math.round(channel + (cool[index] - channel) * amount)
  );
  root.style.setProperty("--lamp", blended.join(", "));

  if (amount < 0.38) {
    tempLabel.textContent = "Warm glow";
  } else if (amount < 0.68) {
    tempLabel.textContent = "Soft neutral";
  } else {
    tempLabel.textContent = "Cool white";
  }
}

function bindTiltCards() {
  if (!canUseHoverEffects || prefersReducedMotion) return;

  document.querySelectorAll(".tilt-card").forEach((card) => {
    if (card.dataset.tiltBound === "true") return;
    card.dataset.tiltBound = "true";
    let frame = 0;

    card.addEventListener("pointermove", (event) => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        card.classList.add("is-tilting");
        card.style.transform = `perspective(900px) rotateX(${y * -4}deg) rotateY(${x * 5}deg) translateY(-2px)`;
        frame = 0;
      });
    });

    card.addEventListener("pointerleave", () => {
      if (frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
      card.classList.remove("is-tilting");
      card.style.transform = "";
    });
  });
}

if (canUseHoverEffects && !prefersReducedMotion) {
  let glowFrame = 0;
  document.addEventListener(
    "pointermove",
    (event) => {
      if (glowFrame) return;
      glowFrame = requestAnimationFrame(() => {
        root.style.setProperty("--mx", `${event.clientX}px`);
        root.style.setProperty("--my", `${event.clientY}px`);
        glowFrame = 0;
      });
    },
    { passive: true }
  );
}

document.querySelectorAll("[data-filter]").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll("[data-filter]").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    renderProducts(button.dataset.filter);
  });
});

document.querySelectorAll("[data-style]").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll("[data-style]").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    fixturePreview.className = `fixture-preview ${button.dataset.style}`;
  });
});

document.querySelectorAll("[data-accent]").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll("[data-accent]").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    root.style.setProperty("--accent", button.dataset.accent);
  });
});

tempSlider.addEventListener("input", (event) => setTemperature(event.target.value));

function createHeroScene() {
  if (prefersReducedMotion || window.innerWidth < 760) {
    document.body.classList.add("scene-fallback");
    return;
  }

  const canvas = document.querySelector("#galaxy-scene");
  const context = canvas.getContext("2d", { alpha: true });
  const pointer = { x: 0, y: 0 };
  let active = true;
  let animationFrame = 0;
  let lastDraw = 0;
  const sparks = Array.from({ length: 18 }, (_, index) => ({
    angle: index * 0.95,
    distance: 0.12 + (index % 6) * 0.07,
    size: 3 + (index % 4) * 2,
    speed: 0.00012 + (index % 5) * 0.00004,
  }));

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const width = Math.max(1, rect.width);
    const height = Math.max(1, rect.height);
    const ratio = Math.min(window.devicePixelRatio || 1, 1.1);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  window.addEventListener("resize", resize, { passive: true });
  if (canUseHoverEffects) {
    window.addEventListener(
      "pointermove",
      (event) => {
        pointer.x = event.clientX / window.innerWidth - 0.5;
        pointer.y = event.clientY / window.innerHeight - 0.5;
      },
      { passive: true }
    );
  }

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(([entry]) => {
      active = entry.isIntersecting;
      if (active && !animationFrame) animate(performance.now());
    });
    observer.observe(canvas);
  }

  document.addEventListener("visibilitychange", () => {
    active = document.visibilityState === "visible";
    if (active && !animationFrame) animate(performance.now());
  });

  function animate(time) {
    if (!active) {
      animationFrame = 0;
      return;
    }

    if (time - lastDraw > 32) {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      const centerX = width * (0.45 + pointer.x * 0.05);
      const centerY = height * (0.42 + pointer.y * 0.04);
      const base = Math.min(width, height);

      context.clearRect(0, 0, width, height);
      context.globalCompositeOperation = "lighter";

      const glow = context.createRadialGradient(centerX, centerY, 0, centerX, centerY, base * 0.48);
      glow.addColorStop(0, "rgba(247, 197, 107, 0.16)");
      glow.addColorStop(0.45, "rgba(142, 220, 255, 0.08)");
      glow.addColorStop(1, "rgba(7, 8, 10, 0)");
      context.fillStyle = glow;
      context.fillRect(0, 0, width, height);

      [
        ["rgba(247, 197, 107, 0.66)", 0.58, 0.28, 0.00018],
        ["rgba(142, 220, 255, 0.44)", 0.46, 0.18, -0.00022],
        ["rgba(255, 255, 255, 0.38)", 0.34, 0.12, 0.00028],
      ].forEach(([color, radiusX, radiusY, speed], index) => {
        context.save();
        context.translate(centerX, centerY);
        context.rotate(time * speed + index * 0.75);
        context.lineWidth = 2;
        context.strokeStyle = color;
        context.shadowColor = color;
        context.shadowBlur = 18;
        context.beginPath();
        context.ellipse(0, 0, base * radiusX, base * radiusY, 0, 0, Math.PI * 2);
        context.stroke();
        context.restore();
      });

      sparks.forEach((spark) => {
        const angle = spark.angle + time * spark.speed;
        const x = centerX + Math.cos(angle) * base * spark.distance;
        const y = centerY + Math.sin(angle * 1.35) * base * spark.distance * 0.7;
        context.fillStyle = "rgba(255, 219, 150, 0.62)";
        context.beginPath();
        context.arc(x, y, spark.size, 0, Math.PI * 2);
        context.fill();
      });

      context.globalCompositeOperation = "source-over";
      lastDraw = time;
    }

    animationFrame = requestAnimationFrame(animate);
  }

  resize();
  animate(0);
}

renderProducts();
setTemperature(tempSlider.value);

createHeroScene();
