// CyberBoulange 2077 - JavaScript Core Logic

// App State
let state = {
    yeastCount: 0,
    yeastPerSecond: 0,
    bagBalance: 0.00,
    clickPower: 1,
    audioEnabled: false,
    activeTab: 'miner',
    
    // Upgrades
    upgrades: {
        apprenti: { count: 0, cost: 15, baseCost: 15, eps: 1, power: 0 },
        levvain: { count: 0, cost: 80, baseCost: 80, eps: 0, power: 2 },
        four: { count: 0, cost: 250, baseCost: 250, eps: 15, power: 0 },
        nano: { count: 0, cost: 1200, baseCost: 1200, eps: 100, power: 0 }
    },
    
    // Market Chart data
    activeMarket: 'BAG',
    marketHistory: {
        BAG: [1.2, 1.25, 1.22, 1.3, 1.28, 1.35, 1.42, 1.38, 1.45, 1.5],
        CRO: [2.5, 2.45, 2.6, 2.75, 2.7, 2.85, 2.9, 3.1, 3.05, 3.2],
        CHO: [0.8, 0.9, 0.75, 0.6, 0.65, 0.5, 0.45, 0.3, 0.2, 0.15]
    },
    
    // Debate Votes
    pacVotes: 12501402,
    chocVotes: 11540891,
    chocTaxActive: false
};

// Web Audio API Synthesizer Context
let audioCtx = null;

// Initialize Sound Engine
function initAudio() {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
}

// Synthesize SFX using Web Audio nodes
function playSound(type) {
    if (!state.audioEnabled) return;
    initAudio();
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }

    const now = audioCtx.currentTime;

    if (type === 'knead') {
        // Dough kneading squish sound (Low pitch sine sweep + noise bandpass)
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(120, now);
        osc.frequency.exponentialRampToValueAtTime(40, now + 0.15);
        
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.15);
        
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.16);

    } else if (type === 'buy') {
        // Upgrade purchase sound (Retro web3 chime)
        const osc1 = audioCtx.createOscillator();
        const osc2 = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        
        osc1.type = 'triangle';
        osc2.type = 'sine';
        
        osc1.frequency.setValueAtTime(523.25, now); // C5
        osc1.frequency.setValueAtTime(659.25, now + 0.08); // E5
        osc1.frequency.setValueAtTime(783.99, now + 0.16); // G5
        osc1.frequency.setValueAtTime(1046.50, now + 0.24); // C6
        
        osc2.frequency.setValueAtTime(1046.50, now);
        osc2.frequency.linearRampToValueAtTime(523.25, now + 0.35);

        gain.gain.setValueAtTime(0.2, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.45);
        
        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(audioCtx.destination);
        
        osc1.start(now);
        osc1.stop(now + 0.4);
        osc2.start(now);
        osc2.stop(now + 0.4);

    } else if (type === 'success') {
        // Success Fanfare
        const notes = [261.63, 329.63, 392.00, 523.25];
        notes.forEach((freq, i) => {
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.frequency.setValueAtTime(freq, now + i * 0.1);
            gain.gain.setValueAtTime(0.15, now + i * 0.1);
            gain.gain.linearRampToValueAtTime(0.01, now + i * 0.1 + 0.25);
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start(now + i * 0.1);
            osc.stop(now + i * 0.1 + 0.3);
        });

    } else if (type === 'error') {
        // Low buzzer warning sound
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(100, now);
        osc.frequency.setValueAtTime(95, now + 0.1);
        
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.2);
        
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.22);

    } else if (type === 'click') {
        // UI navigation tick
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, now);
        osc.frequency.exponentialRampToValueAtTime(600, now + 0.05);
        
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.linearRampToValueAtTime(0.001, now + 0.05);
        
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.06);
    }
}

