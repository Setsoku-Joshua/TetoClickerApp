// ─── Settings from localStorage ───────────────────────────────────────────────
let sfxVolumeScale = 1.0;
let resetKey = 'r';
let pearDiff = 'normal';

try {
    const savedSettings = JSON.parse(localStorage.getItem('tetoSettings'));
    if (savedSettings) {
        sfxVolumeScale = savedSettings.sfxVolume ?? 1.0;
        resetKey = savedSettings.resetKey ?? 'r';
        pearDiff = savedSettings.pearDiff ?? savedSettings.difficulty ?? 'normal';
    }
} catch (e) {}

document.getElementById('controlsHint').innerHTML =
    `Press <kbd>${resetKey.toUpperCase()}</kbd> to restart.`;

// ─── Audio ─────────────────────────────────────────────────────────────────────
const sfxTap      = new Audio('sounds/tap.mp3');
const sfxHit      = new Audio('sounds/hit.mp3');
const sfxMiss     = new Audio('sounds/miss.mp3');
const sfxComplete = new Audio('sounds/complete.mp3');

sfxTap.volume      = 0.3;
sfxHit.volume      = 0.6;
sfxMiss.volume     = 0.5;
sfxComplete.volume = 0.8;

function playSound(audioObj) {
    const clone = audioObj.cloneNode();
    clone.volume = audioObj.volume * sfxVolumeScale;
    clone.play().catch(() => {});
}

// ─── DOM References ────────────────────────────────────────────────────────────
const container    = document.getElementById('gameContainer');
const statusText   = document.getElementById('statusText');
const resultScreen = document.getElementById('resultScreen');
const resultTitle  = document.getElementById('resultTitle');
const bonusText    = document.getElementById('bonusText');

// ─── Game State ────────────────────────────────────────────────────────────────
const slotPositions = [
    { left: '16.6%', top: '25%' }, { left: '50%', top: '25%' }, { left: '83.3%', top: '25%' },
    { left: '16.6%', top: '75%' }, { left: '50%', top: '75%' }, { left: '83.3%', top: '75%' },
];

let pears               = [];
let targetIndex         = 0;
let isChoosing          = false;
let isShuffling         = false;
let isWaitingForRetry   = false;
let currentWager        = 0;
let currentTetosEarned  = 0;

// ─── Core Game Functions ───────────────────────────────────────────────────────
function initPears() {
    container.querySelectorAll('.pear').forEach(p => p.remove());
    pears = [];

    for (let i = 0; i < 6; i++) {
        const pear = document.createElement('img');
        pear.src = 'images/pear.png';
        pear.className = 'pear';
        pear.draggable = false;
        pear.style.left = slotPositions[i].left;
        pear.style.top  = slotPositions[i].top;
        pear.dataset.currentSlot = i;
        pear.onclick = () => pickPear(i);
        container.appendChild(pear);
        pears.push(pear);
    }
}

function startGame() {
    resultScreen.classList.add('hidden');
    container.classList.remove('choosing');
    isChoosing = false;
    isShuffling = true;
    statusText.innerText = 'Watch carefully...';
    statusText.style.color = 'var(--text-main)';

    initPears();

    targetIndex = Math.floor(Math.random() * 6);

    setTimeout(() => {
        pears[targetIndex].classList.add('target-highlight');
        playSound(sfxHit);
    }, 500);

    setTimeout(() => {
        pears[targetIndex].classList.remove('target-highlight');

        let shuffleSpeed = 450;
        let shuffleIters = 12;
        if (pearDiff === 'easy') { shuffleSpeed = 650; shuffleIters = 8;  }
        if (pearDiff === 'hard') { shuffleSpeed = 250; shuffleIters = 18; }

        shufflePears(shuffleIters, shuffleSpeed);
    }, 2500);
}

function shufflePears(iterationsLeft, speed) {
    if (iterationsLeft <= 0) {
        isShuffling = false;
        isChoosing  = true;
        container.classList.add('choosing');
        statusText.innerText = 'Find the Pear!';
        statusText.style.color = '#5cf68b';
        playSound(sfxTap);
        return;
    }

    const newSlots = [0, 1, 2, 3, 4, 5].sort(() => Math.random() - 0.5);

    pears.forEach((pear, i) => {
        const assignedSlot = newSlots[i];
        pear.dataset.currentSlot = assignedSlot;
        pear.style.transition = `left ${speed * 0.9}ms ease-in-out, top ${speed * 0.9}ms ease-in-out, transform 0.2s, filter 0.2s`;
        pear.style.left = slotPositions[assignedSlot].left;
        pear.style.top  = slotPositions[assignedSlot].top;
    });

    playSound(sfxTap);
    setTimeout(() => shufflePears(iterationsLeft - 1, speed), speed);
}

function pickPear(index) {
    if (!isChoosing) return;
    isChoosing = false;
    container.classList.remove('choosing');

    let context = { wager: 0, pearBoost: 0 };
    try {
        const saved = JSON.parse(localStorage.getItem('minigameContext'));
        if (saved) context = saved;
    } catch (e) {}

    currentWager = context.wager;
    const multiplier = 3 + (context.pearBoost || 0);

    if (index === targetIndex) {
        playSound(sfxComplete);
        pears[index].classList.add('target-highlight');
        statusText.innerText = 'Correct!';
        statusText.style.color = '#5cf68b';

        resultTitle.innerText = 'You found it!';
        resultTitle.style.color = '#5cf68b';

        currentTetosEarned = Math.floor(currentWager * multiplier);
        bonusText.innerText = `+${currentTetosEarned} Tetos Earned!`;
        bonusText.style.color = '#5cf68b';
    } else {
        playSound(sfxMiss);
        pears[index].style.filter = 'grayscale(1) opacity(0.5)';
        pears[targetIndex].classList.add('target-highlight');

        statusText.innerText = 'Wrong!';
        statusText.style.color = 'var(--accent-color)';

        resultTitle.innerText = 'Oof, wrong pear.';
        resultTitle.style.color = 'var(--accent-color)';

        currentTetosEarned = 0;
        bonusText.innerText = 'Wager Lost...';
        bonusText.style.color = 'var(--text-muted)';
    }

    setTimeout(() => resultScreen.classList.remove('hidden'), 1500);
}

function returnToProfile() {
    window.parent.postMessage({ type: 'minigameScore', tetosEarned: currentTetosEarned }, '*');
}

// ─── Event Listeners ───────────────────────────────────────────────────────────
document.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    const key = e.key.toLowerCase();

    if (key === resetKey) {
        if (isWaitingForRetry) return;
        playSound(sfxTap);
        isWaitingForRetry = true;
        window.parent.postMessage({ type: 'requestRetry', game: 'pear' }, '*');
    }
});

window.addEventListener('message', (e) => {
    if (e.data?.type === 'retryApproved') {
        isWaitingForRetry = false;
        const context = { wager: e.data.wager, pearBoost: e.data.pearBoost || 0 };
        localStorage.setItem('minigameContext', JSON.stringify(context));
        startGame();
    } else if (e.data?.type === 'retryDenied') {
        isWaitingForRetry = false;
        statusText.innerText = 'Not enough Tetos!';
        statusText.style.color = 'var(--accent-color)';
        playSound(sfxMiss);
    }
});

// ─── Init ──────────────────────────────────────────────────────────────────────
window.addEventListener('DOMContentLoaded', () => {
    window.focus();
    document.body.focus();
    startGame();
});
