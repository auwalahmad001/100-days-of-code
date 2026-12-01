// Secret number between 1 and 20
let secret = 14;
let maxTries = 5;
let won = false;

alert("Welcome to CLI Number Guess!\nGuess a number from 1 to 20. You have " + maxTries + " tries.");
console.log("=== New Game Started (1-20) ===");

// Outer loop lets the player replay if they choose "yes"
while (true) {
  won = false;

  // Inner loop counts attempts from 1 to maxTries
  for (let attempt = 1; attempt <= maxTries; attempt++) {
    let rawInput = prompt("Attempt " + attempt + " of " + maxTries + " — Enter a number (1-20) or 'quit':");

    // Handle Cancel or typing "quit"
    if (rawInput === null || rawInput.toLowerCase() === "quit") {
      alert("Game stopped. The secret number was " + secret + ".");
      console.log("Player quit on attempt " + attempt);
      break;
    }

    let guess = Number(rawInput);

    // Validate number range using conditionals
    if (isNaN(guess) || guess < 1 || guess > 20) {
      alert("Invalid input! Please enter a number between 1 and 20.");
      console.log("Attempt " + attempt + ": invalid input -> " + rawInput);
      attempt--; // Do not waste a try on invalid input
      continue;  // Jump to next loop iteration
    }

    // Compare guess with secret number
    if (guess === secret) {
      alert("Correct! You guessed " + secret + " on attempt " + attempt + "!");
      console.log("Attempt " + attempt + ": " + guess + " (WIN)");
      won = true;
      break; // Exit the guessing loop early on win
    } else if (guess < secret) {
      alert("Too low!");
      console.log("Attempt " + attempt + ": " + guess + " (Too low)");
    } else {
      alert("Too high!");
      console.log("Attempt " + attempt + ": " + guess + " (Too high)");
    }
  }

  if (!won) {
    alert("Out of tries! The secret number was " + secret + ".");
    console.log("Game over. Secret was " + secret);
  }

  // Ask to play again using control flow
  let playAgain = prompt("Play again? Type 'yes' to continue or anything else to exit:");
  if (playAgain === null || playAgain.toLowerCase() !== "yes") {
    alert("Thanks for playing!");
    console.log("=== Session Ended ===");
    break; // Exit the outer while loop
  }

  // Cycle the secret number to a new value (1-20) without Math or arrays
  secret = secret + 5;
  if (secret > 20) {
    secret = secret - 20;
  }
  console.log("=== Next Round Started ===");
}
