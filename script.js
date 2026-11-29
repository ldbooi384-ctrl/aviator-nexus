
const input = document.getElementById("multiplier");
const addButton = document.getElementById("addRound");
const clearButton = document.getElementById("clearRounds");

const totalDisplay = document.getElementById("total");
const averageDisplay = document.getElementById("average");
const highestDisplay = document.getElementById("highest");
const historyDisplay = document.getElementById("history");
const analysisDisplay = document.getElementById("analysis");
const messageDisplay = document.getElementById("message");

const STORAGE_KEY = "aviator-nexus-rounds-v2";

function loadRounds() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved)
      ? saved.filter(value =>
          typeof value === "number" &&
          Number.isFinite(value) &&
          value >= 1
        )
      : [];
  } catch {
    return [];
  }
}

let rounds = loadRounds();

function saveRounds() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(rounds));
}

function addRound() {
  const value = Number(input.value);

  if (!input.value || !Number.isFinite(value) || value < 1) {
    messageDisplay.textContent =
      "Enter a valid multiplier of at least 1.00x.";
    messageDisplay.style.color = "#ff7272";
    return;
  }

  rounds.unshift(Number(value.toFixed(2)));

  saveRounds();
  input.value = "";

  messageDisplay.textContent = "Round successfully saved.";
  messageDisplay.style.color = "#56e6a0";

  updateDashboard();
}

function updateDashboard() {
  const total = rounds.length;

  totalDisplay.textContent = total;

  if (total === 0) {
    averageDisplay.textContent = "0.00x";
    highestDisplay.textContent = "0.00x";
    historyDisplay.textContent = "No rounds entered yet.";
    analysisDisplay.textContent =
      "Enter completed rounds to begin statistical analysis.";
    return;
  }

  const average =
    rounds.reduce((sum, value) => sum + value, 0) / total;

  const highest = Math.max(...rounds);

  averageDisplay.textContent = average.toFixed(2) + "x";
  highestDisplay.textContent = highest.toFixed(2) + "x";

  historyDisplay.replaceChildren();

  rounds.slice(0, 100).forEach(value => {
    const item = document.createElement("span");
    item.className = "round";
    item.textContent = value.toFixed(2) + "x";
    historyDisplay.appendChild(item);
  });

  const lowRounds = rounds.filter(value => value < 2).length;
  const highRounds = rounds.filter(value => value >= 2).length;

  const lowPercentage = (lowRounds / total) * 100;
  const highPercentage = (highRounds / total) * 100;

  analysisDisplay.textContent =
    `Recorded ${total} rounds. ` +
    `${lowPercentage.toFixed(1)}% were below 2.00x, ` +
    `${highPercentage.toFixed(1)}% were 2.00x or higher. ` +
    `Past results cannot predict future rounds.`;
}

function clearHistory() {
  if (!confirm("Clear all saved round history?")) return;

  rounds = [];
  saveRounds();

  messageDisplay.textContent = "History cleared.";
  messageDisplay.style.color = "#56e6a0";

  updateDashboard();
}

addButton.addEventListener("click", addRound);
clearButton.addEventListener("click", clearHistory);

input.addEventListener("keydown", event => {
  if (event.key === "Enter") addRound();
});

updateDashboard();
