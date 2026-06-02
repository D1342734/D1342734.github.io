/* 皇家撲克牌比大小 - 核心邏輯 */

// --- 遊戲狀態變數 ---
let deck = [];
let playerScore = 0;
let computerScore = 0;
let roundNumber = 0;
let isDrawing = false;
let gameActive = true;

// 撲克牌花色與定義
const SUITS = [
    { symbol: '♠', name: 'spade', isRed: false },
    { symbol: '♥', name: 'heart', isRed: true },
    { symbol: '♦', name: 'diamond', isRed: true },
    { symbol: '♣', name: 'club', isRed: false }
];

const RANKS = [
    { symbol: '2', value: 2 },
    { symbol: '3', value: 3 },
    { symbol: '4', value: 4 },
    { symbol: '5', value: 5 },
    { symbol: '6', value: 6 },
    { symbol: '7', value: 7 },
    { symbol: '8', value: 8 },
    { symbol: '9', value: 9 },
    { symbol: '10', value: 10 },
    { symbol: 'J', value: 11 },
    { symbol: 'Q', value: 12 },
    { symbol: 'K', value: 13 },
    { symbol: 'A', value: 14 }
];

// --- 初始化遊戲 ---
document.addEventListener('DOMContentLoaded', () => {
    resetGame();
});

// --- 建立並洗牌 ---
function initDeck() {
    deck = [];
    for (const suit of SUITS) {
        for (const rank of RANKS) {
            deck.push({
                suit: suit.symbol,
                rank: rank.symbol,
                value: rank.value,
                isRed: suit.isRed
            });
        }
    }
    shuffleDeck();
}

// Fisher-Yates 洗牌演算法
function shuffleDeck() {
    for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
    }
}

// --- 抽牌對決回合邏輯 ---
function drawRound() {
    // 檢查防連點與遊戲是否進行中
    if (isDrawing || !gameActive) return;
    isDrawing = true;

    const drawBtn = document.getElementById('draw-btn');
    drawBtn.disabled = true;

    // 1. 若卡牌不夠，重新洗牌
    if (deck.length < 2) {
        initDeck();
    }

    // 2. 抽牌
    const playerCard = deck.pop();
    const computerCard = deck.pop();

    // 更新剩餘張數
    document.getElementById('cards-left').innerText = deck.length;

    // 3. 元素取得
    const playerPoker = document.getElementById('player-poker-card');
    const computerPoker = document.getElementById('computer-poker-card');
    const playerFront = document.getElementById('player-card-front');
    const computerFront = document.getElementById('computer-card-front');
    const resultBadge = document.getElementById('round-result-badge');

    // 4. 重置卡片狀態（翻回背面，移除動畫）
    playerPoker.classList.remove('flipped', 'dealing');
    computerPoker.classList.remove('flipped', 'dealing');
    resultBadge.classList.add('hide');

    // 5. 發牌與更新卡面（非同步執行，建立流暢體驗）
    setTimeout(() => {
        // 更新 DOM 卡面數據與花色顏色
        updateCardUI(playerFront, playerCard);
        updateCardUI(computerFront, computerCard);

        // 加入發牌動畫
        playerPoker.classList.add('dealing');
        computerPoker.classList.add('dealing');
    }, 50);

    // 6. 翻開牌面動畫 (發牌後 450 毫秒)
    setTimeout(() => {
        playerPoker.classList.add('flipped');
        computerPoker.classList.add('flipped');
    }, 450);

    // 7. 判定勝負與展示結果 (翻牌後 700 毫秒，等動畫完整呈現)
    setTimeout(() => {
        determineWinner(playerCard, computerCard);
        drawBtn.disabled = false;
        isDrawing = false;
    }, 1150);
}

// --- 更新卡牌 DOM 內容 ---
function updateCardUI(cardFrontElement, card) {
    // 設定花色類別 (紅或黑)
    cardFrontElement.className = 'card-face card-front'; // 重置
    if (card.isRed) {
        cardFrontElement.classList.add('suit-red');
    } else {
        cardFrontElement.classList.add('suit-black');
    }

    // 更新各處數值與符號
    const ranks = cardFrontElement.querySelectorAll('.rank');
    const suits = cardFrontElement.querySelectorAll('.suit');
    const center = cardFrontElement.querySelector('.card-center');

    ranks.forEach(el => el.innerText = card.rank);
    suits.forEach(el => el.innerText = card.suit);
    center.innerText = card.suit;
}

