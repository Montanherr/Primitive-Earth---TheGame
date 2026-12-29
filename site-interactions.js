function setupGallery(dialog) {
  if (!dialog?.showModal) return;

  const links = [...document.querySelectorAll("[data-gallery-photo]")];
  const image = dialog.querySelector(".gallery-full-image");
  const caption = dialog.querySelector(".gallery-caption");
  const counter = dialog.querySelector(".gallery-counter");
  let current = 0;
  let opener;
  let pressedBackdrop = false;
  let touchStart;

  function show(index) {
    current = (index + links.length) % links.length;
    const link = links[current];
    caption.dataset.i18n = link.dataset.i18nLabel;
    caption.textContent = getTranslation(caption.dataset.i18n);
    image.src = link.href;
    counter.textContent = `${current + 1} / ${links.length}`;
  }

  links.forEach((link, index) => {
    link.addEventListener("click", (event) => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = link;
      show(index);
      dialog.showModal();
    });
  });

  for (const button of dialog.querySelectorAll("[data-gallery-step]")) {
    button.addEventListener("click", () => show(current + Number(button.dataset.galleryStep)));
  }
  dialog.addEventListener("keydown", (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    show(current + (event.key === "ArrowLeft" ? -1 : 1));
  });
  dialog.addEventListener("pointerdown", (event) => {
    pressedBackdrop = event.target === dialog;
  });
  dialog.addEventListener("click", (event) => {
    if (pressedBackdrop && event.target === dialog) dialog.close();
    pressedBackdrop = false;
  });
  image.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "touch" && event.isPrimary) {
      touchStart = { x: event.clientX, y: event.clientY };
    }
  });
  image.addEventListener("pointerup", (event) => {
    if (!touchStart || event.pointerType !== "touch" || !event.isPrimary) return;
    const horizontal = event.clientX - touchStart.x;
    const vertical = event.clientY - touchStart.y;
    touchStart = undefined;
    if (Math.abs(horizontal) >= 45 && Math.abs(horizontal) > Math.abs(vertical)) {
      show(current + (horizontal < 0 ? 1 : -1));
    }
  });
  image.addEventListener("pointercancel", () => { touchStart = undefined; });
  dialog.addEventListener("close", () => {
    touchStart = undefined;
    opener?.focus({preventScroll: true});
  });
}

