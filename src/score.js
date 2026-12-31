// Score tracking, kept outside the Phaser scenes so that the score
// survives scene restarts (i.e. when advancing to the next Stage).
// A full game restart resets the score (see resetScore).

let score = 0;

// Returns the current score.
export function getScore() {
  return score;
}

// Adds points to the score and returns the new total.
export function addScore(points) {
  score += points;
  return score;
}

// Resets the score to 0.
export function resetScore() {
  score = 0;
}