// Excuse chatbot data
const excusesDb = {
    retard: [
        "Le smart contract de notre levvain quantique s'est auto-verrouillé à la suite d'un flash-loan attack sur la farine de seigle.",
        "Notre plieuse de croissants holographique a développé un syndrome d'épuisement professionnel et réclame un syndicat d'androïdes.",
        "Une congestion réseau sur la blockchain Arbitrum-Levure a ralenti le transfert thermique du four. Livraison estimée à T+45min.",
        "Le mitron IA a tenté de pétrir en base 16. La pâte a débordé dans le serveur de base de données."
    ],
    brulé: [
        "Ce pain n'est pas cramé. Il s'agit d'une édition limitée 'Proof-of-Burn' sécurisée par hachage de carbone pur.",
        "Notre baguette laser a surchauffé après un survoltage de plasma. La croûte est temporairement en état de supraconductivité.",
        "C'est une baguette crypto-graphite. Elle est conçue pour résister aux attaques quantiques à haute température.",
        "Un glitch temporel a dupliqué la cuisson sur la ligne de livraison. C'est le multivers du croustillant."
    ],
    technique: [
        "Erreur 404 : Croissant introuvable. Veuillez vider le cache de votre estomac et recharger le café.",
        "Les frais de gaz en graines de sésame ont explosé à 400 Gwei/g. Nous attendons une baisse pour enfourner.",
        "Votre panier d'achat a été rejeté par la blockchain de la levure mère pour manque de gluten cryptographique.",
        "Un hacker a injecté du sucre glace dans la branche principale (main branch) de nos kouglofs de production."
    ],
    absurde: [
        "Une faille spatio-temporelle s'est ouverte dans le pétrin mécanique. La pâte est repartie en 1985.",
        "Les nanobots boulangers ont fusionné avec une miche de campagne pour créer un golem de pain conscient.",
        "L'alignement géocentrique de Saturne et de la brioche tressée a altéré la gravité locale de notre chambre de fermentation.",
        "La DGCCRF spatiale a confisqué notre levure extraterrestre car elle faisait léviter les chouquettes."
    ]
};

