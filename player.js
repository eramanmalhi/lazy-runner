import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.165.0/build/three.module.js';

const LANES = [-2.4, 0, 2.4];

export class Player {
  constructor(scene) {
    this.group = new THREE.Group();
    this.group.position.set(0, 1.2, 4);
    this.lane = 1;
    this.targetLane = 1;

    this.verticalVelocity = 0;
    this.gravity = -36;
    this.jumpStrength = 14;
    this.baseY = 1.2;
    this.isGrounded = true;

    this.isSliding = false;
    this.slideTimer = 0;
    this.slideDuration = 0.65;

    this.runTime = 0;

    this._buildMesh();
    scene.add(this.group);
  }

  _buildMesh() {
    const skin = new THREE.MeshStandardMaterial({ color: 0xd4b195, roughness: 0.72, metalness: 0.02 });
    const jacket = new THREE.MeshStandardMaterial({ color: 0x2e3138, roughness: 0.82, metalness: 0.1 });
    const shirt = new THREE.MeshStandardMaterial({ color: 0x6f7276, roughness: 0.78 });
    const pants = new THREE.MeshStandardMaterial({ color: 0x1c2029, roughness: 0.85 });
    const shoes = new THREE.MeshStandardMaterial({ color: 0x101317, roughness: 0.45, metalness: 0.1 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x29221c, roughness: 0.92 });

    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.94, 1.25, 0.52), jacket);
    torso.position.y = 1.25;
    torso.castShadow = true;

    const chestBand = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.9, 0.53), shirt);
    chestBand.position.y = 1.25;
    chestBand.position.z = 0.015;
    chestBand.castShadow = true;

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.36, 20, 20), skin);
    head.position.y = 2.2;
    head.castShadow = true;

    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.365, 20, 20, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat);
    hair.position.y = 2.32;
    hair.castShadow = true;

    this.leftArm = new THREE.Group();
    this.rightArm = new THREE.Group();
    this.leftLeg = new THREE.Group();
    this.rightLeg = new THREE.Group();

    const armGeo = new THREE.CapsuleGeometry(0.1, 0.62, 8, 12);
    const legGeo = new THREE.CapsuleGeometry(0.13, 0.8, 8, 12);

    const leftArmMesh = new THREE.Mesh(armGeo, skin);
    leftArmMesh.position.y = -0.32;
    this.leftArm.position.set(-0.64, 1.6, 0);
    this.leftArm.add(leftArmMesh);

    const rightArmMesh = new THREE.Mesh(armGeo, skin);
    rightArmMesh.position.y = -0.32;
    this.rightArm.position.set(0.64, 1.6, 0);
    this.rightArm.add(rightArmMesh);

    const leftLegMesh = new THREE.Mesh(legGeo, pants);
    leftLegMesh.position.y = -0.42;
    this.leftLeg.position.set(-0.24, 0.58, 0);
    this.leftLeg.add(leftLegMesh);

    const rightLegMesh = new THREE.Mesh(legGeo, pants);
    rightLegMesh.position.y = -0.42;
    this.rightLeg.position.set(0.24, 0.58, 0);
    this.rightLeg.add(rightLegMesh);

    const leftShoe = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.42), shoes);
    leftShoe.position.set(0, -0.87, 0.11);
    this.leftLeg.add(leftShoe);

    const rightShoe = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.42), shoes);
    rightShoe.position.set(0, -0.87, 0.11);
    this.rightLeg.add(rightShoe);

    this.group.add(torso, chestBand, head, hair, this.leftArm, this.rightArm, this.leftLeg, this.rightLeg);
  }

  update(delta, speed) {
    this.group.position.x = THREE.MathUtils.damp(
      this.group.position.x,
      LANES[this.targetLane],
      12,
      delta,
    );

    this.verticalVelocity += this.gravity * delta;
    this.group.position.y += this.verticalVelocity * delta;

    if (this.group.position.y <= this.baseY) {
      this.group.position.y = this.baseY;
      this.verticalVelocity = 0;
      this.isGrounded = true;
    }

    if (this.isSliding) {
      this.slideTimer -= delta;
      const squat = 0.62;
      this.group.scale.y = THREE.MathUtils.damp(this.group.scale.y, squat, 17, delta);
      this.group.position.y = THREE.MathUtils.damp(this.group.position.y, this.baseY - 0.35, 12, delta);
      if (this.slideTimer <= 0) {
        this.isSliding = false;
      }
    } else {
      this.group.scale.y = THREE.MathUtils.damp(this.group.scale.y, 1, 14, delta);
      if (this.isGrounded) {
        this.group.position.y = THREE.MathUtils.damp(this.group.position.y, this.baseY, 10, delta);
      }
    }

    this.runTime += delta * (speed * 0.24);
    const armSwing = Math.sin(this.runTime * 8.2) * 0.82;
    const legSwing = Math.sin(this.runTime * 8.2 + Math.PI) * 0.88;

    this.leftArm.rotation.x = armSwing;
    this.rightArm.rotation.x = -armSwing;
    this.leftLeg.rotation.x = legSwing;
    this.rightLeg.rotation.x = -legSwing;
    this.group.rotation.y = THREE.MathUtils.damp(this.group.rotation.y, (this.targetLane - this.lane) * 0.18, 11, delta);

    if (Math.abs(this.group.position.x - LANES[this.targetLane]) < 0.09) {
      this.lane = this.targetLane;
    }
  }

  moveLane(direction) {
    this.targetLane = THREE.MathUtils.clamp(this.targetLane + direction, 0, 2);
  }

  jump() {
    if (!this.isGrounded || this.isSliding) return;
    this.isGrounded = false;
    this.verticalVelocity = this.jumpStrength;
  }

  slide() {
    if (!this.isGrounded || this.isSliding) return;
    this.isSliding = true;
    this.slideTimer = this.slideDuration;
  }

  getCollider() {
    const width = 0.72;
    const height = this.isSliding ? 1.06 : 2.1;
    const depth = 0.72;
    return new THREE.Box3().setFromCenterAndSize(
      new THREE.Vector3(this.group.position.x, this.group.position.y + (height * 0.5 - 0.35), this.group.position.z),
      new THREE.Vector3(width, height, depth),
    );
  }
}
