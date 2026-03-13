import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.165.0/build/three.module.js';

export class TrackManager {
  constructor(scene) {
    this.scene = scene;
    this.segmentLength = 24;
    this.segmentCount = 18;
    this.roadWidth = 9.2;

    this.segments = [];
    this.nextSegmentZ = 0;

    this.texture = this._createGroundTexture();
    this.material = new THREE.MeshStandardMaterial({ map: this.texture, roughness: 0.95, metalness: 0.02 });
    this.borderMaterial = new THREE.MeshStandardMaterial({ color: 0x4e4639, roughness: 0.96 });
    this.pillarMaterial = new THREE.MeshStandardMaterial({ color: 0x6b675f, roughness: 0.9 });

    for (let i = 0; i < this.segmentCount; i += 1) {
      this._spawnSegment();
    }
  }

  _createGroundTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#675f53';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 1300; i += 1) {
      const x = Math.random() * 256;
      const y = Math.random() * 256;
      const size = Math.random() * 6;
      ctx.fillStyle = Math.random() > 0.5 ? 'rgba(58,54,49,0.35)' : 'rgba(122,117,106,0.35)';
      ctx.fillRect(x, y, size, size);
    }

    ctx.strokeStyle = 'rgba(45,42,40,0.25)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 8; i += 1) {
      const y = i * 32;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(256, y);
      ctx.stroke();
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(3, this.segmentLength / 6);
    return texture;
  }

  _spawnSegment() {
    const group = new THREE.Group();

    const ground = new THREE.Mesh(new THREE.BoxGeometry(this.roadWidth, 1, this.segmentLength), this.material);
    ground.position.y = -0.5;
    ground.receiveShadow = true;

    const leftBorder = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.2, this.segmentLength), this.borderMaterial);
    leftBorder.position.set(-(this.roadWidth / 2) - 0.35, -0.35, 0);
    leftBorder.receiveShadow = true;

    const rightBorder = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.2, this.segmentLength), this.borderMaterial);
    rightBorder.position.set((this.roadWidth / 2) + 0.35, -0.35, 0);
    rightBorder.receiveShadow = true;

    if (Math.random() > 0.3) {
      const leftPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.5, 4.4, 10), this.pillarMaterial);
      leftPillar.position.set(-(this.roadWidth / 2) - 3.2, 1.8, -Math.random() * 8 + 4);
      leftPillar.castShadow = true;
      leftPillar.receiveShadow = true;
      group.add(leftPillar);
    }

    if (Math.random() > 0.3) {
      const rightPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.5, 4.4, 10), this.pillarMaterial);
      rightPillar.position.set((this.roadWidth / 2) + 3.2, 1.8, -Math.random() * 8 + 4);
      rightPillar.castShadow = true;
      rightPillar.receiveShadow = true;
      group.add(rightPillar);
    }

    group.add(ground, leftBorder, rightBorder);
    group.position.z = this.nextSegmentZ;

    this.nextSegmentZ -= this.segmentLength;
    this.segments.push(group);
    this.scene.add(group);
  }

  update(playerZ) {
    while (this.segments[this.segments.length - 1].position.z > playerZ - this.segmentCount * this.segmentLength * 0.72) {
      this._spawnSegment();
    }

    while (this.segments.length && this.segments[0].position.z > playerZ + this.segmentLength * 2) {
      const removed = this.segments.shift();
      this.scene.remove(removed);
    }
  }

  reset(playerZ = 4) {
    for (const segment of this.segments) {
      this.scene.remove(segment);
    }

    this.segments = [];
    this.nextSegmentZ = playerZ + this.segmentLength / 2;

    for (let i = 0; i < this.segmentCount; i += 1) {
      this._spawnSegment();
    }
  }
}
