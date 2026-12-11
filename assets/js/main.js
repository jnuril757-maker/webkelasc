(() => {
  const data = window.CLASS_DATA || { members: [] };
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

  // Mobile navigation
  const menuToggle = $("#menuToggle");
  const mainNav = $("#mainNav");
  if (menuToggle && mainNav) {
    menuToggle.addEventListener("click", () => {
      const open = menuToggle.getAttribute("aria-expanded") !== "true";
      menuToggle.setAttribute("aria-expanded", String(open));
      mainNav.classList.toggle("open", open);
    });
    $$(".nav-link, .nav-cta", mainNav).forEach(link => {
      link.addEventListener("click", () => {
        mainNav.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Member directory
  const membersGrid = $("#membersGrid");
  const search = $("#memberSearch");
  const count = $("#memberCount");
  const empty = $("#emptyState");
  const tones = [
    "linear-gradient(135deg,#3268e9,#8daeff)",
    "linear-gradient(135deg,#173b70,#6593d8)",
    "linear-gradient(135deg,#6b7fa5,#a9b9d5)",
    "linear-gradient(135deg,#475569,#91a4c0)",
    "linear-gradient(135deg,#284b83,#77a0df)"
  ];

  const initials = name => name.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join("").toUpperCase();

  function renderMembers(query = "") {
    if (!membersGrid) return;
    const filtered = data.members.filter(member => member.name.toLocaleLowerCase("id").includes(query.toLocaleLowerCase("id")));
    membersGrid.replaceChildren();

    filtered.forEach((member, index) => {
      const card = document.createElement(member.website ? "a" : "article");
      card.className = "member-card";
      if (member.website) {
        card.href = member.website;
        card.target = "_blank";
        card.rel = "noopener noreferrer";
        card.setAttribute("aria-label", `Buka website ${member.name}`);
      }

      const avatar = document.createElement("span");
      avatar.className = "member-avatar";
      avatar.style.setProperty("--avatar-bg", tones[index % tones.length]);
      avatar.textContent = initials(member.name);

      const info = document.createElement("span");
      info.className = "member-info";
      const name = document.createElement("strong");
      name.textContent = member.name;
      const status = document.createElement("span");
      status.textContent = member.website ? "Kunjungi website ↗" : "Website segera hadir";
      info.append(name, status);

      const arrow = document.createElement("span");
      arrow.className = "member-arrow";
      arrow.textContent = member.website ? "↗" : "·";

      card.append(avatar, info, arrow);
      membersGrid.append(card);
    });

    if (count) count.textContent = `${filtered.length} / ${data.members.length} ANGGOTA`;
    if (empty) empty.hidden = filtered.length !== 0;
  }

  renderMembers();
  if (search) search.addEventListener("input", event => renderMembers(event.target.value.trim()));

  // Current year
  const year = $("#currentYear");
  if (year) year.textContent = new Date().getFullYear();

  // Reading progress
  const progress = $("#scrollProgress");
  const updateProgress = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const percent = max > 0 ? (window.scrollY / max) * 100 : 0;
    if (progress) progress.style.width = `${percent}%`;
  };
  window.addEventListener("scroll", updateProgress, { passive: true });
  updateProgress();

  // Reveal-on-scroll animation
  const revealTargets = $$(".section-heading, .stats-row, .value-card, .member-card, .gallery-card, .projects-copy, .project-art");
  revealTargets.forEach(el => el.classList.add("reveal"));
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    revealTargets.forEach(el => observer.observe(el));
  } else {
    revealTargets.forEach(el => el.classList.add("is-visible"));
  }

  // Gallery lightbox
  const galleryCards = $$(".gallery-card");
  const lightbox = $("#lightbox");
  const lightboxImage = $("#lightboxImage");
  const lightboxCaption = $("#lightboxCaption");
  const closeButton = $("#lightboxClose");
  const prevButton = $("#lightboxPrev");
  const nextButton = $("#lightboxNext");
  let activeImage = 0;

  function showImage(index) {
    if (!galleryCards.length) return;
    activeImage = (index + galleryCards.length) % galleryCards.length;
    const card = galleryCards[activeImage];
    const image = $("img", card);
    lightboxImage.src = card.dataset.full;
    lightboxImage.alt = image ? image.alt : "";
    lightboxCaption.textContent = card.dataset.caption || "";
  }
  function openLightbox(index) {
    showImage(index);
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");
    closeButton.focus();
  }
  function closeLightbox() {
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.classList.remove("no-scroll");
  }
  galleryCards.forEach((card, index) => card.addEventListener("click", () => openLightbox(index)));
  if (closeButton) closeButton.addEventListener("click", closeLightbox);
  if (prevButton) prevButton.addEventListener("click", () => showImage(activeImage - 1));
  if (nextButton) nextButton.addEventListener("click", () => showImage(activeImage + 1));
  if (lightbox) {
    lightbox.addEventListener("click", event => {
      if (event.target === lightbox) closeLightbox();
    });
    document.addEventListener("keydown", event => {
      if (!lightbox.classList.contains("open")) return;
      if (event.key === "Escape") closeLightbox();
      if (event.key === "ArrowLeft") showImage(activeImage - 1);
      if (event.key === "ArrowRight") showImage(activeImage + 1);
    });
  }
})();
