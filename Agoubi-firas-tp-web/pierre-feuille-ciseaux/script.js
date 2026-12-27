const choices = ["pierre", "feuille", "ciseaux"];
const choiceLabels = {
  pierre: "Pierre",
  feuille: "Feuille",
  ciseaux: "Ciseaux",
};
const winningChoices = {
  pierre: "ciseaux",
  feuille: "pierre",
  ciseaux: "feuille",
};
const winningScore = 5;

const playerScoreElement = document.getElementById("player-score");
const computerScoreElement = document.getElementById("computer-score");
const statusMessageElement = document.getElementById("status-message");
const roundDetailsElement = document.getElementById("round-details");
const playerChoiceElement = document.getElementById("player-choice");
const computerChoiceElement = document.getElementById("computer-choice");
const roundOutcomeElement = document.getElementById("round-outcome");
const historyListElement = document.getElementById("history-list");
const historyEmptyElement = document.getElementById("history-empty");
const choiceButtons = document.querySelectorAll("[data-choice]");
const resetButton = document.getElementById("reset-button");

let playerScore = 0;
let computerScore = 0;
let roundNumber = 0;
let gameFinished = false;

function determineWinner(playerChoice, computerChoice) {
  if (playerChoice === computerChoice) {
    return "Égalité";
  }

  return winningChoices[playerChoice] === computerChoice ? "Gagné" : "Perdu";
}

function updateScoreboard() {
  playerScoreElement.textContent = String(playerScore);
  computerScoreElement.textContent = String(computerScore);
}

function updateRoundDisplay(playerChoice, computerChoice, result) {
  playerChoiceElement.textContent = choiceLabels[playerChoice];
  computerChoiceElement.textContent = choiceLabels[computerChoice];
  roundOutcomeElement.textContent = result;
  roundDetailsElement.hidden = false;
}

function addHistoryEntry(playerChoice, computerChoice, result) {
  historyEmptyElement.hidden = true;

  const entry = document.createElement("li");
  const summary = document.createElement("strong");
  summary.textContent = `Manche ${roundNumber} — ${result}`;
  entry.append(summary, document.createElement("br"));
  entry.append(
    document.createTextNode(
      `Vous : ${choiceLabels[playerChoice]} · Ordinateur : ${choiceLabels[computerChoice]}`,
    ),
  );
  historyListElement.prepend(entry);
}

function finishGame() {
  gameFinished = true;
  choiceButtons.forEach((button) => {
    button.disabled = true;
  });

  const winner = playerScore === winningScore ? "Vous avez gagné la partie !" : "L’ordinateur a gagné la partie.";
  statusMessageElement.textContent = winner;
}

function playRound(playerChoice) {
  if (gameFinished || !choices.includes(playerChoice)) {
    return;
  }

  const computerChoice = choices[Math.floor(Math.random() * choices.length)];
  const result = determineWinner(playerChoice, computerChoice);
  roundNumber += 1;

  if (result === "Gagné") {
    playerScore += 1;
  } else if (result === "Perdu") {
    computerScore += 1;
  }

  updateScoreboard();
  updateRoundDisplay(playerChoice, computerChoice, result);
  addHistoryEntry(playerChoice, computerChoice, result);

  if (playerScore === winningScore || computerScore === winningScore) {
    finishGame();
  } else {
    statusMessageElement.textContent = result;
  }
}

function resetGame() {
  playerScore = 0;
  computerScore = 0;
  roundNumber = 0;
  gameFinished = false;

  updateScoreboard();
  statusMessageElement.textContent = "Choisissez Pierre, Feuille ou Ciseaux pour commencer.";
  playerChoiceElement.textContent = "—";
  computerChoiceElement.textContent = "—";
  roundOutcomeElement.textContent = "";
  roundDetailsElement.hidden = true;
  historyListElement.replaceChildren(historyEmptyElement);
  historyEmptyElement.hidden = false;
  choiceButtons.forEach((button) => {
    button.disabled = false;
  });
}

choiceButtons.forEach((button) => {
  button.addEventListener("click", () => {
    playRound(button.dataset.choice);
  });
});

resetButton.addEventListener("click", resetGame);
