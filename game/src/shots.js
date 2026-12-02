// Lantern Ascent v4 — staging scenes for screenshots.
// One clear job: read ?shot=title|play|storm|over from the page's URL and
// ask the game to stage that scene, so a screenshot is a real render of the
// game's own code. The game itself never reads the URL.

export function applyShot(game) {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (!shot) return false;
  return game.stageShot(shot);
}