// UI Elements & State update triggers
document.addEventListener('DOMContentLoaded', () => {
    // Navigation Tabs Setup
    const tabs = document.querySelectorAll('.tab-btn');
    const contents = document.querySelectorAll('.tab-content');
    
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            playSound('click');
            const target = tab.dataset.tab;
            tabs.forEach(t => t.classList.remove('active'));
            contents.forEach(c => c.classList.remove('active-content'));
            
            tab.classList.add('active');
            document.getElementById(target).classList.add('active-content');
            state.activeTab = target;
            
            if (target === 'market') {
                setTimeout(initChart, 50); // Redraw graph on tab view
            }
        });
    });

    // Mute button handler
    const muteBtn = document.getElementById('mute-btn');
    const wave = muteBtn.querySelector('.sound-wave');
    muteBtn.addEventListener('click', () => {
        state.audioEnabled = !state.audioEnabled;
        if (state.audioEnabled) {
            initAudio();
            wave.classList.add('active');
            muteBtn.classList.add('active-btn');
            playSound('click');
        } else {
            wave.classList.remove('active');
            muteBtn.classList.remove('active-btn');
        }
    });

    // Clicker logic (Baguette trigger)
    const baguetteTrigger = document.getElementById('baguette-trigger');
    baguetteTrigger.addEventListener('click', (e) => {
        // Calculate earnings
        let currentPower = state.clickPower;
        if (state.chocTaxActive) {
            // malus of 15% if sud-ouest tax activated
            currentPower = Math.max(1, Math.round(currentPower * 0.85));
        }
        
        state.yeastCount += currentPower;
        
        // Dynamic fermentation progress speed boost
        let fermProgress = Math.min(100, (state.yeastCount % 100));
        document.getElementById('fermentation-bar').style.width = `${fermProgress}%`;

        // Earn BaguetteCoins when yeast threshold reached
        if (state.yeastCount >= 100) {
            // Conversion rate: 100g of yeast yields 1.00 $BAG
            const bagGained = Math.floor(state.yeastCount / 100) * 1.00;
            state.bagBalance += bagGained;
            state.yeastCount = state.yeastCount % 100;
            
            // Create double floating text for coins
            createClickParticle(e.clientX, e.clientY, `+${bagGained.toFixed(2)} $BAG`, '#02a9f7');
            playSound('success');
            logTerminal(`Farine convertie ! +${bagGained.toFixed(2)} $BAG minés.`);
        } else {
            // Ordinary kneading click particle
            createClickParticle(e.clientX, e.clientY, `+${currentPower}g Levure`, '#fb8500');
            playSound('knead');
        }

        updateUI();
    });

    // Excuse Generator Trigger
    const excuseBtn = document.getElementById('generate-excuse-btn');
    const chatDisplay = document.getElementById('chat-display');
    excuseBtn.addEventListener('click', () => {
        // Get selected category
        const activeCategoryBtn = document.querySelector('#excuse-category-group .sub-btn.active');
        const category = activeCategoryBtn ? activeCategoryBtn.dataset.category : 'retard';
        
        const excusePool = excusesDb[category];
        const randomExcuse = excusePool[Math.floor(Math.random() * excusePool.length)];

        // Append User Prompt
        const userMsg = document.createElement('div');
        userMsg.className = 'chat-message user';
        userMsg.innerHTML = `<div class="message-meta">Boulanger</div><div class="message-body">Génère une excuse pour le thème "${activeCategoryBtn.textContent}"</div>`;
        chatDisplay.appendChild(userMsg);
        
        // Scroll to bottom
        chatDisplay.scrollTop = chatDisplay.scrollHeight;
        
        // Simulate bot typing delay
        playSound('click');
        setTimeout(() => {
            const botMsg = document.createElement('div');
            botMsg.className = 'chat-message bot';
            botMsg.innerHTML = `<div class="message-meta">Fournil-GPT</div><div class="message-body" id="typing-msg">...</div>`;
            chatDisplay.appendChild(botMsg);
            chatDisplay.scrollTop = chatDisplay.scrollHeight;
            
            // Type effect
            let idx = 0;
            playSound('knead');
            const interval = setInterval(() => {
                const typingBody = botMsg.querySelector('.message-body');
                typingBody.textContent = randomExcuse.substring(0, idx) + "_";
                idx += 3;
                if (idx > randomExcuse.length) {
                    clearInterval(interval);
                    typingBody.textContent = randomExcuse;
                    playSound('success');
                }
            }, 20);
        }, 600);
    });

    // Category selectors for excuses
    const categoryBtns = document.querySelectorAll('#excuse-category-group .sub-btn');
    categoryBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            playSound('click');
            categoryBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
        });
    });

    // Terminal shell logic
    const termBar = document.getElementById('terminal-toggle');
    const termContainer = document.querySelector('.footer-terminal-container');
    const termChevron = document.getElementById('term-chevron');
    const termInput = document.getElementById('terminal-input');
    
    termBar.addEventListener('click', () => {
        playSound('click');
        termContainer.classList.toggle('expanded');
        if (termContainer.classList.contains('expanded')) {
            termChevron.className = 'fas fa-chevron-down';
            termInput.focus();
        } else {
            termChevron.className = 'fas fa-chevron-up';
        }
    });

    termInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            const val = termInput.value.trim();
            if (val) {
                processTerminalCommand(val);
                termInput.value = '';
            }
        }
    });

    // Run game loops
    setInterval(gameLoop, 1000);
    setInterval(marketUpdateLoop, 3000);
    
    updateUI();
});

// Create beautiful floating click text particle
function createClickParticle(x, y, text, color) {
    const p = document.createElement('div');
    p.className = 'click-particle';
    p.style.left = `${x}px`;
    p.style.top = `${y}px`;
    p.style.color = color;
    p.textContent = text;
    
    document.body.appendChild(p);
    
    // Remove element after animation completes
    setTimeout(() => {
        p.remove();
    }, 800);
}

// Game loop executing automated processes (Yeast generation per second)
function gameLoop() {
    if (state.yeastPerSecond > 0) {
        state.yeastCount += state.yeastPerSecond;
        
        // Auto convert extra yeast to $BAG if exceeding 100g
        if (state.yeastCount >= 100) {
            const bagGained = Math.floor(state.yeastCount / 100) * 1.00;
            state.bagBalance += bagGained;
            state.yeastCount = state.yeastCount % 100;
            playSound('success');
            logTerminal(`[Auto-Knead] Farine traitée : +${bagGained.toFixed(2)} $BAG`);
        }
        
        // Update progress bar
        let fermProgress = Math.min(100, (state.yeastCount % 100));
        document.getElementById('fermentation-bar').style.width = `${fermProgress}%`;
        
        updateUI();
    }
}

