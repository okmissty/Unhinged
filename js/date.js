// the date
// dialogue, picking moves, suspicion, and the notes and guide on my hunter phone

// dialogue
// say() types a line out letter by letter, then waits for a click or space
// use it with await, like: await say("Marilyn", "Hello!", "happy")

let typing = false;    // true while letters are appearing
let nextLine = null;   // calling this moves on once the line is done

async function say(speaker, text, expression) {
  if (expression) setExpression(expression);
  $("#speaker").textContent = speaker;
  if (speaker === "You") $("#speaker").className = "speaker you";
  else $("#speaker").className = "speaker";
  $("#hint").className = "hint";

  // one letter at a time (a click skips to the end)
  typing = true;
  let letters = 0;
  while (typing && letters < text.length) {
    if (reduceMotion) letters += 6;
    else letters += 1;
    $("#line").textContent = text.slice(0, letters);
    if (letters % 3 === 0) {
      if (speaker === "You") playSound("blip", 1.35);
      else playSound("blip");
    }
    await sleep(22);
  }
  typing = false;
  $("#line").textContent = text;

  // now i wait for a click or space
  $("#hint").className = "hint on";
  await new Promise(function (resolve) {
    nextLine = resolve;
  });
  $("#hint").className = "hint";
}

// a click or space finishes the typing first, then moves on
function advance() {
  if (typing) {
    typing = false;
  } else if (nextLine) {
    const goOn = nextLine;
    nextLine = null;
    goOn();
  }
}

$("#dialogue").addEventListener("click", advance);

// starting a date

// changes the date's face (a revealed monster stays revealed)
function setExpression(expression) {
  if (state.expression !== "reveal") state.expression = expression;
}

// shows the monster's true form
function revealMonster() {
  state.expression = "reveal";
  state.shake = 14;
}

async function startDate(date) {
  // fresh start
  state.date = date;
  state.suspicion = 10;
  state.course = 0;
  state.usedTests = [];
  state.notes = [];
  state.warned = false;
  state.over = false;
  state.busy = true;
  state.choices = [];
  state.expression = "neutral";
  state.shake = 0;

  showScreen("date");
  $("#date-name").textContent = date.name;
  $("#choices").innerHTML = "";
  $("#move").disabled = true;
  $("#notes").innerHTML = "";
  $("#notes").appendChild(make("li", "empty", "No clues yet. Run some tests."));
  $("#note-count").textContent = "";
  $("#speaker").textContent = "";
  $("#line").textContent = "";
  buildGuide();
  showTab("notes");
  updateCourse();
  updateSuspicion();
  playMusic("date");
  setHeartbeat(false);

  await sleep(450);
  await say(date.name, date.lines.intro, "happy");
  showChoices();
}

// top bar

// the course name and the hearts
function updateCourse() {
  $("#course-label").textContent = COURSES[state.course] + "  " + (state.course + 1) + "/" + COURSES.length;
  $("#dots").innerHTML = "";
  for (let i = 0; i < COURSES.length; i++) {
    let className = "dot";                         // still to come
    if (i < state.course) className = "dot done";  // finished
    if (i === state.course) className = "dot now"; // right now
    $("#dots").appendChild(make("span", className));
  }
}

// the suspicion bar, the red glow around the screen, and the heartbeat
function updateSuspicion() {
  const s = state.suspicion;
  $("#sus-num").textContent = Math.round(s) + "%";

  // the fill is always full size. i hide the right side so fill art never gets squished
  $("#sus-fill").style.clipPath = "inset(0 " + (100 - s) + "% 0 0)";
  // green when calm, yellow when wary, red when i'm close to getting caught
  if (s < 35) $("#sus-fill").className = "low";
  else if (s < 70) $("#sus-fill").className = "mid";
  else $("#sus-fill").className = "high";

  // tension goes from 0 at 35% to 1 at 100% and makes the red glow stronger
  const tension = clamp((s - 35) / 65, 0, 1);
  $("#scene").style.setProperty("--tension", tension);
  setHeartbeat(s >= 70 && !state.over, tension);
}

// picking moves

