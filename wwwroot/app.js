const element = id => document.getElementById(id);
const resultTexts = { Win: "You win", Lose: "You lose", Draw: "Draw" };

let moves = ["Rock", "Paper", "Scissors"];
let round;

async function request(url, options) {
    const response = await fetch(url, options);
    if (!response.ok)
        throw new Error(`${url} returned ${response.status}`);
    return response;
}

const postJson = (url, body) => request(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
});

function hideCard(card) {
    card.textContent = "?";
    card.className = "move-card hidden-move";
}

function revealCard(card, index, isWinner) {
    card.textContent = moves[index];
    card.className = "move-card";
    card.classList.toggle("winner", isWinner);
}

function renderMoves() {
    const cards = moves.map((move, index) => {
        const card = document.createElement("button");
        card.className = "move-card";
        card.textContent = move;
        card.onclick = () => play(index);
        return card;
    });
    element("moves").replaceChildren(...cards);
}

function showStage(isFinished) {
    element("moves").classList.toggle("d-none", isFinished);
    element("again").classList.toggle("d-none", !isFinished);
    element("proof").classList.toggle("d-none", !isFinished);
}

function showError() {
    element("status").textContent = "Connection lost";
    element("moves").classList.add("d-none");
    element("again").classList.remove("d-none");
}

async function startRound() {
    try {
        const response = await postJson("api/rounds", moves);
        round = await response.json();
        hideCard(element("player-card"));
        hideCard(element("computer-card"));
        element("status").textContent = "Pick your move";
        element("hmac").textContent = round.hmac;
        renderMoves();
        showStage(false);
    } catch {
        showError();
    }
}

async function play(index) {
    element("moves").classList.add("d-none");
    try {
        const response = await request(`api/rounds/${round.id}/moves/${index}`, { method: "POST" });
        const { computerMove, key, result } = await response.json();
        revealCard(element("player-card"), index, result === "Win");
        revealCard(element("computer-card"), computerMove, result === "Lose");
        element("status").textContent = resultTexts[result];
        showProof(key, moves[computerMove]);
        showStage(true);
    } catch {
        showError();
    }
}

function showProof(key, message) {
    element("key").textContent = key;
    element("message").textContent = message;
    // cyberchef reads its input from the link as base64 of utf8 bytes
    const input = btoa(String.fromCharCode(...new TextEncoder().encode(message)));
    const recipe = `HMAC({'option':'UTF8','string':'${key}'},'SHA256')`;
    element("check").href = `https://gchq.github.io/CyberChef/#recipe=${encodeURIComponent(recipe)}&input=${encodeURIComponent(input)}`;
}

const listedNames = () => [...element("move-list").querySelectorAll("input")].map(input => input.value.trim());

function findProblem(names) {
    if (names.length < 3 || names.length % 2 === 0)
        return "Use an odd number of moves, at least 3";
    if (names.includes(""))
        return "Every move needs a name";
    if (new Set(names.map(name => name.toLowerCase())).size < names.length)
        return "Names must be different";
    return "";
}

function checkSettings() {
    const names = listedNames();
    const problem = findProblem(names);
    element("problem").textContent = problem;
    element("save").disabled = problem !== "";
    const half = Math.floor(names.length / 2);
    element("rule").textContent = problem ? "" :
        `The list is a circle. Each move beats ${half} above it and loses to ${half} below it. Drag to reorder.`;
}

function addRow(name) {
    const row = element("move-row").content.cloneNode(true).firstElementChild;
    row.querySelector("input").value = name;
    row.querySelector("button").onclick = () => {
        row.remove();
        checkSettings();
    };
    element("move-list").append(row);
    checkSettings();
}

async function addRandomMove() {
    const usedNames = listedNames();
    let name;
    do {
        name = await (await request("api/names/random")).text();
    } while (usedNames.includes(name));
    addRow(name);
}

function openSettings() {
    element("move-list").replaceChildren();
    moves.forEach(addRow);
}

function saveSettings(event) {
    event.preventDefault();
    moves = listedNames();
    bootstrap.Modal.getInstance(element("settings")).hide();
    startRound();
}

function addMessage(text, isOwn) {
    const message = document.createElement("p");
    message.className = "chat-message";
    message.classList.toggle("own", isOwn);
    message.textContent = text;
    element("chat").append(message);
    message.scrollIntoView();
    return message;
}

async function askBot(event) {
    event.preventDefault();
    const text = element("question").value.trim();
    if (!text)
        return;
    element("question").value = "";
    element("ask").disabled = true;
    addMessage(text, true);
    const answer = addMessage("Thinking", false);
    try {
        answer.textContent = await (await postJson("api/questions", { moves, text })).text();
    } catch {
        answer.textContent = "The help bot is not available now, try again later";
    }
    answer.scrollIntoView();
    element("ask").disabled = false;
}

new Sortable(element("move-list"), { handle: ".drag-handle", animation: 150 });
element("settings").addEventListener("show.bs.modal", openSettings);
element("settings-form").addEventListener("input", checkSettings);
element("settings-form").addEventListener("submit", saveSettings);
element("question-form").addEventListener("submit", askBot);
element("add").onclick = addRandomMove;
element("again").onclick = startRound;
startRound();
