import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.165.0/build/three.module.js';

const LANES = [-2.4, 0, 2.4];

export class CoinManager {
  constructor(scene) {
    this.scene = scene;
    this.coins = [];
    this.spawnCursorZ = -24;

    this.material = new THREE.MeshStandardMaterial({
      color: 0xd8b65c,
      emissive: 0x2b230f,
      roughness: 0.2,
      metalness: 0.9,
    });
    this.geometry = new THREE.TorusGeometry(0.34, 0.12, 10, 20);
  }

  spawnBatch(playerZ) {
    while (this.spawnCursorZ > playerZ - 260) {
      const patternRoll = Math.random();
      const segmentStart = this.spawnCursorZ - (10 + Math.random() * 12);
      this.spawnCursorZ = segmentStart;

      if (patternRoll > 0.45) {
        const lane = Math.floor(Math.random() * 3);
        for (let i = 0; i < 4; i += 1) {
          this._spawnCoin(lane, segmentStart - i * 2.2, 1.35 + (i % 2) * 0.12);
        }
      } else {
        for (let lane = 0; lane < 3; lane += 1) {
          this._spawnCoin(lane, segmentStart, 1.3);
        }
      }
    }
  }

  _spawnCoin(laneIndex, z, y) {
    const mesh = new THREE.Mesh(this.geometry, this.material);
    mesh.position.set(LANES[laneIndex], y, z);
    mesh.rotation.y = Math.PI / 2;
    this.scene.add(mesh);
    this.coins.push({ mesh, collected: false });
  }

  update(playerZ, delta) {
    this.coins = this.coins.filter((coin) => {
      coin.mesh.rotation.z += delta * 4;
      coin.mesh.position.y += Math.sin((coin.mesh.position.z + performance.now() * 0.004) * 0.05) * 0.0015;
      if (coin.mesh.position.z > playerZ + 10 || coin.collected) {
        this.scene.remove(coin.mesh);
        return false;
      }
      return true;
    });
  }

  collect(playerCollider) {
    let collected = 0;
    for (const coin of this.coins) {
      if (coin.collected) continue;
      const coinBox = new THREE.Box3().setFromObject(coin.mesh);
      if (playerCollider.intersectsBox(coinBox)) {
        coin.collected = true;
        collected += 1;
      }
    }
    return collected;
  }

  reset() {
    this.coins.forEach((coin) => this.scene.remove(coin.mesh));
    this.coins = [];
    this.spawnCursorZ = -24;
  }
}