// Update the UI parameters dynamically
function updateUI() {
    document.getElementById('yeast-count').textContent = `${state.yeastCount} g`;
    document.getElementById('yeast-per-second').textContent = `+${state.yeastPerSecond} g/s`;
    
    const formattedBalance = state.bagBalance.toFixed(2);
    document.getElementById('bag-balance').textContent = formattedBalance;
    document.getElementById('header-balance').textContent = formattedBalance;
    
    // Check upgrades affordability
    for (const key in state.upgrades) {
        const item = state.upgrades[key];
        const element = document.getElementById(`up-${key}`);
        if (element) {
            const costText = element.querySelector('.upgrade-cost');
            costText.textContent = `${item.cost} $BAG`;
            
            if (state.bagBalance >= item.cost) {
                element.classList.remove('disabled');
            } else {
                element.classList.add('disabled');
            }
        }
    }
}

// Purchasing upgrades
function buyUpgrade(key) {
    const item = state.upgrades[key];
    if (state.bagBalance >= item.cost) {
        state.bagBalance -= item.cost;
        item.count++;
        
        // Scale upgrade pricing exponentially (1.2x per purchase)
        item.cost = Math.round(item.baseCost * Math.pow(1.2, item.count));
        
        // Apply upgrade effect
        if (item.eps > 0) {
            state.yeastPerSecond += item.eps;
        }
        if (item.power > 0) {
            state.clickPower += item.power;
        }
        
        playSound('buy');
        logTerminal(`Achat réussi : ${key.toUpperCase()}. Taux de pousse augmenté !`);
        updateUI();
    } else {
        playSound('error');
    }
}

// Custom canvas charting engine (No third party dependency)
let chartCanvas = null;
let chartCtx = null;

function initChart() {
    chartCanvas = document.getElementById('marketChart');
    if (!chartCanvas) return;
    
    chartCtx = chartCanvas.getContext('2d');
    
    // Set appropriate resolution
    const rect = chartCanvas.parentNode.getBoundingClientRect();
    chartCanvas.width = rect.width;
    chartCanvas.height = 230;
    
    drawChart();
}

function drawChart() {
    if (!chartCtx || !chartCanvas) return;
    
    const ctx = chartCtx;
    const w = chartCanvas.width;
    const h = chartCanvas.height;
    
    // Clear canvas
    ctx.clearRect(0, 0, w, h);
    
    const data = state.marketHistory[state.activeMarket];
    if (!data || data.length === 0) return;
    
    // Graph boundaries
    const padding = 30;
    const graphW = w - padding * 2;
    const graphH = h - padding * 2;
    
    const minVal = Math.min(...data) * 0.9;
    const maxVal = Math.max(...data) * 1.1;
    const valRange = maxVal - minVal;
    
    // Plot grid lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
        const gridY = padding + (graphH / 4) * i;
        ctx.beginPath();
        ctx.moveTo(padding, gridY);
        ctx.lineTo(w - padding, gridY);
        ctx.stroke();
        
        // Draw grid values
        ctx.fillStyle = '#8e9bb0';
        ctx.font = '9px monospace';
        const val = maxVal - (valRange / 4) * i;
        ctx.fillText(val.toFixed(2), 2, gridY + 3);
    }
    
    // Plot points & lines
    const points = data.map((val, index) => {
        const x = padding + (graphW / (data.length - 1)) * index;
        const y = padding + graphH - ((val - minVal) / valRange) * graphH;
        return { x, y, val };
    });
    
    // Choose color scheme based on active coin
    let strokeColor = '#02a9f7';
    let glowColor = 'rgba(2, 169, 247, 0.3)';
    let fillColor = 'rgba(2, 169, 247, 0.04)';
    
    if (state.activeMarket === 'BAG') {
        strokeColor = '#fb8500';
        glowColor = 'rgba(251, 133, 0, 0.3)';
        fillColor = 'rgba(251, 133, 0, 0.04)';
    } else if (state.activeMarket === 'CHO') {
        strokeColor = '#e01e5a';
        glowColor = 'rgba(224, 30, 90, 0.3)';
        fillColor = 'rgba(224, 30, 90, 0.04)';
    }
    
    // Draw gradient area underneath the path
    ctx.fillStyle = fillColor;
    ctx.beginPath();
    ctx.moveTo(points[0].x, padding + graphH);
    points.forEach(p => ctx.lineTo(p.x, p.y));
    ctx.lineTo(points[points.length - 1].x, padding + graphH);
    ctx.closePath();
    ctx.fill();

    // Draw main glowing stroke
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 3;
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) {
        // Curve lines slightly for professional layout
        const xc = (points[i - 1].x + points[i].x) / 2;
        const yc = (points[i - 1].y + points[i].y) / 2;
        ctx.quadraticCurveTo(points[i - 1].x, points[i - 1].y, xc, yc);
    }
    ctx.lineTo(points[points.length - 1].x, points[points.length - 1].y);
    ctx.stroke();
    
    // Reset shadow
    ctx.shadowBlur = 0;
    
    // Draw dots at checkpoints
    ctx.fillStyle = strokeColor;
    points.forEach(p => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
        ctx.fill();
    });
}

