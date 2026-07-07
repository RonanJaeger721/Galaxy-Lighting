const root = document.documentElement;
const productGrid = document.querySelector("[data-product-grid]");
const tempSlider = document.querySelector("[data-temp-slider]");
const tempLabel = document.querySelector("[data-temp-label]");
const fixturePreview = document.querySelector("[data-fixture-preview]");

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
  document.querySelectorAll(".tilt-card").forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(900px) rotateX(${y * -6}deg) rotateY(${x * 7}deg) translateY(-2px)`;
    });

    card.addEventListener("pointerleave", () => {
      card.style.transform = "";
    });
  });
}

document.addEventListener("pointermove", (event) => {
  root.style.setProperty("--mx", `${event.clientX}px`);
  root.style.setProperty("--my", `${event.clientY}px`);
});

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

async function createHeroScene() {
  const THREE = await import("https://unpkg.com/three@0.165.0/build/three.module.js");
  const canvas = document.querySelector("#galaxy-scene");
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  const group = new THREE.Group();
  const pointer = new THREE.Vector2(0, 0);

  camera.position.set(0, 0, 9);
  scene.add(group);

  const ringMaterial = new THREE.MeshStandardMaterial({
    color: 0xf7c56b,
    metalness: 0.72,
    roughness: 0.24,
    emissive: 0x4a2f08,
    emissiveIntensity: 0.35,
  });

  const glassMaterial = new THREE.MeshPhysicalMaterial({
    color: 0x8edcff,
    metalness: 0.05,
    roughness: 0.05,
    transmission: 0.42,
    transparent: true,
    opacity: 0.58,
    emissive: 0x124052,
    emissiveIntensity: 0.4,
  });

  const glowMaterial = new THREE.MeshBasicMaterial({
    color: 0xffd28a,
    transparent: true,
    opacity: 0.7,
  });

  const ringGeo = new THREE.TorusGeometry(1.35, 0.045, 18, 128);
  const sphereGeo = new THREE.SphereGeometry(0.22, 32, 32);
  const crystalGeo = new THREE.OctahedronGeometry(0.52, 0);

  for (let i = 0; i < 5; i += 1) {
    const ring = new THREE.Mesh(ringGeo, ringMaterial);
    ring.position.set(Math.cos(i * 1.24) * 2.2, Math.sin(i * 1.12) * 1.15, -i * 0.28);
    ring.rotation.set(i * 0.45, i * 0.62, i * 0.2);
    ring.scale.setScalar(0.72 + i * 0.1);
    group.add(ring);

    const crystal = new THREE.Mesh(crystalGeo, glassMaterial);
    crystal.position.copy(ring.position);
    crystal.position.z += 0.35;
    crystal.rotation.set(i, i * 0.5, i * 0.3);
    group.add(crystal);
  }

  for (let i = 0; i < 24; i += 1) {
    const glow = new THREE.Mesh(sphereGeo, glowMaterial);
    glow.position.set(
      (Math.random() - 0.5) * 9,
      (Math.random() - 0.5) * 5,
      (Math.random() - 0.5) * 4
    );
    glow.scale.setScalar(0.45 + Math.random() * 0.9);
    group.add(glow);
  }

  scene.add(new THREE.AmbientLight(0xffffff, 0.62));

  const warmLight = new THREE.PointLight(0xffc56b, 48, 18);
  warmLight.position.set(-3, 2, 4);
  scene.add(warmLight);

  const coolLight = new THREE.PointLight(0x8edcff, 28, 15);
  coolLight.position.set(4, -1, 5);
  scene.add(coolLight);

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const width = Math.max(1, rect.width);
    const height = Math.max(1, rect.height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  window.addEventListener("resize", resize);
  window.addEventListener("pointermove", (event) => {
    pointer.x = event.clientX / window.innerWidth - 0.5;
    pointer.y = event.clientY / window.innerHeight - 0.5;
  });

  function animate(time) {
    group.rotation.y = time * 0.00013 + pointer.x * 0.28;
    group.rotation.x = Math.sin(time * 0.00045) * 0.08 + pointer.y * -0.16;
    group.children.forEach((child, index) => {
      child.rotation.z += 0.002 + index * 0.00006;
    });
    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }

  resize();
  animate(0);
}

renderProducts();
bindTiltCards();
setTemperature(tempSlider.value);

createHeroScene().catch(() => {
  document.body.classList.add("scene-fallback");
});
