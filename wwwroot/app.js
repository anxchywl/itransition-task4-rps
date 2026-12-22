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
        const response = await request("api/rounds", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(moves)
        });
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

element("again").onclick = startRound;
startRound();
