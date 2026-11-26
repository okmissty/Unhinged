// sound
// plays the files in assets/audio. a missing file just stays quiet.
// sources and credits for every file are in README.md

// every sound and the file it plays. to swap one, drop in a new file and change its name here.
const SOUND_FILES = {
  click: "sfx/click.ogg",
  blip: "sfx/blip.ogg",
  note: "sfx/note.ogg",
  swipe: "sfx/swipe.ogg",
  match: "sfx/match.ogg",
  susUp: "sfx/sus_up.ogg",
  susDown: "sfx/sus_down.ogg",
  heartbeat: "sfx/heartbeat.flac",
  music_menu: "music/menu.ogg",
  music_date: "music/date.mp3",
  music_result: "music/result.mp3",
};

// how loud things are, from 0 (silent) to 1 (full)
// each song has its own volume, so a loud track can be turned down without touching the others
const SOUND_VOLUME = 0.4;
const MUSIC_VOLUME = { menu: 0.35, date: 0.35, result: 0.35 };

const sounds = {};         // every sound that loaded, by name
let muted = false;
let music = null;          // the song playing right now
let heartbeatTimer = null;

// loads one file and keeps it once the browser says it can play it
function loadSound(name, src) {
  const audio = new Audio(src);
  audio.addEventListener("canplaythrough", function () {
    sounds[name] = audio;
  });
}

// loads everything once at the start
function loadSounds() {
  for (const name in SOUND_FILES) {
    loadSound(name, "assets/audio/" + SOUND_FILES[name]);
  }
}

// plays a sound effect. pitch 1 is normal, higher is squeakier
function playSound(name, pitch) {
  if (muted || !sounds[name]) return;
  const copy = sounds[name].cloneNode();   // a copy, so the same sound can overlap itself
  copy.volume = SOUND_VOLUME;
  if (pitch) copy.playbackRate = pitch;
  copy.play().catch(function () {});   // browsers block sound until the player clicks once. that's fine, i skip it
}

// starts a song on loop ("menu", "date" or "result")
function playMusic(track) {
  stopMusic();
  music = sounds["music_" + track];
  if (!music) return;
  music.loop = true;
  music.volume = MUSIC_VOLUME[track];
  music.muted = muted;
  music.currentTime = 0;
  music.play().catch(function () {});
}

function stopMusic() {
  if (music) music.pause();
  music = null;
}

// beats faster as suspicion climbs. speed goes from 0 (slow) to 1 (fast)
function setHeartbeat(on, speed) {
  clearTimeout(heartbeatTimer);
  if (!on) return;
  playSound("heartbeat");
  heartbeatTimer = setTimeout(function () {
    setHeartbeat(true, speed);
  }, 1000 - speed * 450);
}

function setMuted(value) {
  muted = value;
  if (music) music.muted = muted;
}
