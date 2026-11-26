// main game
// the stuff every screen shares: what i remember, switching screens, menus, keys, and drawing
// screens go: title, app (pick a match), date, result

// everything i need to remember
const state = {
  screen: "title",
  results: {},           // how each date ended, like { dorian: "won", remy: "died" }
  profileIndex: 0,       // which profile is showing on the app

  // the date in progress
  date: null,            // the current date from DATES
  suspicion: 10,         // 0 to 100
  course: 0,             // which course we're on
  usedTests: [],         // tests i already used this date
  notes: [],             // clues i found: { label, text, points }
  warned: false,         // did they already say their warning line?
  busy: true,            // true while dialogue plays, so buttons wait
  over: false,           // true once the date has ended
  choices: [],           // the moves on screen right now
  canCancel: true,       // can i back out of the make your move menu?

  // how the date looks right now
  expression: "neutral",
  shake: 0,              // how hard the date shakes. it calms down every frame

  lastResult: null,      // what the result screen shows
};

function isHuman(date) {
  return date.monster === "human";
}

// screens and menus

// shows one screen and hides the rest
function showScreen(id) {
  const screens = document.querySelectorAll(".view");
  for (const screen of screens) {
    if (screen.id === id) screen.hidden = false;
    else screen.hidden = true;
  }
  state.screen = id;
  window.scrollTo(0, 0);
}

function openModal(selector) {
  $(selector).hidden = false;
  $(selector).querySelector("button").focus();
}

function closeModal(selector) {
  $(selector).hidden = true;
}

// title screen buttons
$("#start").addEventListener("click", function () {
  playMusic("menu");
  openApp();
});
$("#howto-open").addEventListener("click", function () {
  openModal("#howto");
});
$("#howto-close").addEventListener("click", function () {
  closeModal("#howto");
});

// sound on and off
$("#mute").addEventListener("click", function () {
  setMuted(!muted);
  if (muted) $("#mute").textContent = "Sound: off";
  else $("#mute").textContent = "Sound: on";
});

// every button clicks
document.addEventListener("click", function (event) {
  if (event.target.closest(".btn, .tab")) playSound("click");
});

// keyboard
document.addEventListener("keydown", function (event) {
  // how to play: escape closes it
  if (!$("#howto").hidden) {
    if (event.key === "Escape") closeModal("#howto");
    return;
  }
  // make your move: escape goes back a step, or closes it if i'm allowed to
  if (!$("#accuse").hidden) {
    if (event.key === "Escape") {
      if (!$("#accuse-step2").hidden) showAccuseStep1();
      else if (state.canCancel) cancelAccuse();
    }
    return;
  }
  if (state.screen !== "date") return;

  // 1, 2, 3 pick a move
  if (event.key === "1" || event.key === "2" || event.key === "3") {
    if (state.choices.length > 0 && !state.busy) chooseMove(state.choices[Number(event.key) - 1]);
    return;
  }
  // space or enter moves the dialogue on (unless a button is focused, then it presses that)
  if ((event.key === " " || event.key === "Enter") && event.target.tagName !== "BUTTON") {
    event.preventDefault();
    advance();
  }
});

// drawing
// runs every frame and redraws whatever canvas is on screen
function drawFrame(ms) {
  state.shake = Math.max(0, state.shake * 0.9 - 0.2);   // shaking calms down

  if (state.screen === "date") {
    let shake = state.shake;
    let bob = Math.sin(ms / 1000 * 1.8) * 6;   // a gentle bob up and down
    if (reduceMotion) {
      shake = 0;
      bob = 0;
    }
    drawScene(state.date, state.expression, shake, bob);
  }

  if (state.screen === "app") {
    drawProfilePhoto(DATES[state.profileIndex]);
  }

  if (state.screen === "result") {
    const result = state.lastResult;
    if (!result.won) drawResultPhoto(result.date, "sus", "#3a0c18");   // lost, so no reveal
    else if (isHuman(result.date)) drawResultPhoto(result.date, "happy", "#2b1a36");
    else drawResultPhoto(result.date, "reveal", "#2b1a36");
  }

  requestAnimationFrame(drawFrame);
}