// Switch between market rates
function switchChart(coin) {
    playSound('click');
    state.activeMarket = coin;
    
    document.querySelectorAll('.market-selector').forEach(btn => {
        btn.classList.remove('active');
    });
    
    if (coin === 'BAG') document.getElementById('sel-bag').classList.add('active');
    if (coin === 'CRO') document.getElementById('sel-cro').classList.add('active');
    if (coin === 'CHO') document.getElementById('sel-cho').classList.add('active');
    
    drawChart();
}

// Periodic market updates loop
function marketUpdateLoop() {
    // Random walk generators
    for (const coin in state.marketHistory) {
        const history = state.marketHistory[coin];
        const lastVal = history[history.length - 1];
        
        let drift = 0.01;
        // Make chocolatine coin drop further if conflict goes badly
        if (coin === 'CHO') {
            drift = -0.02;
        } else if (coin === 'CRO') {
            drift = 0.015;
        }
        
        const change = lastVal * (drift + (Math.random() - 0.5) * 0.08);
        let newVal = Math.max(0.01, lastVal + change);
        
        // Push and truncate history array
        history.push(newVal);
        if (history.length > 15) {
            history.shift();
        }
    }
    
    if (state.activeTab === 'market') {
        drawChart();
    }
}

// Debate vote mechanics
function voteDebate(candidate) {
    if (state.bagBalance >= 10.00) {
        state.bagBalance -= 10.00;
        
        if (candidate === 'pac') {
            state.pacVotes += Math.floor(Math.random() * 5000) + 1000;
            logTerminal(`[VOTE] +1 Vote pour le Pain au Chocolat.`);
            playSound('success');
        } else {
            state.chocVotes += Math.floor(Math.random() * 5000) + 1000;
            state.chocTaxActive = true;
            logTerminal(`[WARNING] Hérésie votée. Malus Sud-Ouest activé.`);
            playSound('error');
        }
        
        // Calculate percentages
        const total = state.pacVotes + state.chocVotes;
        const pacPercent = Math.round((state.pacVotes / total) * 100);
        const chocPercent = 100 - pacPercent;
        
        // Animate DOM progress
        document.getElementById('pac-percent').textContent = `${pacPercent}%`;
        document.getElementById('choc-percent').textContent = `${chocPercent}%`;
        document.getElementById('pac-bar').style.width = `${pacPercent}%`;
        document.getElementById('choc-bar').style.width = `${chocPercent}%`;
        
        document.getElementById('pac-votes').textContent = `${state.pacVotes.toLocaleString()} $BAG`;
        document.getElementById('choc-votes').textContent = `${state.chocVotes.toLocaleString()} $BAG`;
        
        updateUI();
    } else {
        playSound('error');
        logTerminal(`[SOLDE INSUFFISANT] Vous avez besoin de 10 $BAG pour corrompre le scrutin.`);
    }
}

// Checkout flow simulator
let pendingItem = '';
let pendingCost = 0;

