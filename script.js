// Game State Management
const gameState = {
    players: [],
    currentPlayerIndex: 0,
    scores: {},
    gameStarted: false
};

// DOM Elements
const userSection = document.getElementById('user-section');
const gameSection = document.getElementById('game-section');
const playerNameInput = document.getElementById('player-name');
const addPlayerButton = document.getElementById('add-player');
const playerList = document.getElementById('player-list');
const startGameButton = document.getElementById('start-game');
const currentPlayerName = document.getElementById('current-player-name');
const refreshScoresButton = document.getElementById('refresh-scores');
const switchPlayerButton = document.getElementById('switch-player');
const scoresDisplay = document.getElementById('scores');
const choices = document.querySelectorAll('.choice');
const playerChoiceDisplay = document.getElementById('player-choice-display');
const computerChoiceDisplay = document.getElementById('computer-choice-display');
const resultText = document.getElementById('result-text');
const playAgainBtn = document.getElementById('play-again');

const choiceEmojis = {
    'rock': '✊',
    'paper': '✋',
    'scissor': '✌️'
};

// Initialize game
function init() {
    loadGameState();
    updateUI();
    playAgainBtn.style.display = 'none';
}

// Local Storage Functions
function saveGameState() {
    localStorage.setItem('rpsGameState', JSON.stringify(gameState));
}

function loadGameState() {
    const savedState = localStorage.getItem('rpsGameState');
    if (savedState) {
        Object.assign(gameState, JSON.parse(savedState));
        updatePlayerList();
        updateScoreboard();
    }
}

// Player Management
function addPlayer(name) {
    if (name && !gameState.players.includes(name)) {
        gameState.players.push(name);
        gameState.scores[name] = {
            wins: 0,
            losses: 0,
            ties: 0
        };
        saveGameState();
        updatePlayerList();
        updateScoreboard();
    }
}

function updatePlayerList() {
    playerList.innerHTML = '';
    gameState.players.forEach(player => {
        const playerItem = document.createElement('div');
        playerItem.className = 'player-item';
        playerItem.innerHTML = `
            <span>${player}</span>
            <button class="remove-player" onclick="removePlayer('${player}')">
                <i class="fas fa-times"></i>
            </button>
        `;
        playerList.appendChild(playerItem);
    });
    startGameButton.style.display = gameState.players.length > 0 ? 'block' : 'none';
}

function removePlayer(name) {
    const index = gameState.players.indexOf(name);
    if (index > -1) {
        gameState.players.splice(index, 1);
        delete gameState.scores[name];
        saveGameState();
        updatePlayerList();
        updateScoreboard();
    }
}

// Game Functions
function startGame() {
    gameState.gameStarted = true;
    userSection.style.display = 'none';
    gameSection.style.display = 'block';
    updateCurrentPlayer();
}

function updateCurrentPlayer() {
    currentPlayerName.textContent = gameState.players[gameState.currentPlayerIndex];
}

function switchPlayer() {
    gameState.currentPlayerIndex = (gameState.currentPlayerIndex + 1) % gameState.players.length;
    updateCurrentPlayer();
    resetRound();
}

function updateScoreboard() {
    scoresDisplay.innerHTML = '';
    Object.entries(gameState.scores).forEach(([player, score]) => {
        const scoreItem = document.createElement('div');
        scoreItem.className = 'score-item';
        scoreItem.innerHTML = `
            <span>${player}</span>
            <span>Wins: ${score.wins} | Losses: ${score.losses} | Ties: ${score.ties}</span>
        `;
        scoresDisplay.appendChild(scoreItem);
    });
}

function resetScores() {
    gameState.players.forEach(player => {
        gameState.scores[player] = {
            wins: 0,
            losses: 0,
            ties: 0
        };
    });
    saveGameState();
    updateScoreboard();
}

function getComputerChoice() {
    const choices = ['rock', 'paper', 'scissor'];
    return choices[Math.floor(Math.random() * 3)];
}

function determineWinner(playerChoice, computerChoice) {
    if (playerChoice === computerChoice) {
        return "tie";
    }
    
    if (
        (playerChoice === "rock" && computerChoice === "scissor") || 
        (playerChoice === "paper" && computerChoice === "rock") || 
        (playerChoice === "scissor" && computerChoice === "paper")
    ) {
        return "win";
    }
    
    return "lose";
}

function updateScore(result) {
    const currentPlayer = gameState.players[gameState.currentPlayerIndex];
    const playerScore = gameState.scores[currentPlayer];
    
    switch(result) {
        case "win":
            playerScore.wins++;
            break;
        case "lose":
            playerScore.losses++;
            break;
        case "tie":
            playerScore.ties++;
            break;
    }
    
    saveGameState();
    updateScoreboard();
}

function updateDisplay(playerChoice, computerChoice, result) {
    playerChoiceDisplay.textContent = choiceEmojis[playerChoice];
    computerChoiceDisplay.textContent = choiceEmojis[computerChoice];
    
    const resultDiv = document.querySelector('.result');
    resultDiv.className = 'result'; // Reset classes
    
    const messages = {
        win: [
            "Victory! 🎉 You're Unstoppable!",
            "Amazing Win! 🌟",
            "You're the Champion! 👑",
            "Brilliant Move! 🏆"
        ],
        lose: [
            "Better Luck Next Time! 🎲",
            "Don't Give Up! 💪",
            "Almost Had It! 🎯",
            "Keep Fighting! ⚔️"
        ],
        tie: [
            "It's a Draw! 🤝",
            "Great Minds Think Alike! 🧠",
            "Perfectly Balanced! ⚖️",
            "Neck and Neck! 🎭"
        ]
    };
    
    const randomMessage = messages[result][Math.floor(Math.random() * messages[result].length)];
    resultText.textContent = randomMessage;
    resultDiv.classList.add(result);
    
    playAgainBtn.style.display = 'block';
    choices.forEach(button => button.disabled = true);
}

function resetRound() {
    playerChoiceDisplay.textContent = '?';
    computerChoiceDisplay.textContent = '?';
    resultText.textContent = 'Choose your move!';
    const resultDiv = document.querySelector('.result');
    resultDiv.className = 'result'; // Reset classes
    playAgainBtn.style.display = 'none';
    choices.forEach(button => button.disabled = false);
}

// Event Listeners
addPlayerButton.addEventListener('click', () => {
    const name = playerNameInput.value.trim();
    if (name) {
        addPlayer(name);
        playerNameInput.value = '';
    }
});

playerNameInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const name = playerNameInput.value.trim();
        if (name) {
            addPlayer(name);
            playerNameInput.value = '';
        }
    }
});

startGameButton.addEventListener('click', startGame);
refreshScoresButton.addEventListener('click', resetScores);
switchPlayerButton.addEventListener('click', switchPlayer);

choices.forEach(button => {
    button.addEventListener('click', () => {
        const playerChoice = button.dataset.choice;
        const computerChoice = getComputerChoice();
        const result = determineWinner(playerChoice, computerChoice);
        updateScore(result);
        updateDisplay(playerChoice, computerChoice, result);
    });
});

playAgainBtn.addEventListener('click', resetRound);

// Initialize the game
init(); 