// 3 moves: 2 random tests i haven't done yet and 1 random charm
function showChoices() {
  const unusedTests = [];
  for (const id of TEST_IDS) {
    if (!state.usedTests.includes(id)) unusedTests.push(id);
  }
  const test1 = unusedTests.splice(Math.floor(Math.random() * unusedTests.length), 1)[0];
  const test2 = unusedTests.splice(Math.floor(Math.random() * unusedTests.length), 1)[0];
  const charm = CHARM_IDS[Math.floor(Math.random() * CHARM_IDS.length)];
  state.choices = [test1, test2, charm];

  $("#choices").innerHTML = "";
  for (let i = 0; i < state.choices.length; i++) {
    const id = state.choices[i];
    const action = ACTIONS[id];

    // the tag shows how risky it is
    let tagClass = "subtle";
    let tagText = "Subtle";
    if (action.sus >= 8) { tagClass = "bold"; tagText = "Bold"; }
    if (action.sus >= 15) { tagClass = "risky"; tagText = "Risky"; }
    if (action.kind === "charm") { tagClass = "charm"; tagText = "Charm"; }

    const button = make("button", "btn choice");
    button.type = "button";
    button.appendChild(make("span", "ck", i + 1));
    button.appendChild(make("span", "txt", action.label));
    button.appendChild(make("span", "tag " + tagClass, tagText));
    button.addEventListener("click", function () {
      chooseMove(id);
    });
    $("#choices").appendChild(button);
  }
  $("#move").disabled = false;
  state.busy = false;
}

// when i pick a move
async function chooseMove(id) {
  if (state.busy || state.over || !id) return;
  state.busy = true;
  state.choices = [];
  $("#choices").innerHTML = "";
  $("#move").disabled = true;

  const action = ACTIONS[id];
  const date = state.date;
  await say("You", action.say);

  if (action.kind === "test") {
    state.usedTests.push(id);
    // a reaction is [what they say, my note, their face, what it points to]
    const reaction = date.reactions[id];
    await say(date.name, reaction[0], reaction[2]);
    addClue(action.short, reaction[1], reaction[3]);
  } else {
    await say(date.name, date.charms[id], "happy");
  }

  await changeSuspicion(action.sus);
  if (state.over) return;

  // on to the next course
  state.course++;
  if (state.course >= COURSES.length - 1) {
    // the check is here, so i have to decide now
    state.course = COURSES.length - 1;
    updateCourse();
    await say("Waiter", "Here's the check. No rush.", "neutral");
    await say("You", "(It's now or never. Make your move.)");
    openAccuse(false);
  } else {
    updateCourse();
    showChoices();
  }
}

async function changeSuspicion(amount) {
  state.suspicion = clamp(state.suspicion + amount, 0, 100);
  updateSuspicion();
  if (amount > 0) {
    playSound("susUp");
    state.shake = Math.max(state.shake, 4 + amount * 0.3);
  } else {
    playSound("susDown");
  }

  // 100%: they figured me out
  if (state.suspicion >= 100) {
    await say(state.date.name, state.date.lines.snap, "sus");
    if (isHuman(state.date)) await loseDate("failed");
    else await loseDate("died");
    return;
  }

  // 55%: one warning
  if (state.suspicion >= 55 && !state.warned) {
    state.warned = true;
    await say(state.date.name, state.date.lines.warn, "sus");
  }
}

// hunter phone

// adds a clue to my notes
function addClue(label, text, points) {
  if (state.notes.length === 0) $("#notes").innerHTML = "";   // clear the "no clues yet" line
  state.notes.push({ label: label, text: text, points: points });

  const item = make("li");
  item.appendChild(make("b", "", label + ": "));
  item.appendChild(document.createTextNode(text));
  $("#notes").appendChild(item);
  $("#note-count").textContent = "(" + state.notes.length + ")";
  playSound("note");
  showTab("notes");
  item.scrollIntoView({ block: "nearest" });
}

// the hunter's guide: every monster, what kills it, and its tells
function buildGuide() {
  $("#guide").innerHTML = "";
  for (const id of MONSTER_ORDER) {
    const monster = MONSTERS[id];
    const card = make("article", "mon");

    const name = make("span", "mon-name", monster.name);
    name.style.color = monster.color;

    const head = make("div", "mon-head");
    head.appendChild(name);
    head.appendChild(make("span", "mon-counter", "Counter: " + monster.counter));

    const tells = make("ul");
    for (const tell of monster.tells) {
      tells.appendChild(make("li", "", tell));
    }
    card.appendChild(head);
    card.appendChild(tells);
    $("#guide").appendChild(card);
  }
}

// switches between notes and the hunter's guide
function showTab(tab) {
  $("#tab-notes").setAttribute("aria-selected", tab === "notes");
  $("#tab-guide").setAttribute("aria-selected", tab === "guide");
  $("#body-notes").hidden = tab !== "notes";
  $("#body-guide").hidden = tab !== "guide";
}
$("#tab-notes").addEventListener("click", function () {
  showTab("notes");
});
$("#tab-guide").addEventListener("click", function () {
  showTab("guide");
});
