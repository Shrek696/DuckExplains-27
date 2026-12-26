/*
==============================================================
      _   ___     ___    ____   ____ ____  ___ ____ _____
     | | / \ \   / / \  / ___| / ___|  _ \|_ _|  _ \_   _|
  _  | |/ _ \ \ / / _ \ \___ \| |   | |_) || || |_) || |
 | |_| / ___ \ V / ___ \ ___) | |___|  _ < | ||  __/ | |
  \___/_/   \_\_/_/   \_\____/ \____|_| \_\___|_|    |_|

  WHAT HAPPENS WHEN YOU TAP
==============================================================

  In this file, from top to bottom:
  1. Find things     get the parts we need from index.html
  2. Move            swipe, arrow button and arrow keys
  3. Helpers         write text, tap a card and replay a movement
  4. Cards 1 to 4   What is social engineering?
  5. Quiz           check each answer
  6. Play again     start at the first card
==============================================================
*/

const feed = document.querySelector("#feed");
const cards = [...document.querySelectorAll("section")];
const dots = [...document.querySelectorAll("#dots i")];
const nextButton = document.querySelector("#next-button");
const [first, second, third, fourth, question] = cards;
const wantsLessMotion = matchMedia("(prefers-reduced-motion: reduce)");
let currentCard = 0;
let stuckTimer;
let scrollTimer;

function goToCard(number) {
  const safeNumber = Math.max(0, Math.min(cards.length - 1, number));
  const startCard = currentCard;
  const scrollThere = () => {
    cards[safeNumber].scrollIntoView({ behavior: wantsLessMotion.matches ? "auto" : "smooth" });
  };
  const scrollAgainIfStuck = () => {
    if (currentCard === startCard) scrollThere();
  };
  if (feed.contains(document.activeElement)) feed.focus({ preventScroll: true });
  clearTimeout(stuckTimer);
  clearTimeout(scrollTimer);
  scrollTimer = setTimeout(scrollThere, 50);
  stuckTimer = setTimeout(scrollAgainIfStuck, 600);
}

function showCard(number) {
  if (currentCard !== number) resetCard(cards[currentCard]);
  currentCard = number;
  cards[number].classList.add("seen");
  dots.forEach((dot, index) => dot.classList.toggle("on", index === number));
  nextButton.hidden = number === cards.length - 1;
  nextButton.classList.toggle("ready", cards[number].classList.contains("done"));
}

function finishCard(card) {
  card.classList.add("done");
  if (cards[currentCard] === card) nextButton.classList.add("ready");
}

const cardWatcher = new IntersectionObserver((changes) => {
  changes.forEach((change) => {
    if (change.intersectionRatio >= 0.51) showCard(cards.indexOf(change.target));
  });
}, { root: feed, threshold: 0.51 });

cards.forEach((card) => cardWatcher.observe(card));

nextButton.addEventListener("click", () => goToCard(currentCard + 1));

addEventListener("keydown", (event) => {
  if (event.key === "Tab" && !event.shiftKey && document.activeElement === feed) {
    event.preventDefault();
    cards[currentCard].querySelector("button, a").focus({ preventScroll: true });
    return;
  }
  const steps = { ArrowDown: 1, ArrowRight: 1, PageDown: 1, ArrowUp: -1, ArrowLeft: -1, PageUp: -1 };
  if (!steps[event.key]) return;
  event.preventDefault();
  goToCard(currentCard + steps[event.key]);
});

function writeText(card, text) {
  card.querySelector("p").textContent = text;
}

function replayMovement(element, className) {
  element.classList.remove(className);
  void getComputedStyle(element).animationName;
  element.classList.add(className);
}

function tapCard(card, text) {
  card.classList.add("tapped");
  card.classList.remove("box-closed");
  const scene = card.querySelector(".scene");
  if (scene) replayMovement(scene, "hop");
  writeText(card, text);
  finishCard(card);
}

const originalCards = cards.map((card) => card.cloneNode(true));

function resetCard(card) {
  const original = originalCards[cards.indexOf(card)];
  card.className = original.className;
  delete card.dataset.side;
  if (card !== cards[5]) card.replaceChildren(...original.cloneNode(true).childNodes);
}

function choose(card, button) {
  card.dataset.side = button.dataset.side;
  card.querySelectorAll("button[data-side]").forEach((choice) => {
    choice.setAttribute("aria-pressed", choice === button);
  });
}

first.addEventListener("click", (event) => {
  if (!event.target.closest("button") || first.classList.contains("done")) return;
  tapCard(first, "Should the duck trust it?");
});

second.addEventListener("click", (event) => {
  if (!event.target.closest("button") || second.classList.contains("done")) return;
  tapCard(second, "Someone may be trying to trick you.");
});

third.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  const complete = third.classList.contains("done");
  choose(third, button);
  button.classList.add("tried");
  const messages = ["Protect personal details.", "Protect your money.", "Protect access to your accounts."];
  writeText(third, messages[button.dataset.side]);
  if (!complete && third.querySelectorAll(".tried").length === 3) {
    finishCard(third);
    writeText(third, "Your information and access have value.");
  }
});

fourth.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  const complete = fourth.classList.contains("done");
  choose(fourth, button);
  button.classList.add("tried");
  const messages = ["Stop for a moment.", "Does the request make sense?", "Check with a trusted source."];
  writeText(fourth, messages[button.dataset.side]);
  if (!complete && fourth.querySelectorAll(".tried").length === 3) {
    finishCard(fourth);
    writeText(fourth, "Take time before making decisions.");
  }
});

question.addEventListener("click", (event) => {
  const answer = event.target.closest(".answers button");
  if (!answer) return;
  if (answer.id !== "right-answer") replayMovement(answer, "wrong");
  question.querySelector("#right-answer").classList.add("right");
  tapCard(question, answer.dataset.feedback);
});

document.querySelector("#play-again").addEventListener("click", () => {
  cards.forEach(resetCard);
  goToCard(0);
});

showCard(0);