// --- 比大小與計分邏輯 ---
function determineWinner(playerCard, computerCard) {
    roundNumber++;
    document.getElementById('round-num').innerText = roundNumber;

    const resultBadge = document.getElementById('round-result-badge');
    const resultText = document.getElementById('round-result-text');
    
    // 清除先前的勝負狀態 class
    resultBadge.className = 'result-badge';

    let result = ''; // 'win', 'lose', 'tie'

    if (playerCard.value > computerCard.value) {
        // 玩家獲勝
        playerScore++;
        result = 'win';
        resultText.innerText = '玩家獲勝 ✨';
        resultBadge.classList.add('win');
    } else if (playerCard.value < computerCard.value) {
        // 電腦獲勝
        computerScore++;
        result = 'lose';
        resultText.innerText = '電腦獲勝 🤖';
        resultBadge.classList.add('lose');
    } else {
        // 平手
        result = 'tie';
        resultText.innerText = '雙方平手 🤝';
        resultBadge.classList.add('tie');
    }

    // 顯示結果 Badge
    resultBadge.classList.remove('hide');

    // 更新得分數據與指示燈
    updateScoreUI();

    // 8. 檢查是否有人先獲得 5 分 (搶五賽制)
    if (playerScore === 5 || computerScore === 5) {
        gameActive = false;
        // 延遲顯示最終結算彈窗，讓玩家看清這回合的分數變化
        setTimeout(() => {
            showGameOverModal();
        }, 800);
    }
}

// --- 更新計分板與指示燈 UI ---
function updateScoreUI() {
    // 數字
    document.getElementById('player-score').innerText = playerScore;
    document.getElementById('computer-score').innerText = computerScore;

    // 玩家指示燈
    const playerDots = document.querySelectorAll('#player-dots .dot');
    playerDots.forEach((dot, index) => {
        if (index < playerScore) {
            dot.classList.add('active');
        } else {
            dot.classList.remove('active');
        }
    });

    // 電腦指示燈
    const computerDots = document.querySelectorAll('#computer-dots .dot');
    computerDots.forEach((dot, index) => {
        if (index < computerScore) {
            dot.classList.add('active');
        } else {
            dot.classList.remove('active');
        }
    });
}

// --- 最終勝負彈窗 Modal ---
function showGameOverModal() {
    const modal = document.getElementById('game-over-modal');
    const icon = document.getElementById('modal-icon');
    const title = document.getElementById('modal-title');
    const desc = document.getElementById('modal-desc');
    const finalScore = document.getElementById('modal-final-score');
    const totalRounds = document.getElementById('modal-total-rounds');

    finalScore.innerText = `${playerScore} : ${computerScore}`;
    totalRounds.innerText = roundNumber;

    if (playerScore >= 5) {
        // 玩家贏
        icon.innerText = '🏆';
        title.innerText = '皇家對決 最終勝利！';
        desc.innerText = '恭喜！你成功擊敗了電腦，贏得了最終的皇家榮耀！';
        triggerConfetti();
    } else {
        // 電腦贏
        icon.innerText = '💀';
        title.innerText = '挑戰失敗！';
        desc.innerText = '很遺憾，電腦率先奪下了 5 分。下次再接再厲！';
        document.getElementById('modal-confetti').innerHTML = ''; // 清除紙屑
    }

    modal.classList.remove('hide');
}

// 點擊 Modal 重新開始
function closeModalAndRestart() {
    document.getElementById('game-over-modal').classList.add('hide');
    resetGame();
}

// --- 灑花動畫 (CSS Confetti) ---
function triggerConfetti() {
    const container = document.getElementById('modal-confetti');
    container.innerHTML = '';
    
    // 金色、黃色與白金色的紙屑配色
    const colors = ['#ffd700', '#ffcf33', '#e6c300', '#fff3a8', '#d4af37'];
    const confettiCount = 60;

    for (let i = 0; i < confettiCount; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti-piece';
        
        // 隨機設定落點、延遲、大小與色彩
        confetti.style.left = Math.random() * 100 + '%';
        confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.width = Math.random() * 6 + 6 + 'px';
        confetti.style.height = Math.random() * 12 + 10 + 'px';
        
        // 旋轉與掉落速度
        confetti.style.animationDuration = Math.random() * 2.5 + 2 + 's';
        confetti.style.animationDelay = Math.random() * 1.5 + 's';
        
        container.appendChild(confetti);
    }
}

// --- 重新開始與重置遊戲 ---
function resetGame() {
    // 狀態歸零
    playerScore = 0;
    computerScore = 0;
    roundNumber = 0;
    gameActive = true;
    isDrawing = false;

    // 初始化牌組
    initDeck();

    // 更新 UI
    document.getElementById('round-num').innerText = roundNumber;
    document.getElementById('cards-left').innerText = deck.length;
    updateScoreUI();

    // 重置牌面為背面
    const playerPoker = document.getElementById('player-poker-card');
    const computerPoker = document.getElementById('computer-poker-card');
    playerPoker.className = 'poker-card'; // 移除 flipped, dealing 等狀態
    computerPoker.className = 'poker-card';

    // 隱藏勝負 badge
    const resultBadge = document.getElementById('round-result-badge');
    resultBadge.className = 'result-badge hide';

    // 重置抽牌按鈕
    document.getElementById('draw-btn').disabled = false;
}
