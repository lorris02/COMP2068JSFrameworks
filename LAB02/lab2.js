// 1. Import the prompt package 
const prompt = require('prompt');

// 2. Start the prompt
prompt.start();

// 3. Ask user to choose ROCK, PAPER, or SCISSORS
prompt.get(['userSelection'], function (err, result) {
    let userSelection = result.userSelection.toUpperCase();
    console.log("You picked: " + userSelection);


// 4. Generate a random number for  the computer's choice
let randomNumber = Math.random();

// 5. Convert that random number into ROCK, PAPER, or SCISSORS
let computerSelection;
if (randomNumber >= 0.00 && randomNumber <= 0.34) {
    computerSelection = "PAPER";
}
else if (randomNumber >= 0.35 && randomNumber <= 0.67) {
    computerSelection = "SCISSORS";
}
else {
    computerSelection = "ROCK";
}   

// 6. Display both the computers choice and the user's choice
console.log("User Selection: " + userSelection);
console.log("Computer Selection: " + computerSelection);

// 7.Compare choices and decide who wins 
if (userSelection === computerSelection) {
        console.log("It's a tie");
    }
    else if (
        (userSelection === "ROCK" && computerSelection === "SCISSORS") ||
        (userSelection === "PAPER" && computerSelection === "ROCK") ||
        (userSelection === "SCISSORS" && computerSelection === "PAPER")
    ) {
        console.log("User wins");
    }
    else {
        console.log("Computer wins");
    }

});