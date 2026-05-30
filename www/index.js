// Game configurations & cross-frame state controllers
let musicStarted = false;
let currentMusicGainNode = null;

// Handle iframe wagers, score reporting, and claim verification safely
window.addEventListener('message', (e) => {
    if (!e.data || !e.data.type) return;

    if (e.data.type === 'minigameScore') {
        // Handle core score reporting from rhythm or fishing frames
        if (e.data.tetosEarned) {
            state.tetos += e.data.tetosEarned;
            updateDisplay();
            saveLocalGame();
        }
    } else if (e.data.type === 'claimAndRetry' || e.data.type === 'requestRetry') {
        // Logic for calculating wagers based on target game parameters
        let pct = 0.2; 
        if (e.data.game === 'pear') pct = 0.1; 
        if (e.data.game === 'fishing') pct = 0.15;
        
        const cost = Math.max(10, Math.floor(state.tetos * pct));
        const pearUpg = upgrades.find(u => u.id === 'bakery');
        const concertUpg = upgrades.find(u => u.id === 'concert');

        if (state.tetos >= cost) {
            state.tetos -= cost; 
            updateDisplay(); 
            saveLocalGame();
            document.getElementById('minigameFrame').contentWindow.postMessage({ 
                type: 'retryApproved', 
                wager: cost, 
                concertBoost: (concertUpg ? concertUpg.count : 0) * 0.1, 
                pearBoost: (pearUpg ? pearUpg.count : 0) * 0.2 
            }, '*');
        } else {
            playSound('error');
            document.getElementById('minigameFrame').contentWindow.postMessage({ type: 'retryDenied' }, '*');
        }
    }
});

// Interactive Web Audio Node Initialization
document.body.addEventListener('click', async () => {
    if (musicStarted) return;
    musicStarted = true;
    try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        const audioCtx = new AudioContext();
        const response = await fetch("sounds/soundtrack.mp3");
        const arrayBuffer = await response.arrayBuffer();
        const audioBuffer = await audioCtx.decodeAudioData(arrayBuffer);
        const source = audioCtx.createBufferSource();
        source.buffer = audioBuffer;
        source.loop = true; 
        
        const gainNode = audioCtx.createGain();
        gainNode.gain.value = gameSettings.musicVolume; 
        currentMusicGainNode = gainNode; 

        source.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        source.start(0);
    } catch (error) {
        console.error("Failed to load seamless music:", error);
        musicStarted = false; 
    }
});

// Primary Game Startup Sequences
loadSettings(); 
initUpgrades();
initPermUpgrades();
updateUpgrades();
updatePermUpgrades();
updateDisplay();
recalcTPS();
setInterval(() => { updateUpgrades(); updatePermUpgrades(); }, 500);