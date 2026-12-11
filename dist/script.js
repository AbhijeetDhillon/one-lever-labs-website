document.querySelectorAll("[data-year]").forEach((year) => {
  year.textContent = new Date().getFullYear();
});

const toolsMenu = document.querySelector(".tools-disclosure");

if (toolsMenu) {
  const summary = toolsMenu.querySelector("summary");

  document.addEventListener("click", (event) => {
    if (!toolsMenu.contains(event.target)) toolsMenu.open = false;
  });

  toolsMenu.addEventListener("focusout", (event) => {
    if (!toolsMenu.contains(event.relatedTarget)) toolsMenu.open = false;
  });

  toolsMenu.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !toolsMenu.open) return;

    event.preventDefault();
    toolsMenu.open = false;
    summary.focus();
  });
}

const spotlight = document.querySelector("[data-spotlight]");

if (spotlight) {
  const picker = spotlight.querySelector("[data-spotlight-picker]");
  const controls = spotlight.querySelector("[data-spotlight-controls]");
  const scene = spotlight.querySelector("[data-spotlight-scene]");
  const visual = scene.querySelector(".spotlight-visual");
  const name = spotlight.querySelector("#spotlight-name");
  const caption = spotlight.querySelector("[data-spotlight-caption]");
  const action = spotlight.querySelector("[data-spotlight-action]");
  const status = spotlight.querySelector("[data-spotlight-status]");

  const products = Array.from(document.querySelectorAll("[data-spotlight-product]"), (card) => ({
    theme: "product-" + card.id,
    label: card.dataset.spotlightProduct,
    name: card.querySelector("[data-product-name]").textContent,
    description: card.querySelector("[data-product-description]").textContent,
    link: card.querySelector("[data-product-action]"),
    art: card.querySelector(".portfolio-art").firstElementChild,
  }));
  let selectedIndex = 0;
  let gesture = null;

  const buttons = products.map((product, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = product.label;
    button.setAttribute("aria-controls", "spotlight-slide");
    button.setAttribute("aria-pressed", String(index === selectedIndex));
    button.addEventListener("click", () => showProduct(index));
    return button;
  });
  picker.replaceChildren(...buttons);

  function showProduct(nextIndex, direction = Math.sign(nextIndex - selectedIndex)) {
    if (nextIndex === selectedIndex) return;

    const product = products[nextIndex];
    const art = product.art.cloneNode(true);
    const image = art.querySelector("img");
    if (image) image.loading = "eager";

    scene.classList.replace(products[selectedIndex].theme, product.theme);
    scene.dataset.direction = direction < 0 ? "previous" : "next";
    visual.replaceChildren(art);
    name.textContent = product.name;
    caption.textContent = product.description;
    action.href = product.link.getAttribute("href");
    action.textContent = product.link.textContent;
    for (const attribute of ["aria-label", "data-event"]) {
      const value = product.link.getAttribute(attribute);
      if (value) action.setAttribute(attribute, value);
      else action.removeAttribute(attribute);
    }

    buttons[selectedIndex].setAttribute("aria-pressed", "false");
    buttons[nextIndex].setAttribute("aria-pressed", "true");
    selectedIndex = nextIndex;
    status.textContent = `${product.name}, product ${selectedIndex + 1} of ${products.length}`;
  }

  function adjacentProduct(index, step) {
    return (index + step + products.length) % products.length;
  }

  controls.querySelectorAll("[data-step]").forEach((button) => {
    const step = Number(button.dataset.step);
    button.addEventListener("click", () => showProduct(adjacentProduct(selectedIndex, step), step));
  });

  picker.addEventListener("keydown", (event) => {
    const index = buttons.indexOf(event.target);
    if (index < 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;

    let nextIndex;
    let step;
    switch (event.key) {
      case "ArrowRight":
        step = 1;
        nextIndex = adjacentProduct(index, step);
        break;
      case "ArrowLeft":
        step = -1;
        nextIndex = adjacentProduct(index, step);
        break;
      case "Home":
        nextIndex = 0;
        break;
      case "End":
        nextIndex = products.length - 1;
        break;
      default:
        return;
    }

    event.preventDefault();
    showProduct(nextIndex, step);
    buttons[nextIndex].focus();
  });

  scene.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary) {
      gesture = null;
      return;
    }
    if (event.button !== 0) return;

    gesture = { id: event.pointerId, x: event.clientX, y: event.clientY };
    scene.setPointerCapture(event.pointerId);
  });

  scene.addEventListener("pointerup", (event) => {
    if (gesture?.id !== event.pointerId) return;

    const horizontal = event.clientX - gesture.x;
    const vertical = event.clientY - gesture.y;
    gesture = null;
    if (Math.abs(horizontal) < 44 || Math.abs(horizontal) < Math.abs(vertical) * 1.3) return;

    const step = horizontal < 0 ? 1 : -1;
    showProduct(adjacentProduct(selectedIndex, step), step);
  });

  function clearGesture(event) {
    if (gesture?.id === event.pointerId) gesture = null;
  }

  scene.addEventListener("pointercancel", clearGesture);
  scene.addEventListener("lostpointercapture", clearGesture);
  controls.hidden = false;
  picker.hidden = false;
}
