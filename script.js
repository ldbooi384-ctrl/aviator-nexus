
/* ==========================================
   NEXORA AI 3.0
   AVIATOR ANALYSIS ENGINE
   ========================================== */

const Nexora = {
    version: "3.0",

    history: [],
    maxHistory: 100,

    addRound(value) {
        const multiplier = Number(value);

        if (!Number.isFinite(multiplier) || multiplier < 1) {
            return { success: false, message: "Enter a valid multiplier (1.00 or higher)." };
        }

        this.history.unshift(Number(multiplier.toFixed(2)));

        if (this.history.length > this.maxHistory) {
            this.history.pop();
        }

        this.updateDashboard();

        return { success: true };
    },

    analyze() {
        const data = this.history;

        if (data.length < 5) {
            return {
                ready: false,
                message: "Enter at least 5 rounds to begin analysis."
            };
        }

        const average = data.reduce((a, b) => a + b, 0) / data.length;

        const lowRounds = data.filter(x => x < 2).length;
        const mediumRounds = data.filter(x => x >= 2 && x < 5).length;
        const highRounds = data.filter(x => x >= 5).length;

        const lowPercent = (lowRounds / data.length) * 100;
        const mediumPercent = (mediumRounds / data.length) * 100;
        const highPercent = (highRounds / data.length) * 100;

        const recent = data.slice(0, 10);
        const recentAverage = recent.reduce((a, b) => a + b, 0) / recent.length;

        let trend = "NEUTRAL";

        if (recentAverage > average * 1.15) {
            trend = "HIGHER RECENT RESULTS";
        } else if (recentAverage < average * 0.85) {
            trend = "LOWER RECENT RESULTS";
        }

        // Descriptive historical cash-out benchmark.
        // This is NOT a prediction of the next round.
        const sorted = [...data].sort((a, b) => a - b);
        const index = Math.floor((sorted.length - 1) * 0.25);
        const benchmark = Math.max(1.10, Math.min(2.00, sorted[index]));

        const confidence = Math.min(
            95,
            Math.round((data.length / this.maxHistory) * 100)
        );

        return {
            ready: true,
            total: data.length,
            average: average.toFixed(2),
            recentAverage: recentAverage.toFixed(2),
            lowPercent: lowPercent.toFixed(1),
            mediumPercent: mediumPercent.toFixed(1),
            highPercent: highPercent.toFixed(1),
            trend,
            benchmark: benchmark.toFixed(2),
            confidence
        };
    },

    updateDashboard() {
        const result = this.analyze();

        this.setText("totalRounds", this.history.length);

        if (!result.ready) {
            this.setText("trend", "COLLECTING DATA");
            this.setText("signal", result.message);
            this.setText("cashout", "--");
            this.setText("average", "--");
            this.setText("confidence", "--");
            this.setText("lowPercent", "--");
            this.setText("mediumPercent", "--");
            this.setText("highPercent", "--");
            this.renderHistory();
            return;
        }

        this.setText("trend", result.trend);
        this.setText("signal", "HISTORICAL ANALYSIS READY");
        this.setText("cashout", result.benchmark + "x");
        this.setText("average", result.average + "x");
        this.setText("confidence", result.confidence + "%");
        this.setText("lowPercent", result.lowPercent + "%");
        this.setText("mediumPercent", result.mediumPercent + "%");
        this.setText("highPercent", result.highPercent + "%");

        this.renderHistory();
    },

    setText(id, value) {
        const element = document.getElementById(id);
        if (element) element.textContent = value;
    },

    renderHistory() {
        const container = document.getElementById("history");

        if (!container) return;

        container.innerHTML = "";

        this.history.forEach((value) => {
            const item = document.createElement("span");

            item.className = "history-item";
            item.textContent = value.toFixed(2) + "x";

            if (value < 2) {
                item.classList.add("low");
            } else if (value < 5) {
                item.classList.add("medium");
            } else {
                item.classList.add("high");
            }

            container.appendChild(item);
        });
    },

    clearHistory() {
        this.history = [];
        this.updateDashboard();
    }
};


/* ==========================================
   USER INTERFACE CONNECTIONS
   ========================================== */

document.addEventListener("DOMContentLoaded", () => {

    const input = document.getElementById("multiplierInput");
    const addButton = document.getElementById("addRound");
    const analyzeButton = document.getElementById("analyzeButton");
    const clearButton = document.getElementById("clearHistory");

    if (addButton && input) {
        addButton.addEventListener("click", () => {
            const result = Nexora.addRound(input.value);

            if (!result.success) {
                alert(result.message);
                return;
            }

            input.value = "";
            input.focus();
        });
    }

    if (input) {
        input.addEventListener("keydown", (event) => {
            if (event.key === "Enter" && addButton) {
                addButton.click();
            }
        });
    }

    if (analyzeButton) {
        analyzeButton.addEventListener("click", () => {
            Nexora.updateDashboard();
        });
    }

    if (clearButton) {
        clearButton.addEventListener("click", () => {
            if (confirm("Clear all round history?")) {
                Nexora.clearHistory();
            }
        });
    }

    Nexora.updateDashboard();
});
