// results
// saves how the date went and shows the result screen

function finishDate(won, kind) {
  const date = state.date;
  // a win sticks. otherwise i remember how it went wrong
  if (won) state.results[date.id] = "won";
  else if (state.results[date.id] !== "won") state.results[date.id] = kind;

  state.lastResult = {
    won: won,
    kind: kind,
    date: date,
    course: COURSES[state.course],
    clues: state.notes.length,
    suspicion: Math.round(state.suspicion),
  };
  openResult();
}

// just the heading, the stats, and the buttons
function openResult() {
  const result = state.lastResult;
  const date = result.date;
  showScreen("result");

  if (result.won) {
    $("#verdict").className = "verdict won";
    if (isHuman(date)) $("#verdict").textContent = "Civilian cleared";
    else $("#verdict").textContent = "Target neutralized";
  } else {
    $("#verdict").className = "verdict died";
    if (result.kind === "failed") $("#verdict").textContent = "Mission failed";
    else $("#verdict").textContent = "You died";
  }

  $("#st-course").textContent = result.course;
  $("#st-clues").textContent = result.clues;
  $("#st-sus").textContent = result.suspicion + "%";

  // retry if i lost, and a way back to the app
  $("#result-btns").innerHTML = "";
  if (!result.won) {
    const retry = make("button", "btn primary", "Retry date");
    retry.type = "button";
    retry.addEventListener("click", function () {
      startDate(date);
    });
    $("#result-btns").appendChild(retry);
  }
  const back = make("button", "btn", "Back to Unhinged");
  if (result.won) back.className = "btn primary";
  back.type = "button";
  back.addEventListener("click", function () {
    playMusic("menu");
    openApp();
  });
  $("#result-btns").appendChild(back);

  playMusic("result");   // the piano plays whether i won or lost
}
