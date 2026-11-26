// helpers
// little tools i use in every other file

// finds one thing on the page, like $("#start")
function $(selector) {
  return document.querySelector(selector);
}

// makes a new element with an optional class and text
function make(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

// waits a bit before moving on, like: await sleep(500)
function sleep(ms) {
  return new Promise(function (resolve) {
    setTimeout(resolve, ms);
  });
}

// keeps a number between a min and a max
function clamp(value, min, max) {
  if (value < min) return min;
  if (value > max) return max;
  return value;
}

// true if the player asked their device for less motion, so i skip the shaking and bobbing
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
