// make your move
// naming what my date is, proving it with 2 clues, then winning or losing

let accuseGuess = null;   // what i picked in step 1
let evidence = [];        // the clues i picked in step 2

$("#move").addEventListener("click", function () {
  if (!state.busy && !state.over) openAccuse(true);
});

// opens the menu. at the check there's no backing out
function openAccuse(canCancel) {
  state.busy = true;
  state.canCancel = canCancel;
  $("#move").disabled = true;
  showAccuseStep1();
  playSound("susUp");
  openModal("#accuse");
}

function cancelAccuse() {
  closeModal("#accuse");
  state.busy = false;
  $("#move").disabled = false;
}
$("#accuse-cancel").addEventListener("click", cancelAccuse);

// step 1: pick a monster or human
function showAccuseStep1() {
  $("#accuse-step1").hidden = false;
  $("#accuse-step2").hidden = true;
  $("#accuse-h").textContent = "What is " + state.date.name + ", really?";
  $("#accuse-cancel").hidden = !state.canCancel;

  $("#accuse-list").innerHTML = "";
  for (const id of MONSTER_ORDER) {
    const monster = MONSTERS[id];
    const button = make("button", "btn");
    button.type = "button";
    const name = make("span", "mn", monster.name);
    name.style.color = monster.color;
    button.appendChild(name);
    button.appendChild(make("span", "mc", monster.counter));
    button.addEventListener("click", function () {
      showAccuseStep2(id);
    });
    $("#accuse-list").appendChild(button);
  }
  $("#accuse-list").querySelector("button").focus();
}

// step 2: prove it by picking exactly 2 clues
function showAccuseStep2(guess) {
  accuseGuess = guess;
  evidence = [];
  $("#accuse-step1").hidden = true;
  $("#accuse-step2").hidden = false;
  $("#accuse-h").textContent = "Prove it: pick 2 clues";

  $("#evidence-list").innerHTML = "";
  if (state.notes.length === 0) {
    $("#evidence-list").appendChild(make("p", "empty", "No clues in your notes."));
  }
  for (let i = 0; i < state.notes.length; i++) {
    const note = state.notes[i];
    const button = make("button", "btn");
    button.type = "button";
    button.appendChild(make("b", "", note.label + ": "));
    button.appendChild(document.createTextNode(note.text));
    button.addEventListener("click", function () {
      // click once to pick it, again to unpick it
      const place = evidence.indexOf(i);
      if (place !== -1) evidence.splice(place, 1);
      else if (evidence.length < 2) evidence.push(i);
      updateEvidence();
    });
    $("#evidence-list").appendChild(button);
  }
  updateEvidence();

  const first = $("#evidence-list").querySelector("button");
  if (first) first.focus();
  else $("#evidence-back").focus();
}

// shows which clues are picked and only allows confirming with exactly 2
// (at the check i have to decide, so with fewer than 2 clues i can still confirm. it just fails)
function updateEvidence() {
  const buttons = $("#evidence-list").querySelectorAll("button");
  for (let i = 0; i < buttons.length; i++) {
    const picked = evidence.includes(i);
    if (picked) buttons[i].className = "btn primary";
    else buttons[i].className = "btn";
    buttons[i].setAttribute("aria-pressed", picked);
    buttons[i].disabled = !picked && evidence.length >= 2;
  }

  const notEnoughClues = !state.canCancel && state.notes.length < 2;
  $("#evidence-confirm").disabled = evidence.length !== 2 && !notEnoughClues;

  let answer = "a " + MONSTERS[accuseGuess].name.toLowerCase();
  if (accuseGuess === "human") answer = "just a human";
  let help = "You say " + state.date.name + " is " + answer + ". Pick the 2 clues that prove it (" + evidence.length + "/2). There's no taking this back.";
  if (notEnoughClues) {
    let clues = state.notes.length + " clues";
    if (state.notes.length === 1) clues = "1 clue";
    help += " You only have " + clues + ", but the check is here. Decide now.";
  }
  $("#evidence-help").textContent = help;
}

$("#evidence-back").addEventListener("click", showAccuseStep1);
$("#evidence-confirm").addEventListener("click", function () {
  const picks = [];
  for (const i of evidence) picks.push(state.notes[i]);
  makeGuess(accuseGuess, picks);
});

// the guess
// i'm only right if the type is right and both clues point to it
async function makeGuess(guess, picks) {
  closeModal("#accuse");
  state.busy = true;
  state.over = true;
  state.choices = [];
  $("#choices").innerHTML = "";
  $("#move").disabled = true;

  const date = state.date;
  const guessed = MONSTERS[guess];
  const proven = picks.length === 2 && picks[0].points === guess && picks[1].points === guess;

  if (guess === "human") await say("You", "(You leave the stake in your bag and just... enjoy dessert.)");
  else await say("You", "(You reach under the table for your " + guessed.counter + ".)");

  if (guess === date.monster && proven) {
    // right: i beat the monster, or safely cleared a human
    if (isHuman(date)) {
      await say(date.name, date.lines.win, "happy");
    } else {
      revealMonster();
      await say(date.name, date.lines.win, "reveal");
    }
    await winDate();
  } else if (guess === "human") {
    // wrong human call. nobody gets attacked, and it plays the same for humans and monsters
    // so losing never gives away what they were
    await say("You", "(You can't back it up. They catch you squinting at your notes and call it a night.)");
    await loseDate("failed");
  } else if (isHuman(date)) {
    // wrong: i pulled a weapon on a regular person
    await say(date.name, date.lines.wrong.replaceAll("%s", guessed.counter), "sus");
    await loseDate("failed");
  } else {
    // wrong: a monster, and either the wrong type or weak proof. both look the same on purpose
    await say(date.name, date.lines.wrong.replaceAll("%s", guessed.name.toLowerCase()), "sus");
    await loseDate("died");
  }
}

// winning and losing

async function winDate() {
  setHeartbeat(false);
  stopMusic();
  flash("win");
  await sleep(1300);
  finishDate(true, "won");
}

// kind is "died" (a monster got me) or "failed" (trouble with a human, or a weak case)
async function loseDate(kind) {
  state.over = true;
  state.busy = true;
  $("#choices").innerHTML = "";
  $("#move").disabled = true;
  setHeartbeat(false);
  stopMusic();
  setExpression("sus");   // no reveal when i lose, so i still have to figure them out

  if (kind === "died") {
    await sleep(900);
    flash("death");
    state.shake = 18;
    await sleep(1700);
  } else {
    state.shake = 10;
    await sleep(500);
    flash("death");
    await sleep(1300);
  }
  finishDate(false, kind);
}

// a quick full screen color flash ("win" or "death")
async function flash(kind) {
  $("#flash").className = "";
  await sleep(20);   // a tiny wait so the animation starts over
  $("#flash").className = kind;
}