function purchaseStoreItem(name, cost) {
    if (state.bagBalance >= cost) {
        pendingItem = name;
        pendingCost = cost;
        
        // Show transaction modal
        const modal = document.getElementById('tx-modal');
        modal.style.display = 'flex';
        
        // Reset modal steps styling
        const stepMining = document.getElementById('step-mining');
        const stepDone = document.getElementById('step-done');
        const txReceipt = document.getElementById('tx-receipt');
        
        stepMining.className = 'tx-step processing';
        stepDone.className = 'tx-step';
        txReceipt.style.display = 'none';
        
        // Execute animated steps
        playSound('click');
        
        setTimeout(() => {
            stepMining.className = 'tx-step completed';
            stepDone.className = 'tx-step processing';
            playSound('knead');
            
            setTimeout(() => {
                stepDone.className = 'tx-step completed';
                
                // Finalize billing
                state.bagBalance -= pendingCost;
                updateUI();
                
                // Show Hash receipt
                const hashValue = '0xMie' + Array.from({length: 32}, () => Math.floor(Math.random()*16).toString(16)).join('');
                document.getElementById('tx-hash').textContent = hashValue.substring(0, 14) + '...';
                txReceipt.style.display = 'flex';
                
                playSound('success');
                logTerminal(`[BOUTIQUE] Transaction validée pour : ${pendingItem}.`);
            }, 1000);
            
        }, 1200);
        
    } else {
        playSound('error');
        logTerminal(`[SOLDE INSUFFISANT] La commande de "${name}" requiert ${cost} $BAG.`);
    }
}

function closeModal() {
    playSound('click');
    document.getElementById('tx-modal').style.display = 'none';
}

// Terminal message logging function
function logTerminal(message) {
    const termOutput = document.getElementById('terminal-output');
    if (!termOutput) return;
    
    const div = document.createElement('div');
    div.innerHTML = `<span class="text-muted">[${new Date().toLocaleTimeString()}]</span> ${message}`;
    termOutput.appendChild(div);
    termOutput.scrollTop = termOutput.scrollHeight;
}

// Terminal input command parsing engine
function processTerminalCommand(input) {
    const trimmed = input.toLowerCase().trim();
    logTerminal(`<span class="text-green">> ${input}</span>`);
    
    if (trimmed === '/help') {
        logTerminal(`Protocoles secrets de CyberBoulange OS :`);
        logTerminal(` <span class="text-gold">/cheat</span> - Crédite instantanément 500 $BAG.`);
        logTerminal(` <span class="text-gold">/chocolatine</span> - Tente d'injecter du code hérétique.`);
        logTerminal(` <span class="text-gold">/petrir</span> - Pétrit manuellement de la levure quantique.`);
        logTerminal(` <span class="text-gold">/painauchocolat</span> - Génère 1,000,000 $BAG d'aide pour PAC.`);
        logTerminal(` <span class="text-gold">/clear</span> - Vide la mémoire tampon de la console.`);
        logTerminal(` <span class="text-gold">/toast</span> - Imprime une œuvre ASCII croustillante.`);
    } 
    else if (trimmed === '/cheat') {
        state.bagBalance += 500.00;
        playSound('success');
        logTerminal(`[SYSTEM] 500.00 $BAG injectés. Alerte DGCCRF déclenchée.`);
        updateUI();
    }
    else if (trimmed === '/chocolatine') {
        playSound('error');
        logTerminal(`<span class="text-red">[FATAL ERROR] Tentative d'insertion syntaxique non conforme. Les cookies du navigateur ont été confisqués.</span>`);
        state.chocTaxActive = true;
        updateUI();
    }
    else if (trimmed === '/painauchocolat') {
        state.pacVotes += 1000000;
        playSound('success');
        logTerminal(`[STAKING] 1,000,000 de votes verrouillés sur PAC.`);
        updateUI();
    }
    else if (trimmed === '/petrir') {
        state.yeastCount += 25;
        if (state.yeastCount >= 100) {
            state.bagBalance += 1.00;
            state.yeastCount = state.yeastCount % 100;
        }
        playSound('knead');
        logTerminal(`[CMD] +25g de levure pétris.`);
        updateUI();
    }
    else if (trimmed === '/clear') {
        const termOutput = document.getElementById('terminal-output');
        termOutput.innerHTML = '<div>Console vidée. En attente de protocoles...</div>';
    }
    else if (trimmed === '/toast') {
        logTerminal(`  _   _   _   _   _   _  `);
        logTerminal(` ( ) ( ) ( ) ( ) ( ) ( ) `);
        logTerminal(`  \\   \\   \\   \\   \\   \\  `);
        logTerminal(`  /___/___/___/___/___/  `);
        logTerminal(` [BAGUETTE EN OR 2077]   `);
    }
    else {
        logTerminal(`Protocole inconnu : "${input}". Entrez <span class="text-green">/help</span>.`);
        playSound('error');
    }
}
