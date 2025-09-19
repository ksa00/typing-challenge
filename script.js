// --- Element References (Defined once, reliably) ---
const welcomeScreen = document.getElementById('welcome-screen');
const startButton = document.getElementById('start-button');
const usernameInput = document.getElementById('username-input');
const mainContainer = document.getElementById('test-container');
const resultsScreen = document.getElementById('results-screen');

const timerElement = document.getElementById('timer');
const textDisplayContainer = document.getElementById('text-display-container');
const textDisplayElement = document.getElementById('text-display');
const userInputElement = document.getElementById('user-input');
const resetButton = document.getElementById('reset-button');
const liveWpmElement = document.getElementById('live-wpm');
const playerGreetingElement = document.getElementById('player-greeting');

// Results screen elements
const finalWpmElement = document.getElementById('final-wpm');
const accuracyStatElement = document.getElementById('accuracy-stat');
const correctWordsStatElement = document.getElementById('correct-words-stat');
const incorrectWordsStatElement = document.getElementById('incorrect-words-stat');
const backspacesStatElement = document.getElementById('backspaces-stat');
const resultTitleElement = document.getElementById('result-title');
const resultParagraphElement = document.getElementById('result-paragraph');
const tryAgainButton = document.getElementById('try-again-button');
const leaderboardButton = document.getElementById('leaderboard-button');
const summaryView = document.getElementById('summary-view');
const leaderboardView = document.getElementById('leaderboard-view');
const backToStatsButton = document.getElementById('back-to-stats-button');

// --- State Variables ---
const GAME_TIME = 1;
let words = [];
let currentWordIndex = 0;
let timer;
let timerInterval;
let wpmInterval;
let gameStarted = false;
let currentPlayerName = '';

// Stats
let backspaceCount = 0;
let correctWords = 0;
let incorrectWords = 0;
let correctChars = 0;
let incorrectChars = 0;

// --- Main Game Flow ---

function showScreen(screenToShow) {
    welcomeScreen.classList.add('hidden');
    mainContainer.classList.add('hidden');
    resultsScreen.classList.add('hidden');
    screenToShow.classList.remove('hidden');
}

function enterTest() {
    currentPlayerName = usernameInput.value.trim();
    if (currentPlayerName === '') {
        alert('Please enter a username to start.');
        return;
    }
    showScreen(mainContainer);
    playerGreetingElement.innerText = `Hello, ${currentPlayerName}!`;
    initializeGame();
}

async function initializeGame() {
    clearInterval(timerInterval);
    clearTimeout(timer);
    clearInterval(wpmInterval);
    
    userInputElement.value = '';
    userInputElement.disabled = false;
    textDisplayContainer.scrollTop = 0;
    
    words = [];
    currentWordIndex = 0;
    gameStarted = false;
    backspaceCount = 0; correctWords = 0; incorrectWords = 0; correctChars = 0; incorrectChars = 0;
    liveWpmElement.innerText = '0 WPM';
    timerElement.innerText = GAME_TIME;

    await appendMoreWords();

    if (textDisplayElement.children[0]) {
        textDisplayElement.children[0].classList.add('active');
    }
    userInputElement.focus();
}

async function appendMoreWords() {
    try {
        const response = await fetch('get_text.php');
        const data = await response.json();
        const newWords = data.text.split(/\s+/).filter(word => word.length > 0);
        words.push(...newWords);
        
        textDisplayElement.innerHTML = '';
        words.forEach(word => {
            const wordDiv = document.createElement('div');
            wordDiv.className = 'word';
            word.split('').forEach(char => {
                const charSpan = document.createElement('span');
                charSpan.className = 'char';
                charSpan.innerText = char;
                wordDiv.appendChild(charSpan);
            });
            const spaceSpan = document.createElement('span');
            spaceSpan.className = 'char';
            spaceSpan.innerHTML = '&nbsp;';
            wordDiv.appendChild(spaceSpan);
            textDisplayElement.appendChild(wordDiv);
        });
        if(textDisplayElement.children[currentWordIndex]) {
            textDisplayElement.children[currentWordIndex].classList.add('active');
        }
    } catch (error) {
        console.error("Error fetching more words:", error);
    }
}

