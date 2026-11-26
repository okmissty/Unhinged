// art
// draws the date scene, the profile photos and the result picture on canvases.
// the canvases have fixed sizes (in index.html) and the css stretches them to fit.
//
// the date scene is 1600 x 800, drawn back to front:
// 1. background  assets/backgrounds/restaurant.png
// 2. the date    assets/portraits/<id>_<expression>.png (800 x 760, sized by DATE_SCALE, placed by DATE_Y)
// 3. foreground  assets/backgrounds/table.png (optional, drawn over the date)
// dates with no pictures at all get a plain silhouette

const PIXEL_ART = false;   // true for pixel art, so it scales up crisp instead of blurry
const DATE_SCALE = 0.82;   // how big the date is (1 = full 800 x 760). smaller = further away
const DATE_Y = 400;        // how high the date sits: where their middle is in the 800-tall scene (400 = middle, bigger = lower)
const EXPRESSIONS = ["neutral", "happy", "sus", "reveal", "profile"];
const images = {};         // every picture that loaded, like images["marilyn_neutral"]

// loads one picture. if the file isn't there, it just never shows up in images
function loadImage(name, src) {
  const img = new Image();
  img.onload = function () {
    images[name] = img;
  };
  img.src = src;
}

// starts loading every picture the game might use
function loadImages() {
  for (const date of DATES) {
    for (const expression of EXPRESSIONS) {
      loadImage(date.id + "_" + expression, "assets/portraits/" + date.id + "_" + expression + ".png");
    }
  }
  loadImage("restaurant", "assets/backgrounds/restaurant.png");
  loadImage("table", "assets/backgrounds/table.png");
}

// ui art
// when a file is in assets/ui, i add a class to the page (like "ui-button")
// and style.css swaps that part over to the art
const UI_ART = ["page_background", "logo", "app_logo", "phone_frame", "panel", "dialogue_box", "button", "button_primary", "button_danger", "notes_paper",
  "scene_frame", "suspicion_bar", "suspicion_fill", "course_dot", "course_dot_done", "course_dot_now",
  "tabs", "tab_active", "profile_card", "chip", "app_prev", "app_next", "sticky_note", "tape", "app_background", "result_frame", "scroll_thumb", "scroll_track",
  "cursor", "cursor_pointer", "room_spot", "icon_discover", "icon_discover_on", "icon_matches", "icon_matches_on",
  "matches_title", "match_row", "all_done", "avatar_frame", "avatar_frame_hunted", "avatar_frame_cleared", "avatar_frame_failed",
  "mark_hunted", "mark_cleared", "mark_failed", "new_dot", "app_bar"];

// the page stays hidden (class "loading") until all the ui art is in, so nobody sees the plain look first.
// after 4 seconds it shows up anyway, just in case the internet is slow
function loadUiArt() {
  let waiting = UI_ART.length;
  function oneDone() {
    waiting--;
    if (waiting === 0) showPage();
  }
  for (const name of UI_ART) {
    const img = new Image();
    img.onload = function () {
      document.body.classList.add("ui-" + name);
      oneDone();
    };
    img.onerror = oneDone;   // a file i haven't drawn yet still counts as done
    img.src = "assets/ui/" + name + ".png";
  }
  setTimeout(showPage, 4000);
}

function showPage() {
  document.fonts.ready.then(function () {
    document.body.classList.remove("loading");
  });
}

// drawing helpers

// the picture for an expression, or their neutral one, or nothing if they have no art yet
function portraitImage(date, expression) {
  if (images[date.id + "_" + expression]) return images[date.id + "_" + expression];
  if (images[date.id + "_neutral"]) return images[date.id + "_neutral"];
  return null;
}

// fits a picture in a box without stretching it, sitting on the bottom
function drawFitted(ctx, img, x, y, width, height) {
  const scale = Math.min(width / img.width, height / img.height);
  const w = img.width * scale;
  const h = img.height * scale;
  ctx.imageSmoothingEnabled = !PIXEL_ART;
  ctx.drawImage(img, x + (width - w) / 2, y + height - h, w, h);
}

// a plain dark silhouette for dates without art
function drawSilhouette(ctx, x, y, width, height) {
  ctx.fillStyle = "#0d0710";
  ctx.beginPath();
  ctx.arc(x + width / 2, y + height * 0.35, width * 0.15, 0, Math.PI * 2);   // head
  ctx.fill();
  ctx.fillRect(x + width * 0.2, y + height * 0.6, width * 0.6, height * 0.4); // body
}

// the date in a box: their picture, or a silhouette
function drawPerson(ctx, date, expression, x, y, width, height) {
  const img = portraitImage(date, expression);
  if (img) drawFitted(ctx, img, x, y, width, height);
  else drawSilhouette(ctx, x, y, width, height);
}

// the date scene
// shake and bob wiggle the date a little
function drawScene(date, expression, shake, bob) {
  const canvas = $("#scene-canvas");
  const ctx = canvas.getContext("2d");

  // background
  ctx.fillStyle = "#2c1532";
  ctx.fillRect(0, 0, 1600, 800);
  if (images.restaurant) drawFitted(ctx, images.restaurant, 0, 0, 1600, 800);

  // the date, centered left to right with their middle at DATE_Y
  const shakeX = (Math.random() * 2 - 1) * shake;
  const shakeY = (Math.random() * 2 - 1) * shake;
  const width = 800 * DATE_SCALE;
  const height = 760 * DATE_SCALE;
  drawPerson(ctx, date, expression, 800 - width / 2 + shakeX, DATE_Y - height / 2 + shakeY + bob, width, height);

  // foreground
  if (images.table) drawFitted(ctx, images.table, 0, 0, 1600, 800);
}

// profile photo and result picture

// the photo on the dating app (their _profile picture if they have one)
function drawProfilePhoto(date) {
  const canvas = $("#card-canvas");
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#3b2346";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  if (images[date.id + "_profile"]) drawFitted(ctx, images[date.id + "_profile"], 0, 0, canvas.width, canvas.height);
  else drawPerson(ctx, date, "neutral", 0, 0, canvas.width, canvas.height);
}

// the big picture on the result screen
function drawResultPhoto(date, expression, background) {
  const canvas = $("#result-canvas");
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  drawPerson(ctx, date, expression, 0, 40, canvas.width, canvas.height - 40);
}
