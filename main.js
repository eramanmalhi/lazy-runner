import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.165.0/build/three.module.js';
import { Player } from './player.js';
import { TrackManager } from './track.js';
import { ObstacleManager } from './obstacles.js';
import { CoinManager } from './coins.js';
import { UIManager } from './ui.js';

const GameState = {
  START: 'start',
  RUNNING: 'running',
  GAME_OVER: 'gameOver',
};

class TempleRunnerGame {
  constructor() {
    this.container = document.getElementById('game-container');

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x73818a);
    this.scene.fog = new THREE.Fog(0x73818a, 25, 170);

    this.camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 300);
    this.camera.position.set(0, 5.2, 12);

    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.container.appendChild(this.renderer.domElement);

    this.clock = new THREE.Clock();
    this.state = GameState.START;

    this.baseSpeed = 14;
    this.speed = this.baseSpeed;
    this.maxSpeed = 34;

    this.distance = 0;
    this.coins = 0;

    this._initLighting();

    this.player = new Player(this.scene);
    this.track = new TrackManager(this.scene);
    this.obstacles = new ObstacleManager(this.scene);
    this.coinManager = new CoinManager(this.scene);
    this.ui = new UIManager();

    this._bindEvents();
    this.ui.showStart();

    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);
  }

  _initLighting() {
    const hemi = new THREE.HemisphereLight(0xcad7e2, 0x453f34, 0.75);
    this.scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfff3d8, 1.85);
    sun.position.set(13, 20, 6);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -28;
    sun.shadow.camera.right = 28;
    sun.shadow.camera.top = 28;
    sun.shadow.camera.bottom = -28;
    this.scene.add(sun);

    const fill = new THREE.DirectionalLight(0xb7c7d8, 0.4);
    fill.position.set(-10, 8, 14);
    this.scene.add(fill);
  }

  _bindEvents() {
    window.addEventListener('resize', () => this._handleResize());
    window.addEventListener('keydown', (e) => this._onKeyDown(e));

    this.ui.startButton.addEventListener('click', () => this.startGame());
    this.ui.restartButton.addEventListener('click', () => this.startGame());

    // Mobile swipe controls
    let touchStartX = 0;
    let touchStartY = 0;

    window.addEventListener('touchstart', (event) => {
      const touch = event.changedTouches[0];
      touchStartX = touch.clientX;
      touchStartY = touch.clientY;
    }, { passive: true });

    window.addEventListener('touchend', (event) => {
      if (this.state !== GameState.RUNNING) return;
      const touch = event.changedTouches[0];
      const dx = touch.clientX - touchStartX;
      const dy = touch.clientY - touchStartY;

      if (Math.abs(dx) > Math.abs(dy)) {
        if (dx > 30) this.player.moveLane(1);
        else if (dx < -30) this.player.moveLane(-1);
      } else if (dy < -30) {
        this.player.jump();
      } else if (dy > 30) {
        this.player.slide();
      }
    }, { passive: true });
  }

  _onKeyDown(event) {
    if (this.state === GameState.START && event.code === 'Space') {
      this.startGame();
      return;
    }

    if (this.state === GameState.GAME_OVER && event.code === 'Space') {
      this.startGame();
      return;
    }

    if (this.state !== GameState.RUNNING) return;

    if (event.code === 'ArrowLeft' || event.code === 'KeyA') this.player.moveLane(-1);
    if (event.code === 'ArrowRight' || event.code === 'KeyD') this.player.moveLane(1);
    if (event.code === 'ArrowUp' || event.code === 'KeyW') this.player.jump();
    if (event.code === 'ArrowDown' || event.code === 'KeyS') this.player.slide();
  }

  _handleResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  startGame() {
    this.state = GameState.RUNNING;
    this.distance = 0;
    this.coins = 0;
    this.speed = this.baseSpeed;

    this.player.group.position.set(0, this.player.baseY, 4);
    this.player.targetLane = 1;
    this.player.lane = 1;
    this.player.verticalVelocity = 0;
    this.player.isGrounded = true;
    this.player.isSliding = false;

    this.track.reset(this.player.group.position.z);
    this.obstacles.reset();
    this.coinManager.reset();

    this.ui.showRunning();
  }

  gameOver() {
    this.state = GameState.GAME_OVER;
    const total = this.distance + this.coins * 10;
    this.ui.showGameOver(this.distance, this.coins, total);
  }

  _updateCamera(delta) {
    const desired = new THREE.Vector3(
      this.player.group.position.x,
      this.player.group.position.y + 4.8,
      this.player.group.position.z + 9.5,
    );
    this.camera.position.lerp(desired, 1 - Math.exp(-delta * 8));

    const targetLookAt = new THREE.Vector3(
      this.player.group.position.x * 0.7,
      this.player.group.position.y + 1.25,
      this.player.group.position.z - 12,
    );
    this.camera.lookAt(targetLookAt);
  }

  animate() {
    requestAnimationFrame(this.animate);
    const delta = Math.min(this.clock.getDelta(), 0.05);

    if (this.state === GameState.RUNNING) {
      // Gradual difficulty scaling.
      this.speed = Math.min(this.maxSpeed, this.speed + delta * 0.7);

      this.player.group.position.z -= this.speed * delta;
      this.distance += this.speed * delta;

      this.player.update(delta, this.speed);
      this.track.update(this.player.group.position.z);

      const intensity = (this.speed - this.baseSpeed) / (this.maxSpeed - this.baseSpeed);
      this.obstacles.spawnBatch(this.player.group.position.z, intensity);
      this.obstacles.update(this.player.group.position.z);

      this.coinManager.spawnBatch(this.player.group.position.z);
      this.coinManager.update(this.player.group.position.z, delta);

      const playerCollider = this.player.getCollider();
      this.coins += this.coinManager.collect(playerCollider);

      if (this.obstacles.checkCollision(this.player, playerCollider)) {
        this.gameOver();
      }

      this.ui.updateHUD(this.distance, this.coins, this.speed);
    }

    this._updateCamera(delta);
    this.renderer.render(this.scene, this.camera);
  }
}

new TempleRunnerGame();
