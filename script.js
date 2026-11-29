
/* =========================================
   NEXORA AI 3.0
   SCREENSHOT ANALYSIS ENGINE
   ========================================= */

const Nexora = {
    version: "3.0",
    history: [],
    maxHistory: 100,

    addRound(value) {
        const n = Number(String(value).replace(",", "."));

        if (!Number.isFinite(n) || n < 1) return false;

        this.history.unshift(Number(n.toFixed(2)));

        if (this.history.length > this.maxHistory) {
            this.history.pop();
        }

        return true;
    },

    analyze() {
        const data = this.history;

        if (data.length < 5) {
            return null;
        }

        const average =
            data.reduce((a, b) => a + b, 0) / data.length;

        const sorted = [...data].sort((a, b) => a - b);

        // Lower quartile of historical results.
        const benchmark = sorted[
            Math.floor((sorted.length - 1) * 0.25)
        ];

        const low = data.filter(x => x < 2).length;
        const medium = data.filter(x => x >= 2 && x < 5).length;
        const high = data.filter(x => x >= 5).length;

        const recent = data.slice(0, 10);
        const recentAverage =
            recent.reduce((a, b) => a + b, 0) / recent.length;

        let trend = "NEUTRAL";

        if (recentAverage > average * 1.15) {
            trend = "HIGHER RECENT RESULTS";
        } else if (recentAverage < average * 0.85) {
            trend = "LOWER RECENT RESULTS";
        }

        return {
            total: data.length,
            average: average.toFixed(2),
            benchmark: Math.max(1.10, Math.min(2, benchmark)).toFixed(2),
            low: (low / data.length * 100).toFixed(1),
            medium: (medium / data.length * 100).toFixed(1),
            high: (high / data.length * 100).toFixed(1),
            trend,
            confidence: Math.round(
                Math.min(95, data.length / this.maxHistory * 100)
            )
        };
    },

    updateDashboard() {
        const result = this.analyze();

        const set = (id, value) => {
            const el = document.getElementById(id);
            if (el) el.textContent = value;
        };

        set("totalRounds", this.history.length);

        if (!result) {
            set("signal", "Enter at least 5 rounds");
            set("cashout", "--");
            set("average", "--");
            set("trend", "COLLECTING DATA");
            set("confidence", "--");
            set("lowPercent", "--");
            set("mediumPercent", "--");
            set("highPercent", "--");
        } else {
            set("signal", "HISTORICAL ANALYSIS READY");
            set("cashout", result.benchmark + "x");
            set("average", result.average + "x");
            set("trend", result.trend);
            set("confidence", result.confidence + "%");
            set("lowPercent", result.low + "%");
            set("mediumPercent", result.medium + "%");
            set("highPercent", result.high + "%");
        }

        const history = document.getElementById("history");

        if (history) {
            history.replaceChildren();

            this.history.forEach(value => {
                const item = document.createElement("span");
                item.textContent = value.toFixed(2) + "x";
                item.className = "history-item";
                history.appendChild(item);
            });
        }
    },

    clearHistory() {
        this.history = [];
        this.updateDashboard();
    }
};


/* =========================================
   SCREENSHOT OCR
   ========================================= */

function loadOCR() {
    return new Promise((resolve, reject) => {
        if (window.Tesseract) {
            resolve();
            return;
        }

        const script = document.createElement("script");

        script.src =
            "https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js";

        script.onload = resolve;
        script.onerror = () => reject(
            new Error("OCR library could not load. Check your internet connection.")
        );

        document.head.appendChild(script);
    });
}


/* =========================================
   NEXORA SCREENSHOT DASHBOARD
   ========================================= */

