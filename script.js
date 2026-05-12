const mq = window.matchMedia("(max-width: 767px)");
const playerTrack = document.querySelector(".players__track");
const playerCards = [...document.querySelectorAll(".player-card")];
const playerPrev = document.querySelector("[data-player-prev]");
const playerNext = document.querySelector("[data-player-next]");
const playerCounter = document.querySelector("[data-player-counter]");
const stageTrack = document.querySelector(".stages__grid");
const stageSlides = [...document.querySelectorAll(".stage-slide")];
const stagePrev = document.querySelector("[data-stage-prev]");
const stageNext = document.querySelector("[data-stage-next]");
const stageDots = document.querySelector("[data-stage-dots]");

function setupMarquees() {
  document.querySelectorAll(".ticker__track").forEach((track) => {
    if (track.dataset.ready) return;
    const items = [...track.children];
    items.forEach((item) => {
      const clone = item.cloneNode(true);
      clone.setAttribute("aria-hidden", "true");
      track.append(clone);
    });
    track.dataset.ready = "true";
  });
}

function getVisiblePlayers() {
  if (window.innerWidth < 768) return 1;
  if (window.innerWidth < 1024) return 2;
  return 3;
}

let playerIndex = 0;
let playerTimer = null;
let playerResetting = false;
let playerResetTimer = null;

function setupPlayerLoop() {
  playerCards.forEach((card) => {
    const clone = card.cloneNode(true);
    clone.setAttribute("aria-hidden", "true");
    playerTrack.append(clone);
  });
}

function renderPlayers() {
  const visible = getVisiblePlayers();
  playerTrack.style.setProperty("--visible-players", visible);
  playerTrack.style.transform = `translateX(-${(playerIndex * 100) / visible}%)`;
  const current = ((playerIndex % playerCards.length) + playerCards.length) % playerCards.length;
  playerCounter.textContent = `${current + 1} / ${playerCards.length}`;
}

function resetPlayerPosition() {
  if (playerIndex < playerCards.length) return;
  playerResetting = true;
  playerTrack.style.transition = "none";
  playerIndex %= playerCards.length;
  renderPlayers();
  playerTrack.offsetHeight;
  playerTrack.style.transition = "";
  playerResetting = false;
}

function schedulePlayerReset() {
  clearTimeout(playerResetTimer);
  playerResetTimer = setTimeout(resetPlayerPosition, 620);
}

function movePlayers(direction = 1) {
  if (playerResetting) return;
  resetPlayerPosition();

  if (direction < 0 && playerIndex === 0) {
    playerTrack.style.transition = "none";
    playerIndex = playerCards.length;
    renderPlayers();
    playerTrack.offsetHeight;
    playerTrack.style.transition = "";
  }

  playerIndex += direction;
  renderPlayers();
  schedulePlayerReset();
}

function startPlayerTimer() {
  clearInterval(playerTimer);
  playerTimer = setInterval(() => movePlayers(1), 4000);
}

playerPrev.addEventListener("click", () => {
  movePlayers(-1);
  startPlayerTimer();
});

playerNext.addEventListener("click", () => {
  movePlayers(1);
  startPlayerTimer();
});

playerTrack.addEventListener("transitionend", () => {
  resetPlayerPosition();
});

let stageIndex = 0;

function buildStageDots() {
  stageDots.innerHTML = "";
  stageSlides.forEach((_, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.setAttribute("aria-label", `Показать группу этапов ${index + 1}`);
    button.addEventListener("click", () => {
      stageIndex = index;
      renderStages();
    });
    stageDots.append(button);
  });
}

function renderStages() {
  if (!mq.matches) {
    stageTrack.style.transform = "";
    stageIndex = 0;
    stagePrev.disabled = true;
    stageNext.disabled = false;
    return;
  }

  stageIndex = Math.min(Math.max(stageIndex, 0), stageSlides.length - 1);
  stageTrack.style.transform = `translateX(-${stageIndex * 100}%)`;
  stagePrev.disabled = stageIndex === 0;
  stageNext.disabled = stageIndex === stageSlides.length - 1;
  [...stageDots.children].forEach((dot, index) => {
    dot.classList.toggle("is-active", index === stageIndex);
  });
}

stagePrev.addEventListener("click", () => {
  stageIndex -= 1;
  renderStages();
});

stageNext.addEventListener("click", () => {
  stageIndex += 1;
  renderStages();
});

document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener("click", (event) => {
    const target = document.querySelector(anchor.getAttribute("href"));
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  });
});

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.18 }
);

document.querySelectorAll(".reveal").forEach((element) => observer.observe(element));

window.addEventListener("resize", () => {
  renderPlayers();
  renderStages();
});

setupMarquees();
setupPlayerLoop();
buildStageDots();
renderPlayers();
renderStages();
startPlayerTimer();
