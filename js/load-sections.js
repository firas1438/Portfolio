const sectionNames = [
  "navbar",
  "hero",
  "about",
  "education",
  "experience",
  "achievements",
  "projects",
  "github-contributions",
  "skills",
  "certifications",
  "contact",
  "footer",
];

async function loadSection(name) {
  const placeholder = document.querySelector(`[data-section="${name}"]`);
  if (!placeholder) {
    throw new Error(`Missing placeholder for the ${name} section.`);
  }

  const response = await fetch(`./sections/${name}.html`, {
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error(`Could not load ${name}.html (${response.status}).`);
  }

  placeholder.outerHTML = await response.text();
}

function setupNavbar() {
  const toggle = document.getElementById("mobile-nav-toggle");
  const navigation = document.getElementById("primary-navigation");
  if (!toggle || !navigation) {
    throw new Error("Could not initialize the mobile navigation menu.");
  }

  function closeMenu() {
    toggle.setAttribute("aria-expanded", "false");
    navigation.classList.remove("is-open");
  }

  toggle.addEventListener("click", () => {
    const isExpanded = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!isExpanded));
    navigation.classList.toggle("is-open", !isExpanded);
  });

  navigation.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (
      event.key === "Escape" &&
      toggle.getAttribute("aria-expanded") === "true"
    ) {
      closeMenu();
      toggle.focus();
    }
  });

  window
    .matchMedia("(min-width: 871px)")
    .addEventListener("change", (event) => {
      if (event.matches) {
        closeMenu();
      }
    });
}

function setupProjectPagination() {
  const section = document.getElementById("projects");
  const cards = Array.from(section.querySelectorAll("[data-project-card]"));
  const pagination = section.querySelector('[aria-label="Project pagination"]');
  const previousButton = section.querySelector("[data-project-previous]");
  const nextButton = section.querySelector("[data-project-next]");
  const pageLabel = section.querySelector("[data-project-page]");
  const pageSize = 6;
  const pageCount = Math.ceil(cards.length / pageSize);
  let currentPage = 0;

  function showPage() {
    cards.forEach((card, index) => {
      card.hidden = Math.floor(index / pageSize) !== currentPage;
    });
    previousButton.disabled = currentPage === 0;
    nextButton.disabled = currentPage === pageCount - 1;
    pageLabel.textContent = `Page ${currentPage + 1} of ${pageCount}`;
    pagination.hidden = pageCount <= 1;
  }

  previousButton.addEventListener("click", () => {
    currentPage -= 1;
    showPage();
  });

  nextButton.addEventListener("click", () => {
    currentPage += 1;
    showPage();
  });

  showPage();
}

Promise.all(sectionNames.map(loadSection))
  .then(() => {
    setupNavbar();
    setupProjectPagination();
  })
  .catch((error) => {
    console.error("Could not load portfolio sections.", error);
    const message = document.getElementById("section-load-error");
    message.textContent =
      "Some page sections could not be loaded. Open the site through a local web server and check that the sections folder is present.";
    message.classList.remove("hidden");
  });