function createNexoraInterface() {
    if (document.getElementById("nexoraScanner")) return;

    const style = document.createElement("style");

    style.textContent = `
        #nexoraScanner {
            max-width: 650px;
            margin: 20px auto;
            padding: 20px;
            background: #111827;
            color: white;
            border-radius: 16px;
            font-family: Arial, sans-serif;
        }

        #nexoraScanner h2 {
            margin-top: 0;
            color: #38bdf8;
        }

        #nexoraScanner button,
        #nexoraScanner input,
        #nexoraScanner textarea {
            box-sizing: border-box;
            width: 100%;
            margin: 8px 0;
            padding: 12px;
            border-radius: 8px;
        }

        #nexoraScanner button {
            border: none;
            background: #0284c7;
            color: white;
            font-weight: bold;
            cursor: pointer;
        }

        #nexoraScanner textarea {
            min-height: 110px;
            background: #1f2937;
            color: white;
            border: 1px solid #475569;
        }

        #nexoraStatus {
            color: #7dd3fc;
            font-size: 14px;
            margin: 12px 0;
        }

        #nexoraResults {
            line-height: 1.8;
            overflow-wrap: anywhere;
        }

        #nexoraScanner .note {
            color: #cbd5e1;
            font-size: 13px;
        }
    `;

    document.head.appendChild(style);

    const panel = document.createElement("section");
    panel.id = "nexoraScanner";

    panel.innerHTML = `
        <h2>🚀 NEXORA AI 3.0</h2>
        <p>AVIATOR SCREENSHOT ANALYZER</p>

        <p class="note">
            Upload a screenshot of your previous Aviator rounds.
        </p>

        <input
            id="nexoraImage"
            type="file"
            accept="image/*"
        >

        <button id="nexoraScan">
            SCAN SCREENSHOT
        </button>

        <div id="nexoraStatus">
            Waiting for screenshot...
        </div>

        <h3>Detected multipliers</h3>

        <p class="note">
            Check and correct the numbers before importing.
            Keep the order shown in the screenshot.
        </p>

        <textarea
            id="nexoraDetected"
            placeholder="Detected multipliers will appear here..."
        ></textarea>

        <button id="nexoraImport">
            IMPORT ROUNDS
        </button>

        <button id="nexoraAnalyze">
            ANALYZE HISTORY
        </button>

        <button id="nexoraClear">
            CLEAR HISTORY
        </button>

        <hr>

        <div id="nexoraResults">
            <p>Rounds: <strong id="nxTotal">0</strong></p>
            <p>Trend: <strong id="nxTrend">Waiting</strong></p>
            <p>Average: <strong id="nxAverage">--</strong></p>
            <p>Suggested historical benchmark:
                <strong id="nxCashout">--</strong>
            </p>
            <p>Low rounds: <strong id="nxLow">--</strong></p>
            <p>Medium rounds: <strong id="nxMedium">--</strong></p>
            <p>High rounds: <strong id="nxHigh">--</strong></p>
            <p>Data coverage: <strong id="nxConfidence">--</strong></p>
        </div>

        <p class="note">
            Historical statistics only. No result or cash-out
            multiplier is guaranteed for the next round.
        </p>
    `;

    document.body.prepend(panel);

    const status = document.getElementById("nexoraStatus");

    document.getElementById("nexoraScan").onclick =
        async function () {
            const file =
                document.getElementById("nexoraImage").files[0];

            if (!file) {
                status.textContent = "Please select a screenshot first.";
                return;
            }

            if (!file.type.startsWith("image/")) {
                status.textContent = "Please select a valid image.";
                return;
            }

            status.textContent = "Loading image recognition...";

            try {
                await loadOCR();

                status.textContent =
                    "Scanning screenshot. Please wait...";

                const result = await Tesseract.recognize(
                    file,
                    "eng",
                    {
                        logger: message => {
                            if (message.status === "recognizing text") {
                                status.textContent =
                                    "Scanning: " +
                                    Math.round(message.progress * 100) +
                                    "%";
                            }
                        }
                    }
                );

                const text = result.data.text;

                // Read numbers followed by x, as displayed
                // in typical Aviator multiplier histories.
                const matches = [
                    ...text.matchAll(
                        /(\d{1,5}(?:[.,]\d{1,2})?)\s*[xX×]/g
                    )
                ];

                const values = matches.map(match =>
                    Number(match[1].replace(",", "."))
                ).filter(value =>
                    Number.isFinite(value) && value >= 1
                );

                const unique = values;

                document.getElementById("nexoraDetected").value =
                    unique.map(x => x.toFixed(2)).join(", ");

                status.textContent =
                    unique.length +
                    " possible multipliers detected. Check them before importing.";

                if (unique.length === 0) {
                    status.textContent =
                        "No multipliers detected. Try a clearer screenshot.";
                }

            } catch (error) {
                status.textContent = error.message;
            }
        };


    document.getElementById("nexoraImport").onclick =
        function () {
            const raw =
                document.getElementById("nexoraDetected").value;

            const values = raw.split(/[\s,;]+/)
                .map(x => Number(x.replace(",", ".")))
                .filter(x => Number.isFinite(x) && x >= 1);

            if (values.length === 0) {
                status.textContent =
                    "No valid multipliers to import.";
                return;
            }

            // Preserve the displayed order, newest first.
            values.reverse().forEach(value => {
                Nexora.addRound(value);
            });

            status.textContent =
                values.length + " rounds imported successfully.";

            updateNexoraResults();
        };


    document.getElementById("nexoraAnalyze").onclick =
        updateNexoraResults;


    document.getElementById("nexoraClear").onclick =
        function () {
            if (confirm("Clear all imported rounds?")) {
                Nexora.clearHistory();
                updateNexoraResults();

                status.textContent = "History cleared.";
            }
        };
}


function updateNexoraResults() {
    Nexora.updateDashboard();

    const result = Nexora.analyze();

    const set = (id, value) => {
        document.getElementById(id).textContent = value;
    };

    set("nxTotal", Nexora.history.length);

    if (!result) {
        set("nxTrend", "Collecting data");
        set("nxAverage", "--");
        set("nxCashout", "--");
        set("nxLow", "--");
        set("nxMedium", "--");
        set("nxHigh", "--");
        set("nxConfidence", "--");
        return;
    }

    set("nxTrend", result.trend);
    set("nxAverage", result.average + "x");
    set("nxCashout", result.benchmark + "x");
    set("nxLow", result.low + "%");
    set("nxMedium", result.medium + "%");
    set("nxHigh", result.high + "%");
    set("nxConfidence", result.confidence + "%");
}


/* =========================================
   START APPLICATION
   ========================================= */

function startNexora() {
    createNexoraInterface();
    updateNexoraResults();

    const oldAdd = document.getElementById("addRound");
    const oldInput = document.getElementById("multiplierInput");

    if (oldAdd && oldInput) {
        oldAdd.addEventListener("click", () => {
            const success = Nexora.addRound(oldInput.value);

            if (success) {
                oldInput.value = "";
                updateNexoraResults();
            }
        });
    }

    const oldClear = document.getElementById("clearHistory");

    if (oldClear) {
        oldClear.addEventListener("click", () => {
            Nexora.clearHistory();
            updateNexoraResults();
        });
    }
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", startNexora);
} else {
    startNexora();
}