function handleInput() {
    if (!gameStarted) {
        startGame();
    }

    if (!words[currentWordIndex]) return;

    const currentWordDiv = textDisplayElement.children[currentWordIndex];
    const typedValue = userInputElement.value;

    if (typedValue.endsWith(' ')) {
        const typedWord = typedValue.trim();
        if (typedWord === '') { userInputElement.value = ''; return; }

        const sourceWord = words[currentWordIndex];
        
        if (typedWord === sourceWord) {
            correctWords++;
            correctChars += sourceWord.length + 1;
        } else {
            incorrectWords++;
            incorrectChars += sourceWord.length + 1;
        }

        const wordSpans = currentWordDiv.querySelectorAll('.char');
        sourceWord.split('').forEach((sourceChar, index) => {
            const span = wordSpans[index];
            if (span) {
                const typedChar = typedWord[index];
                if (typedChar === sourceChar) {
                    span.classList.add('correct');
                } else {
                    span.classList.add('incorrect');
                }
            }
        });
        
        currentWordDiv.classList.remove('active');
        currentWordIndex++;

        if (currentWordIndex > words.length - 15) {
            appendMoreWords();
        }

        if (currentWordIndex >= words.length) {
             endGame(); return;
        }

        const nextWordDiv = textDisplayElement.children[currentWordIndex];
        nextWordDiv.classList.add('active');
        userInputElement.value = '';

        if (nextWordDiv.offsetTop > (textDisplayContainer.scrollTop + textDisplayContainer.offsetHeight / 2)) {
            textDisplayContainer.scrollTop = nextWordDiv.offsetTop;
        }
        return;
    }

    const currentWordSpans = currentWordDiv.querySelectorAll('.char');
    currentWordSpans.forEach((charSpan, index) => {
        const typedChar = typedValue[index];
        if (typedChar == null) {
            charSpan.className = 'char';
        } else if (typedChar === charSpan.innerText) {
            charSpan.className = 'char correct';
        } else {
            charSpan.className = 'char incorrect';
        }
    });
}

function startGame() {
    if (gameStarted) return;
    gameStarted = true;
    let timeLeft = GAME_TIME;
    timerElement.innerText = timeLeft;
    
    timerInterval = setInterval(() => {
        timeLeft--;
        timerElement.innerText = timeLeft;
    }, 1000);
    
    timer = setTimeout(endGame, GAME_TIME * 1000);

    const startTime = new Date();
    wpmInterval = setInterval(() => {
        const elapsedTimeInMinutes = (new Date() - startTime) / 1000 / 60;
        const wpm = (elapsedTimeInMinutes > 0) ? Math.round((correctChars / 5) / elapsedTimeInMinutes) : 0;
        liveWpmElement.innerText = `${wpm} WPM`;
    }, 1000);
}

async function endGame() {
    clearInterval(timerInterval);
    clearTimeout(timer);
    clearInterval(wpmInterval);
    userInputElement.disabled = true;

    const totalChars = correctChars + incorrectChars;
    const accuracy = totalChars > 0 ? Math.round((correctChars / totalChars) * 100) : 0;
    const wpm = Math.round(correctChars / 5);

    await submitScore(currentPlayerName, wpm, accuracy);

    finalWpmElement.innerText = wpm;
    accuracyStatElement.innerText = `${accuracy}%`;
    correctWordsStatElement.innerText = correctWords;
    incorrectWordsStatElement.innerText = incorrectWords;
    backspacesStatElement.innerText = backspaceCount;

    if (wpm > 75) {
        resultTitleElement.innerText = "Excellent!";
        resultParagraphElement.innerText = "You're a true speed demon! Your score is outstanding.";
    } else if (wpm > 50) {
        resultTitleElement.innerText = "Great!";
        resultParagraphElement.innerText = "You scored higher than 65% of the people who have taken these tests.";
    } else {
        resultTitleElement.innerText = "Good Effort!";
        resultParagraphElement.innerText = "Practice makes perfect! Keep trying to improve your score.";
    }

    showScreen(resultsScreen);
}

async function submitScore(playerName, wpm, accuracy) {
    try {
        await fetch('submit_score.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: playerName, wpm: wpm, accuracy: accuracy })
        });
    } catch (error) { console.error('Error submitting score:', error); }
}

async function displayLeaderboard() {
     try {
        const response = await fetch('get_leaderboard.php');
        const scores = await response.json();
        
        const leaderboardBody = document.getElementById('leaderboard-body');
        leaderboardBody.innerHTML = '';

        scores.forEach((score, index) => {
            const row = `<tr><td>${index + 1}</td><td>${score.player_name}</td><td>${score.wpm_score}</td><td>${score.accuracy}%</td></tr>`;
            leaderboardBody.innerHTML += row;
        });
        
        summaryView.classList.add('hidden');
        leaderboardView.classList.remove('hidden');
        leaderboardButton.classList.add('hidden');
        tryAgainButton.classList.add('hidden');
        backToStatsButton.classList.remove('hidden');

    } catch (error) { console.error('Error fetching leaderboard:', error); }
}

// --- Global Event Listeners (Attached once, reliably) ---
startButton.addEventListener('click', enterTest);
usernameInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') enterTest();
});
userInputElement.addEventListener('input', handleInput);
userInputElement.addEventListener('keydown', (e) => {
    if (e.key === 'Backspace') backspaceCount++;
});
resetButton.addEventListener('click', initializeGame);
tryAgainButton.addEventListener('click', () => {
    showScreen(mainContainer);
    initializeGame();
});
leaderboardButton.addEventListener('click', displayLeaderboard);
backToStatsButton.addEventListener('click', () => {
    leaderboardView.classList.add('hidden');
    summaryView.classList.remove('hidden');
    leaderboardButton.classList.remove('hidden');
    tryAgainButton.classList.remove('hidden');
    backToStatsButton.classList.add('hidden');
});