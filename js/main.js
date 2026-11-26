// start
// loads everything and shows the title screen. this file goes last so everything else is ready

loadImages();
loadUiArt();
loadSounds();
showScreen("title");
requestAnimationFrame(drawFrame);
