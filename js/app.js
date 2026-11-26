// dating app
// the phone with the profiles, my matches, the sticky note, and my room

// opens the app on the first date i haven't won yet
function openApp() {
  showScreen("app");

  state.profileIndex = 0;
  for (let i = DATES.length - 1; i >= 0; i--) {
    if (state.results[DATES[i].id] !== "won") state.profileIndex = i;
  }
  showProfile();
  showMatches();
  showAppPage("discover");
  setExploring(false);   // always come back with the phone in hand

  $("#field-notes").innerHTML = "";
  for (const note of FIELD_NOTES) {
    $("#field-notes").appendChild(make("li", "", note));
  }

  // everyone done? then i show the ending
  let allWon = true;
  for (const date of DATES) {
    if (state.results[date.id] !== "won") allWon = false;
  }
  $("#all-done").hidden = !allWon;
  $("#all-done-text").textContent = ENDING;
}

// discover tab

// fills the profile with the current match
function showProfile() {
  const date = DATES[state.profileIndex];
  const result = state.results[date.id];

  $("#pname").textContent = date.name + ", ";
  $("#pname").appendChild(make("span", "", date.age));
  $("#pname").appendChild(make("small", "active", date.active));
  $("#bio").textContent = date.bio;
  $("#chips").innerHTML = "";
  for (const interest of date.interests) {
    $("#chips").appendChild(make("span", "chip", interest));
  }

  // the little bars on top of the photo show which match i'm on
  $("#photo-bars").innerHTML = "";
  for (let i = 0; i < DATES.length; i++) {
    if (i === state.profileIndex) $("#photo-bars").appendChild(make("span", "bar on"));
    else $("#photo-bars").appendChild(make("span", "bar"));
  }

  // a stamp over the photo once a date is done, and the right button text
  const stamp = $("#stamp");
  const button = $("#go-date");
  if (result === "won") {
    stamp.hidden = false;
    stamp.className = "stamp won";
    if (isHuman(date)) stamp.textContent = "CLEARED";
    else stamp.textContent = "HUNTED";
    button.disabled = true;
    button.textContent = "Case closed";
  } else if (result) {
    stamp.hidden = false;
    stamp.className = "stamp died";
    stamp.textContent = "FAILED";
    button.disabled = false;
    button.textContent = "Try again";
  } else {
    stamp.hidden = true;
    button.disabled = false;
    button.textContent = "Go on a date";
  }
}

$("#prev").addEventListener("click", function () {
  state.profileIndex--;
  if (state.profileIndex < 0) state.profileIndex = DATES.length - 1;
  playSound("swipe");
  showProfile();
});
$("#next").addEventListener("click", function () {
  state.profileIndex++;
  if (state.profileIndex >= DATES.length) state.profileIndex = 0;
  playSound("swipe");
  showProfile();
});
$("#go-date").addEventListener("click", function () {
  playSound("match");
  startDate(DATES[state.profileIndex]);
});

// matches tab
// my case file, shown like a chat list. tapping a match opens their profile
function showMatches() {
  $("#match-list").innerHTML = "";
  let newCount = 0;
  for (let i = 0; i < DATES.length; i++) {
    const date = DATES[i];
    const result = state.results[date.id];

    // the line under their name, with a little status mark in front
    let text = "New match! Say hi \u{1F44B}";
    let mark = "";
    let rowClass = "match new";
    if (result === "won") {
      if (isHuman(date)) {
        rowClass = "match won cleared";
        text = "Cleared: Human";
      } else {
        rowClass = "match won hunted";
        text = "Hunted: " + MONSTERS[date.monster].name;
      }
    } else if (result) {
      rowClass = "match died";
      text = "Case failed. Try again?";
      mark = "⚠";
    } else {
      newCount++;
    }

    // a round photo, or the first letter of their name if they have no art
    const avatar = make("span", "avatar");
    const img = images[date.id + "_profile"] || portraitImage(date, "neutral");
    if (img) {
      const pic = make("img");
      pic.src = img.src;
      pic.alt = "";
      avatar.appendChild(pic);
    } else {
      avatar.textContent = date.name[0];
    }

    const row = make("button", rowClass);
    row.type = "button";
    row.appendChild(avatar);
    const words = make("span", "match-text");
    words.appendChild(make("b", "", date.name));
    const line = make("small");
    if (result) line.appendChild(make("i", "mark", mark));   // empty for wins, unless there's mark art
    line.appendChild(document.createTextNode(text));
    words.appendChild(line);
    row.appendChild(words);
    row.addEventListener("click", function () {
      state.profileIndex = i;
      showProfile();
      showAppPage("discover");
    });
    $("#match-list").appendChild(row);
  }

  // the number on the matches tab counts dates i haven't been on yet
  $("#match-badge").textContent = newCount;
  $("#match-badge").hidden = newCount === 0;
}

// switches the phone between discover and matches
function showAppPage(name) {
  $("#page-discover").hidden = name !== "discover";
  $("#page-matches").hidden = name !== "matches";
  $("#tab-discover").classList.toggle("on", name === "discover");
  $("#tab-matches").classList.toggle("on", name === "matches");
}

$("#tab-discover").addEventListener("click", function () {
  playSound("click");
  showAppPage("discover");
});
$("#tab-matches").addEventListener("click", function () {
  playSound("click");
  showAppPage("matches");
});

$("#to-title").addEventListener("click", function () {
  playMusic("menu");
  showScreen("title");
});

// my room
// putting the phone down hides it so i can look around and click things

function setExploring(on) {
  $("#app").classList.toggle("exploring", on);
  $("#look").setAttribute("aria-pressed", on);
  if (on) $("#look").textContent = "Pick up phone";
  else $("#look").textContent = "Put phone down";
  $("#thought").hidden = true;
}
$("#look").addEventListener("click", function () {
  setExploring(!$("#app").classList.contains("exploring"));
});

// a clickable spot for each thing in ROOM_SPOTS (in data.js)
function buildRoom() {
  for (const spot of ROOM_SPOTS) {
    const button = make("button", "spot");
    button.type = "button";
    button.style.left = spot.x + "%";
    button.style.top = spot.y + "%";
    button.setAttribute("aria-label", spot.label);
    button.appendChild(make("span", "spot-label", spot.label));
    button.addEventListener("click", function () {
      playSound("click");
      $("#thought-text").textContent = spot.text;
      $("#thought").hidden = false;
    });
    $("#room").appendChild(button);
  }
}
buildRoom();

// clicking the thought box closes it
$("#thought").addEventListener("click", function () {
  $("#thought").hidden = true;
});
$("#thought").addEventListener("keydown", function (event) {
  if (event.key === "Enter" || event.key === " " || event.key === "Escape") $("#thought").hidden = true;
});
