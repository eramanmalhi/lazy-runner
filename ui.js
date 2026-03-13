export class UIManager {
  constructor() {
    this.startScreen = document.getElementById('start-screen');
    this.gameOverScreen = document.getElementById('game-over-screen');
    this.hud = document.getElementById('hud');

    this.distanceScore = document.getElementById('distance-score');
    this.coinScore = document.getElementById('coin-score');
    this.totalScore = document.getElementById('total-score');
    this.speedValue = document.getElementById('speed-value');

    this.finalDistance = document.getElementById('final-distance');
    this.finalCoins = document.getElementById('final-coins');
    this.finalScore = document.getElementById('final-score');

    this.startButton = document.getElementById('start-button');
    this.restartButton = document.getElementById('restart-button');
  }

  showStart() {
    this.startScreen.classList.remove('hidden');
    this.startScreen.classList.add('visible');
    this.gameOverScreen.classList.add('hidden');
    this.hud.classList.add('hidden');
  }

  showRunning() {
    this.startScreen.classList.add('hidden');
    this.startScreen.classList.remove('visible');
    this.gameOverScreen.classList.add('hidden');
    this.hud.classList.remove('hidden');
  }

  showGameOver(distance, coins, total) {
    this.gameOverScreen.classList.remove('hidden');
    this.hud.classList.add('hidden');

    this.finalDistance.textContent = distance.toFixed(0);
    this.finalCoins.textContent = String(coins);
    this.finalScore.textContent = total.toFixed(0);
  }

  updateHUD(distance, coins, speed) {
    const total = distance + coins * 10;
    this.distanceScore.textContent = distance.toFixed(0);
    this.coinScore.textContent = String(coins);
    this.totalScore.textContent = total.toFixed(0);
    this.speedValue.textContent = speed.toFixed(1);
  }
}
