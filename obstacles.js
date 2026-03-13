import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.165.0/build/three.module.js';

const LANES = [-2.4, 0, 2.4];

export class ObstacleManager {
  constructor(scene) {
    this.scene = scene;
    this.items = [];
    this.spawnCursorZ = -35;
    this.minGap = 16;

    this.materials = {
      low: new THREE.MeshStandardMaterial({ color: 0x5f5a50, roughness: 0.92 }),
      high: new THREE.MeshStandardMaterial({ color: 0x4f4a42, roughness: 0.88 }),
    };
  }

  spawnBatch(playerZ, intensity) {
    while (this.spawnCursorZ > playerZ - 280) {
      const gap = THREE.MathUtils.lerp(this.minGap, 10, intensity) + Math.random() * 8;
      this.spawnCursorZ -= gap;

      const laneIndex = Math.floor(Math.random() * 3);
      const type = Math.random() > 0.4 ? 'high' : 'low';

      let mesh;
      if (type === 'high') {
        mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.75, 2.2, 7), this.materials.high);
      } else {
        mesh = new THREE.Mesh(new THREE.ConeGeometry(0.9, 1.1, 6), this.materials.low);
      }

      mesh.position.set(LANES[laneIndex], type === 'high' ? 1.05 : 0.4, this.spawnCursorZ);
      mesh.castShadow = true;
      mesh.receiveShadow = true;

      this.items.push({ mesh, laneIndex, type, hit: false });
      this.scene.add(mesh);
    }
  }

  update(playerZ) {
    this.items = this.items.filter((item) => {
      if (item.mesh.position.z > playerZ + 15) {
        this.scene.remove(item.mesh);
        return false;
      }
      return true;
    });
  }

  checkCollision(player, collider) {
    for (const item of this.items) {
      if (item.hit) continue;
      if (Math.abs(item.mesh.position.z - player.group.position.z) > 1.2) continue;
      if (Math.abs(item.mesh.position.x - player.group.position.x) > 1.2) continue;

      const obstacleBox = new THREE.Box3().setFromObject(item.mesh);
      if (!collider.intersectsBox(obstacleBox)) continue;

      // Slide can dodge high obstacles, jump can dodge low obstacles.
      if (item.type === 'high' && player.isSliding) continue;
      if (item.type === 'low' && !player.isGrounded) continue;

      item.hit = true;
      return true;
    }
    return false;
  }

  reset() {
    this.items.forEach((i) => this.scene.remove(i.mesh));
    this.items = [];
    this.spawnCursorZ = -35;
  }
}