function setupBetaWelcome() {
  const triggers = [...document.querySelectorAll(".header-beta, [data-beta-dialog]")];
  if (!triggers.length) return;

  const dialog = document.createElement("dialog");
  if (typeof dialog.showModal !== "function") return;

  let opener;
  let pressedBackdrop = false;
  dialog.id = "beta-welcome";
  dialog.className = "beta-welcome";
  dialog.setAttribute("aria-labelledby", "beta-welcome-title");
  dialog.setAttribute("aria-describedby", "beta-welcome-intro");
  dialog.innerHTML = [
    '<div class="beta-welcome-content">',
    '  <header class="beta-welcome-header">',
    '    <h2 id="beta-welcome-title" data-i18n="beta_welcome_title">Jogue Primitive Earth</h2>',
    '    <form method="dialog">',
    '      <button class="button button-ghost beta-welcome-close" data-i18n="beta_close" autofocus>Fechar</button>',
    '    </form>',
    '    <p id="beta-welcome-intro" data-i18n="beta_page_intro">Baixe Primitive Earth para Windows e teste a sobrevivência pré-histórica em modo solo ou multiplayer.</p>',
    '  </header>',
    '  <div class="beta-pc-card beta-welcome-download">',
    '    <h3 data-i18n="beta_pc_title">Windows · 64 bits</h3>',
    '    <a class="button button-primary" href="https://drive.google.com/file/d/1cpbH1Oz7dcpqI5c_x7c6j1RlrgXk-ahi/view?usp=drive_link" target="_blank" rel="noopener noreferrer" data-i18n="beta_pc_download">Baixar para Windows</a>',
    '  </div>',
    '  <section class="beta-shortcuts" aria-labelledby="beta-welcome-shortcuts">',
    '    <h3 id="beta-welcome-shortcuts" data-i18n="beta_shortcuts_title">Comandos de teste no PC</h3>',
    '    <dl>',
    '      <div><dt><kbd>F4</kbd></dt><dd data-i18n="beta_shortcut_quakes">Ativa terremotos.</dd></div>',
    '      <div><dt><kbd>F8</kbd> <kbd>F9</kbd> <kbd>F10</kbd></dt><dd data-i18n="beta_shortcut_weather">Acionam funções de teste do clima e do vulcão.</dd></div>',
    '    </dl>',
    '  </section>',
    '  <footer class="beta-welcome-footer">',
    '    <div class="beta-links">',
    '      <a class="text-link" href="beta.html#beta-install" data-beta-guide data-i18n="beta_install_title">Como instalar</a>',
    '      <a class="text-link" href="https://discord.gg/Faqd3YSav" target="_blank" rel="noopener noreferrer" data-i18n="beta_discord">Enviar feedback no Discord</a>',
    '    </div>',
    '  </footer>',
    '</div>',
  ].join("\n");

  if (typeof getTranslation === "function") {
    for (const element of dialog.querySelectorAll("[data-i18n]")) {
      const key = element.dataset.i18n;
      try {
        const translation = getTranslation(key);
        if (translation && translation !== key) element.textContent = translation;
      } catch {
        // Keep the original copy when the optional translation script is unavailable.
      }
    }
  }
  document.body.append(dialog);

  function open(trigger) {
    if (dialog.open) return;
    opener = trigger;
    dialog.showModal();
  }

  for (const trigger of triggers) {
    trigger.setAttribute("aria-haspopup", "dialog");
    trigger.setAttribute("aria-controls", dialog.id);
    trigger.addEventListener("click", (event) => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      open(trigger);
    });
  }

  dialog.querySelector("[data-beta-guide]").addEventListener("click", () => dialog.close());
  dialog.addEventListener("pointerdown", (event) => { pressedBackdrop = event.target === dialog; });
  dialog.addEventListener("click", (event) => {
    if (pressedBackdrop && event.target === dialog) dialog.close();
    pressedBackdrop = false;
  });
  dialog.addEventListener("close", () => {
    pressedBackdrop = false;
    opener?.focus({ preventScroll: true });
  });

  const navigation = performance.getEntriesByType("navigation")[0];
  if (document.body.hasAttribute("data-beta-welcome") && (!location.hash || navigation?.type === "reload")) {
    open(triggers[0]);
  }
}

setupBetaWelcome();


function setupHeroScenes(hero) {
  if (!hero) return;

  const nightImage = hero.querySelector(".hero-image-night");
  const controls = hero.querySelector(".hero-scene-controls");
  const next = controls.querySelector("[data-hero-next]");
  const playback = controls.querySelector("[data-hero-playback]");
  const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");
  const welcome = document.getElementById("beta-welcome");
  let playing = !motionPreference.matches;
  let timer;

  function changeScene() {
    hero.toggleAttribute("data-night");
  }

  function schedule() {
    clearTimeout(timer);
    if (!playing || document.hidden || welcome?.open) return;

    timer = setTimeout(() => {
      if (!welcome?.open) changeScene();
      schedule();
    }, 9000);
  }

  function setPlaying(value) {
    playing = value;
    playback.dataset.i18n = playing ? "hero_scene_pause" : "hero_scene_resume";
    playback.textContent = getTranslation(playback.dataset.i18n);
    schedule();
  }

  function start() {
    if (!nightImage.naturalWidth) return;
    controls.hidden = false;
    next.addEventListener("click", () => {
      changeScene();
      schedule();
    });
    playback.addEventListener("click", () => setPlaying(!playing));
    motionPreference.addEventListener("change", (event) => setPlaying(!event.matches));
    document.addEventListener("visibilitychange", schedule);
    welcome?.addEventListener("close", schedule);
    setPlaying(playing);
  }

  if (nightImage.complete) start();
  else nightImage.addEventListener("load", start, { once: true });
}

setupHeroScenes(document.querySelector(".hero"));
setupGallery(document.getElementById("gallery-viewer"));

// Keep the direct link usable until the visitor requests the embedded player.
const teaser = document.querySelector("[data-teaser]");
teaser?.addEventListener("click", (event) => {
  if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  const videoId = new URL(teaser.href).searchParams.get("v");
  if (!videoId) return;
  event.preventDefault();
  const player = document.createElement("iframe");
  player.title = getTranslation("dec_teaser");
  player.referrerPolicy = "strict-origin-when-cross-origin";
  player.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
  player.allowFullscreen = true;
  player.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?autoplay=1&playsinline=1&rel=0`;
  teaser.replaceWith(player);
  player.focus({ preventScroll: true });
});
