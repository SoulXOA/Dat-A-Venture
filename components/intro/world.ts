// The 3D world behind the intro (/intro), built with three.js out of simple
// shapes in a low-poly style, so there are no model files to download or
// license (DECISIONS.md D29). Three places share one scene, far apart:
//   the street   (two buildings: a start-up and a big corporation)
//   the meeting room (HR and the job offer on the table)
//   the office floor (the player's desk and computer)
// The React page (app/intro/page.tsx) asks for each step; every step returns a
// promise that settles when its animation ends. With reduced motion, every
// step jumps straight to its end.
//
// The people are realistic Mixamo characters with Mixamo moves (D30), loaded
// from public/models/ by load(). Until they arrive, or if they can't load,
// the low-poly people drawn in code stand in for them.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { clone as cloneSkinned } from "three/examples/jsm/utils/SkeletonUtils.js";
import type { Avatar, Pathway } from "@/lib/progress";

const COLORS = {
  sky: "#bfe6fb",
  ink: "#10223a",
  ember: "#ff7a1a",
  skyBlue: "#4fb3e8",
  mist: "#eef7fd",
  white: "#ffffff",
};

/** Where each place sits in the scene. */
const STREET = new THREE.Vector3(0, 0, 0);
const ROOM = new THREE.Vector3(0, 0, -90);
const DESK = new THREE.Vector3(40, 0, -90);

const DOORS: Record<Pathway, THREE.Vector3> = {
  startup: new THREE.Vector3(-8, 0, -5.4),
  corporate: new THREE.Vector3(8, 0, -6.9),
};

type Person = THREE.Group & {
  userData: {
    legs: THREE.Object3D[];
    arms: THREE.Object3D[];
    body: THREE.Object3D;
    badge?: THREE.Object3D;
    walking: boolean;
    waving: boolean;
    seated: boolean;
    shaking: boolean;
    phase: number;
    /** Set once a realistic model is attached. */
    model?: { mixer: THREE.AnimationMixer; actions: Record<string, THREE.AnimationAction>; playing: string; root: THREE.Object3D };
    walkSpeed: number;
  };
};

/** Mixamo's walk covers about 1.7 m per second at normal speed. */
const MODEL_WALK_SPEED = 1.7;
const MODEL_FILES = {
  woman: "/models/player-woman.glb",
  man: "/models/player-man.glb",
  hr: "/models/hr.glb",
  sarah: "/models/sarah.glb",
  moves: "/models/moves.glb",
};

type Tween = { start: number; duration: number; step: (k: number) => void; done: () => void };

const ease = (k: number) => (k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2);

// ---------- textures drawn on a canvas ----------

function canvasTexture(width: number, height: number, draw: (g: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const g = canvas.getContext("2d");
  if (g) draw(g);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function signTexture(text: string, bg: string, fg: string) {
  return canvasTexture(1024, 256, (g) => {
    g.fillStyle = bg;
    g.fillRect(0, 0, 1024, 256);
    g.fillStyle = fg;
    g.font = "bold 120px system-ui, sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(text, 512, 136);
  });
}

function glassTexture() {
  const t = canvasTexture(256, 512, (g) => {
    g.fillStyle = "#2f6f9a";
    g.fillRect(0, 0, 256, 512);
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 6; x++) {
        const lit = (x * 7 + y * 13) % 5 === 0;
        g.fillStyle = lit ? "#fff3c4" : y % 2 ? "#8fd0f2" : "#a9dcf6";
        g.fillRect(8 + x * 41, 8 + y * 31, 33, 23);
      }
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

function loftTexture() {
  return canvasTexture(512, 384, (g) => {
    g.fillStyle = "#ff9b54";
    g.fillRect(0, 0, 512, 384);
    // Brick lines
    g.strokeStyle = "rgba(120,50,10,0.18)";
    for (let y = 0; y < 384; y += 16) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(512, y);
      g.stroke();
    }
    // Big factory windows
    for (let row = 0; row < 2; row++) {
      for (let x = 0; x < 4; x++) {
        g.fillStyle = "#10223a";
        g.fillRect(28 + x * 122, 40 + row * 170, 100, 120);
        g.fillStyle = "#bfe6fb";
        for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) g.fillRect(32 + x * 122 + i * 33, 44 + row * 170 + j * 39, 29, 35);
      }
    }
  });
}

function skylineTexture() {
  return canvasTexture(1024, 512, (g) => {
    const sky = g.createLinearGradient(0, 0, 0, 512);
    sky.addColorStop(0, "#8fd0f2");
    sky.addColorStop(1, "#e6f6ff");
    g.fillStyle = sky;
    g.fillRect(0, 0, 1024, 512);
    const heights = [220, 300, 180, 360, 260, 320, 200, 280, 340, 240];
    heights.forEach((h, i) => {
      g.fillStyle = i % 2 ? "#6fa9cf" : "#88bcdc";
      g.fillRect(i * 104, 512 - h, 92, h);
      g.fillStyle = "rgba(255,255,255,0.5)";
      for (let y = 512 - h + 14; y < 500; y += 26) for (let x = i * 104 + 10; x < i * 104 + 84; x += 22) g.fillRect(x, y, 12, 14);
    });
  });
}

function screenTexture() {
  return canvasTexture(640, 400, (g) => {
    g.fillStyle = "#eef7fd";
    g.fillRect(0, 0, 640, 400);
    g.fillStyle = "#10223a";
    g.fillRect(0, 0, 640, 54);
    g.fillStyle = "#ffffff";
    g.font = "bold 28px system-ui, sans-serif";
    g.fillText("Dat-A Journey · Chapter 1", 22, 37);
    // The journey path
    g.strokeStyle = "#4fb3e8";
    g.lineWidth = 10;
    g.lineCap = "round";
    g.beginPath();
    const points: [number, number][] = [];
    for (let i = 0; i < 11; i++) {
      const x = 60 + (i % 2 ? 1 : 0) * 0 + i * 52;
      const y = 230 + Math.sin(i * 1.1) * 90;
      points.push([x, y]);
      if (i === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.stroke();
    points.forEach(([x, y], i) => {
      g.beginPath();
      g.arc(x, y, i === 10 ? 24 : 18, 0, Math.PI * 2);
      g.fillStyle = i === 0 ? "#ff7a1a" : i === 10 ? "#10223a" : "#ffffff";
      g.fill();
      g.lineWidth = 4;
      g.strokeStyle = "#10223a";
      g.stroke();
      g.fillStyle = i === 0 || i === 10 ? "#ffffff" : "#10223a";
      g.font = "bold 18px system-ui, sans-serif";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(i === 10 ? "★" : String(i + 1), x, y + 1);
    });
  });
}

function letterTexture() {
  return canvasTexture(512, 640, (g) => {
    g.fillStyle = "#ffffff";
    g.fillRect(0, 0, 512, 640);
    g.fillStyle = "#ff7a1a";
    g.fillRect(0, 0, 512, 18);
    g.fillStyle = "#10223a";
    g.font = "bold 44px system-ui, sans-serif";
    g.fillText("Job offer", 40, 100);
    g.fillStyle = "#9fb3c8";
    for (let i = 0; i < 9; i++) g.fillRect(40, 150 + i * 42, i % 3 === 2 ? 260 : 430, 14);
    g.fillStyle = "#ff7a1a";
    g.beginPath();
    g.arc(420, 560, 40, 0, Math.PI * 2);
    g.fill();
  });
}

// ---------- shapes ----------

function mat(color: string, extra: THREE.MeshStandardMaterialParameters = {}) {
  return new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.85, ...extra });
}

function box(w: number, h: number, d: number, material: THREE.Material, x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

type Look = { skin: string; hair: string; suit: string; shirt: string; accent: string; longHair?: boolean; skirt?: boolean };

/** A low-poly person, about 1.75 m tall, facing +z. Legs and arms swing from hips and shoulders. */
function makePerson(look: Look): Person {
  const person = new THREE.Group() as Person;
  const skin = mat(look.skin);
  const suit = mat(look.suit);
  const hair = mat(look.hair);

  const body = new THREE.Group();
  body.position.y = 0.92;
  person.add(body);

  // Torso and shirt front
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.42, 3, 8), suit);
  torso.position.y = 0.33;
  torso.castShadow = true;
  body.add(torso);
  body.add(box(0.14, 0.34, 0.02, mat(look.shirt), 0, 0.42, 0.19));
  body.add(box(0.05, 0.24, 0.02, mat(look.accent), 0, 0.4, 0.205));
  if (look.skirt) {
    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.27, 0.3, 8), suit);
    skirt.position.y = -0.02;
    skirt.castShadow = true;
    body.add(skirt);
  }

  // Head
  const head = new THREE.Group();
  head.position.y = 0.86;
  body.add(head);
  const face = new THREE.Mesh(new THREE.IcosahedronGeometry(0.15, 1), skin);
  face.scale.set(1, 1.12, 1);
  face.castShadow = true;
  head.add(face);
  const eyes = mat(COLORS.ink);
  [-0.05, 0.05].forEach((x) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), eyes);
    eye.position.set(x, 0.02, 0.135);
    head.add(eye);
  });
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.008, 4, 8, Math.PI), mat("#b5523b"));
  smile.position.set(0, -0.045, 0.135);
  smile.rotation.z = Math.PI;
  head.add(smile);
  const top = new THREE.Mesh(new THREE.SphereGeometry(0.165, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2), hair);
  top.position.y = 0.02;
  top.scale.set(1, 1.05, 1.05);
  head.add(top);
  if (look.longHair) {
    head.add(box(0.33, 0.36, 0.12, hair, 0, -0.1, -0.1));
    const bun = new THREE.Mesh(new THREE.IcosahedronGeometry(0.08, 0), hair);
    bun.position.set(0, 0.14, -0.13);
    head.add(bun);
  }

  // Arms (pivot at the shoulder)
  const arms: THREE.Object3D[] = [];
  [-1, 1].forEach((side) => {
    const pivot = new THREE.Group();
    pivot.position.set(0.25 * side, 0.6, 0);
    const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.4, 2, 6), suit);
    sleeve.position.y = -0.24;
    sleeve.castShadow = true;
    pivot.add(sleeve);
    const hand = new THREE.Mesh(new THREE.IcosahedronGeometry(0.055, 0), skin);
    hand.position.y = -0.5;
    pivot.add(hand);
    body.add(pivot);
    arms.push(pivot);
  });

  // Legs (pivot at the hip)
  const legs: THREE.Object3D[] = [];
  const trousers = look.skirt ? skin : suit;
  [-1, 1].forEach((side) => {
    const pivot = new THREE.Group();
    pivot.position.set(0.1 * side, 0, 0);
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.68, 2, 6), trousers);
    leg.position.y = -0.42;
    leg.castShadow = true;
    pivot.add(leg);
    pivot.add(box(0.13, 0.08, 0.24, mat(COLORS.ink), 0, -0.86, 0.05));
    body.add(pivot);
    legs.push(pivot);
  });

  person.userData = { legs, arms, body, walking: false, waving: false, seated: false, shaking: false, phase: 0, walkSpeed: 1.5 };
  return person;
}

function makeBadge() {
  const badge = new THREE.Group();
  const strap = mat(COLORS.skyBlue);
  badge.add(box(0.025, 0.3, 0.01, strap, -0.06, 0.52, 0.205));
  badge.add(box(0.025, 0.3, 0.01, strap, 0.06, 0.52, 0.205));
  badge.add(box(0.13, 0.17, 0.015, mat(COLORS.white), 0, 0.32, 0.22));
  badge.add(box(0.13, 0.04, 0.016, mat(COLORS.ember), 0, 0.39, 0.221));
  badge.scale.setScalar(0.001);
  return badge;
}

function tree(x: number, z: number) {
  const g = new THREE.Group();
  g.add(box(0.2, 1.2, 0.2, mat("#8a5a3b"), 0, 0.6, 0));
  const top = new THREE.Mesh(new THREE.IcosahedronGeometry(0.9, 0), mat("#4caf6a"));
  top.position.y = 1.8;
  top.castShadow = true;
  g.add(top);
  g.position.set(x, 0, z);
  return g;
}

function plant(x: number, z: number, parent: THREE.Object3D) {
  parent.add(box(0.35, 0.4, 0.35, mat(COLORS.white), x, 0.2, z));
  const leaves = new THREE.Mesh(new THREE.IcosahedronGeometry(0.35, 0), mat("#4caf6a"));
  leaves.position.set(x, 0.75, z);
  leaves.castShadow = true;
  parent.add(leaves);
}

function chair(x: number, z: number, facing: number, color: string) {
  const c = new THREE.Group();
  const m = mat(color);
  c.add(box(0.5, 0.08, 0.5, m, 0, 0.46, 0));
  c.add(box(0.5, 0.55, 0.07, m, 0, 0.75, -0.22));
  c.add(box(0.06, 0.46, 0.06, mat("#55616f"), 0, 0.23, 0));
  c.position.set(x, 0, z);
  c.rotation.y = facing;
  return c;
}

// ---------- the world ----------

export class IntroWorld {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(45, 1, 0.05, 400);
  private look = new THREE.Vector3();
  private tweens: Tween[] = [];
  private frame = 0;
  private last = 0;
  private resize: ResizeObserver;
  private people: Record<Avatar, Person>;
  private hr: Person;
  private sarah: Person;
  private player: Person | null = null;
  private follow: Person | null = null;
  private arrow: THREE.Mesh;
  private envelope: THREE.Group;
  private letter: THREE.Mesh;
  private roomWall: THREE.MeshStandardMaterial;
  private roomSign: THREE.MeshBasicMaterial;
  private signs: Record<Pathway, THREE.Texture>;
  private pathway: Pathway = "corporate";
  private colleagues: Person[] = [];
  private spareModels: Partial<Record<Avatar, THREE.Object3D>> = {};
  private clips: THREE.AnimationClip[] = [];
  private places: { street: THREE.Group; room: THREE.Group; office: THREE.Group } = {} as never;

  constructor(
    private canvas: HTMLCanvasElement,
    private reducedMotion: boolean,
  ) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "low-power" });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.scene.background = new THREE.Color(COLORS.sky);
    this.scene.fog = new THREE.Fog(COLORS.sky, 45, 150);
    this.scene.add(new THREE.HemisphereLight("#ffffff", "#c9d8e4", 1.6));
    const sun = new THREE.DirectionalLight("#fff4e0", 2.2);
    sun.position.set(12, 25, 14);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, far: 80 });
    this.scene.add(sun);
    // Lights for the two indoor places, which the sun's shadow box doesn't reach.
    [ROOM, DESK].forEach((p) => {
      const lamp = new THREE.PointLight("#fff8ee", 18, 16, 1.5);
      lamp.position.set(p.x, 3.2, p.z);
      this.scene.add(lamp);
    });

    this.signs = {
      startup: signTexture("SoulMart Labs", COLORS.ink, COLORS.white),
      corporate: signTexture("SoulMart HQ", COLORS.white, COLORS.ink),
    };

    this.buildStreet();
    const room = this.buildRoom();
    this.roomWall = room.wall;
    this.roomSign = room.sign;
    this.envelope = room.envelope;
    this.letter = room.letter;
    this.buildOffice();

    this.people = {
      woman: makePerson({ skin: "#e8b48f", hair: "#2b1d14", suit: COLORS.ink, shirt: COLORS.white, accent: COLORS.ember, longHair: true, skirt: true }),
      man: makePerson({ skin: "#c98e66", hair: "#1d140e", suit: COLORS.ink, shirt: COLORS.white, accent: COLORS.ember }),
    };
    this.people.woman.position.set(-0.75, 0, 4.6);
    this.people.man.position.set(0.75, 0, 4.6);
    Object.values(this.people).forEach((p) => {
      const badge = makeBadge();
      p.userData.body.add(badge);
      p.userData.badge = badge;
      this.scene.add(p);
    });

    // HR manager, seated behind the meeting table, facing the door.
    this.hr = makePerson({ skin: "#a8714f", hair: "#3a2416", suit: "#2f7d6d", shirt: "#f7f2e8", accent: COLORS.skyBlue, longHair: true });
    this.hr.position.set(ROOM.x, 0, ROOM.z - 2.05);
    this.sit(this.hr);
    this.scene.add(this.hr);

    // Sarah, the player's manager, standing by the desk.
    this.sarah = makePerson({ skin: "#f0c3a0", hair: "#8a4b2a", suit: "#5a4fcf", shirt: COLORS.white, accent: COLORS.ember, longHair: true, skirt: true });
    this.sarah.position.set(DESK.x + 1.25, 0, DESK.z - 0.1);
    this.sarah.rotation.y = 0.7;
    this.scene.add(this.sarah);

    // A bouncing arrow that points at the building the player is looking at.
    this.arrow = new THREE.Mesh(new THREE.ConeGeometry(0.6, 1.2, 4), mat(COLORS.ember, { emissive: COLORS.ember, emissiveIntensity: 0.4 }));
    this.arrow.rotation.x = Math.PI;
    this.arrow.visible = false;
    this.scene.add(this.arrow);

    this.showPlace("street");
    this.setCamera(new THREE.Vector3(0, 1.55, 9.2), new THREE.Vector3(0, 1.1, 4.4));
    this.resize = new ResizeObserver(() => this.fit());
    this.resize.observe(canvas.parentElement ?? canvas);
    this.fit();
  }

  // ---------- places ----------

  private buildStreet() {
    const s = new THREE.Group();
    s.position.copy(STREET);
    const plaza = new THREE.Mesh(new THREE.PlaneGeometry(220, 220), mat("#dcebd9"));
    plaza.rotation.x = -Math.PI / 2;
    plaza.receiveShadow = true;
    s.add(plaza);
    const road = new THREE.Mesh(new THREE.PlaneGeometry(220, 5), mat("#3a4656"));
    road.rotation.x = -Math.PI / 2;
    road.position.set(0, 0.01, 0.8);
    road.receiveShadow = true;
    s.add(road);
    for (let x = -60; x < 60; x += 4) {
      const dash = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.15), mat(COLORS.white));
      dash.rotation.x = -Math.PI / 2;
      dash.position.set(x, 0.02, 0.8);
      s.add(dash);
    }
    // Crossing in front of each building
    [DOORS.startup.x, DOORS.corporate.x].forEach((x) => {
      for (let i = -2; i <= 2; i++) {
        const stripe = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 4.6), mat(COLORS.white));
        stripe.rotation.x = -Math.PI / 2;
        stripe.position.set(x + i * 0.7, 0.025, 0.8);
        s.add(stripe);
      }
    });
    s.add(box(220, 0.12, 3.2, mat("#eef2f5"), 0, 0.06, 4.8));
    s.add(box(220, 0.12, 2.6, mat("#eef2f5"), 0, 0.06, -3));

    // The start-up: a converted brick loft with a roof garden.
    const loft = box(8, 7, 6, new THREE.MeshStandardMaterial({ map: loftTexture(), flatShading: true }), -8, 3.5, -8.4);
    s.add(loft);
    s.add(box(8.2, 0.3, 6.2, mat(COLORS.ink), -8, 7.1, -8.4));
    s.add(box(1.6, 2.4, 0.2, mat(COLORS.ink), DOORS.startup.x, 1.2, -5.35));
    s.add(box(1.3, 2.1, 0.05, mat("#8fd0f2"), DOORS.startup.x, 1.1, -5.22));
    const loftSign = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 1.1), new THREE.MeshBasicMaterial({ map: this.signsOrDraw("startup") }));
    loftSign.position.set(-8, 3.1, -5.3);
    s.add(loftSign);
    for (let i = 0; i < 4; i++) {
      const bush = new THREE.Mesh(new THREE.IcosahedronGeometry(0.55, 0), mat("#4caf6a"));
      bush.position.set(-10.8 + i * 1.8, 7.6, -8.4 + (i % 2 ? 1.2 : -1.2));
      s.add(bush);
    }
    // Bunting
    for (let i = 0; i < 9; i++) {
      const flag = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.35, 3), mat(i % 2 ? COLORS.ember : COLORS.skyBlue));
      flag.rotation.x = Math.PI;
      flag.position.set(-11.6 + i * 0.9, 4.8 - Math.sin((i / 8) * Math.PI) * 0.4, -5.2);
      s.add(flag);
    }

    // The big corporation: a glass tower.
    const glass = glassTexture();
    glass.repeat.set(2, 6);
    const tower = box(9, 34, 9, new THREE.MeshStandardMaterial({ map: glass, roughness: 0.3, metalness: 0.2 }), 8, 17, -11.4);
    s.add(tower);
    s.add(box(9.6, 0.6, 9.6, mat(COLORS.ink), 8, 34.2, -11.4));
    s.add(box(9.4, 3.2, 0.4, mat(COLORS.white), 8, 1.6, -6.85));
    s.add(box(2.4, 2.6, 0.1, mat("#8fd0f2"), DOORS.corporate.x, 1.3, -6.62));
    const towerSign = new THREE.Mesh(new THREE.PlaneGeometry(5, 1.25), new THREE.MeshBasicMaterial({ map: this.signsOrDraw("corporate") }));
    towerSign.position.set(8, 4.3, -6.85);
    s.add(towerSign);
    [6.2, 9.8].forEach((x) => plant(x, -6.1, s));

    // Background city, trees, lamps and clouds
    for (let i = 0; i < 14; i++) {
      const h = 8 + ((i * 37) % 19);
      const x = -60 + i * 9.5;
      if (Math.abs(x + 8) < 6 || Math.abs(x - 8) < 7) continue;
      s.add(box(7, h, 7, mat(i % 2 ? "#a9cfe6" : "#c3dff0"), x, h / 2, -22 - (i % 3) * 6));
    }
    [-15, -3, 3, 15, 22, -22].forEach((x) => s.add(tree(x, 6.8)));
    [-13, 13].forEach((x) => {
      s.add(box(0.12, 3.4, 0.12, mat("#55616f"), x, 1.7, 3.4));
      s.add(box(0.6, 0.15, 0.3, mat("#fff3c4", { emissive: "#fff3c4", emissiveIntensity: 0.5 }), x, 3.45, 3.4));
    });
    for (let i = 0; i < 6; i++) {
      const cloud = new THREE.Group();
      for (let j = 0; j < 3; j++) {
        const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(1.4 - j * 0.25, 0), mat(COLORS.white));
        puff.position.set(j * 1.4, (j % 2) * 0.4, 0);
        cloud.add(puff);
      }
      cloud.position.set(-40 + i * 16, 24 + (i % 3) * 4, -40 - (i % 2) * 10);
      s.add(cloud);
    }
    this.scene.add(s);
    this.places.street = s;
  }

  private signsOrDraw(p: Pathway) {
    return this.signs[p];
  }

  private buildRoom() {
    const r = new THREE.Group();
    r.position.copy(ROOM);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), mat("#d9c7ad"));
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    r.add(floor);
    const wall = mat("#f4f7fb");
    r.add(box(10, 3.6, 0.2, wall, 0, 1.8, -4));
    r.add(box(0.2, 3.6, 10, wall, -5, 1.8, 1));
    r.add(box(0.2, 3.6, 10, wall, 5, 1.8, 1));
    r.add(box(3.8, 3.6, 0.2, wall, -3.1, 1.8, 6));
    r.add(box(3.8, 3.6, 0.2, wall, 3.1, 1.8, 6));
    // Window wall with the city outside
    const view = new THREE.Mesh(new THREE.PlaneGeometry(6, 2.2), new THREE.MeshBasicMaterial({ map: skylineTexture() }));
    view.position.set(0, 2, -3.88);
    r.add(view);
    for (let i = 0; i < 4; i++) r.add(box(0.08, 2.3, 0.1, mat(COLORS.ink), -3 + i * 2, 2, -3.84));
    // Company sign on the side wall
    const signMat = new THREE.MeshBasicMaterial({ map: this.signs.corporate });
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.6), signMat);
    sign.position.set(-4.88, 2.5, 0);
    sign.rotation.y = Math.PI / 2;
    r.add(sign);
    // Meeting table and chairs
    r.add(box(2.6, 0.08, 1.4, mat("#ffffff"), 0, 0.76, -1.2));
    r.add(box(0.1, 0.74, 0.1, mat("#55616f"), -1.1, 0.37, -1.2));
    r.add(box(0.1, 0.74, 0.1, mat("#55616f"), 1.1, 0.37, -1.2));
    r.add(chair(0, -2.15, 0, COLORS.ink));
    r.add(chair(0, -0.15, Math.PI, COLORS.ember));
    // A laptop and a coffee cup for the HR manager
    r.add(box(0.5, 0.02, 0.35, mat("#9aa7b4"), 0.75, 0.81, -1.6));
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.045, 0.11, 8), mat(COLORS.ember));
    cup.position.set(-0.8, 0.86, -1.55);
    r.add(cup);
    plant(-4.2, -3.2, r);
    plant(4.2, -3.2, r);

    // The offer: an envelope that slides across the table, and the letter inside.
    const envelope = new THREE.Group();
    envelope.add(box(0.5, 0.02, 0.34, mat(COLORS.white), 0, 0, 0));
    const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.022, 10), mat(COLORS.ember));
    seal.position.set(0, 0.005, 0.02);
    envelope.add(seal);
    envelope.position.set(0, 0.81, -1.75);
    r.add(envelope);
    const letter = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.5), new THREE.MeshBasicMaterial({ map: letterTexture(), side: THREE.DoubleSide }));
    letter.rotation.x = -Math.PI / 2;
    letter.position.set(0, 0.79, -0.65);
    letter.visible = false;
    r.add(letter);

    this.scene.add(r);
    this.places.room = r;
    return { wall, sign: signMat, envelope, letter };
  }

  private buildOffice() {
    const o = new THREE.Group();
    o.position.copy(DESK);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(18, 14), mat("#c9d6e3"));
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    o.add(floor);
    const wall = mat("#f4f7fb");
    o.add(box(18, 3.6, 0.2, wall, 0, 1.8, -4));
    o.add(box(0.2, 3.6, 14, wall, -9, 1.8, 3));
    o.add(box(0.2, 3.6, 14, wall, 9, 1.8, 3));
    const view = new THREE.Mesh(new THREE.PlaneGeometry(14, 2.4), new THREE.MeshBasicMaterial({ map: skylineTexture() }));
    view.position.set(0, 2, -3.88);
    o.add(view);
    // A team wins board
    o.add(box(2.2, 1.3, 0.06, mat(COLORS.white), -6, 2, -3.85));
    for (let i = 0; i < 4; i++) o.add(box(0.3, 0.3 + i * 0.22, 0.05, mat(i === 3 ? COLORS.ember : COLORS.skyBlue), -6.75 + i * 0.5, 1.5 + (0.3 + i * 0.22) / 2, -3.8));

    // Desks: the player's in the middle, colleagues either side.
    const desk = (x: number, z: number, screen?: THREE.Texture) => {
      o.add(box(1.7, 0.06, 0.85, mat(COLORS.white), x, 0.75, z - 0.5));
      o.add(box(0.06, 0.72, 0.8, mat("#9aa7b4"), x - 0.8, 0.36, z - 0.5));
      o.add(box(0.06, 0.72, 0.8, mat("#9aa7b4"), x + 0.8, 0.36, z - 0.5));
      o.add(box(0.95, 0.6, 0.05, mat(COLORS.ink), x, 1.15, z - 0.78));
      o.add(box(0.08, 0.3, 0.08, mat(COLORS.ink), x, 0.92, z - 0.8));
      const glow = new THREE.Mesh(
        new THREE.PlaneGeometry(0.88, 0.53),
        new THREE.MeshBasicMaterial({ map: screen ?? null, color: screen ? "#ffffff" : "#8fd0f2" }),
      );
      glow.position.set(x, 1.15, z - 0.75);
      o.add(glow);
      o.add(box(0.45, 0.02, 0.15, mat("#55616f"), x, 0.79, z - 0.35));
      o.add(chair(x, z + 0.25, Math.PI, COLORS.ember));
    };
    desk(0, 0, screenTexture());
    [-3.2, 3.2].forEach((x) => desk(x, 0));
    [-6.4, -3.2].forEach((x) => desk(x, 2.2));
    plant(-8.2, -3.2, o);
    plant(8.2, -3.2, o);
    this.scene.add(o);
    this.places.office = o;

    // Two colleagues hard at work.
    const colleagues: [number, number, Look][] = [
      [-3.2, 0.25, { skin: "#8d5a3c", hair: "#111111", suit: "#2f7d6d", shirt: COLORS.white, accent: COLORS.skyBlue }],
      [3.2, 0.25, { skin: "#f0c3a0", hair: "#d8a24a", suit: COLORS.skyBlue, shirt: COLORS.white, accent: COLORS.ink, longHair: true }],
    ];
    colleagues.forEach(([x, z, look]) => {
      const c = makePerson(look);
      c.position.set(x, 0, z);
      c.rotation.y = Math.PI;
      this.sit(c);
      o.add(c);
      this.colleagues.push(c);
    });
  }

  /**
   * Loads the realistic people and their moves (about 2 MB), then swaps them in
   * for the low-poly ones. Reports progress from 0 to 1. If anything fails, the
   * low-poly people stay, so the intro still works.
   */
  async load(onProgress?: (fraction: number) => void) {
    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);
    const entries = Object.entries(MODEL_FILES);
    let done = 0;
    const results = await Promise.all(
      entries.map(async ([key, url]) => {
        const gltf = await loader.loadAsync(url);
        done += 1;
        onProgress?.(done / entries.length);
        return [key, gltf] as const;
      }),
    );
    const files = Object.fromEntries(results);
    this.clips = files.moves.animations.map((clip) => {
      if (clip.name !== "walk") return clip;
      // Keep the walk on the spot: the code moves the person, not the animation.
      const walk = clip.clone();
      const hips = walk.tracks.find((t) => t.name.endsWith("Hips.position"));
      if (hips) for (let i = 0; i < hips.values.length; i += 3) {
        hips.values[i] = hips.values[0];
        hips.values[i + 2] = hips.values[2];
      }
      return walk;
    });
    this.attachModel(this.people.woman, files.woman.scene);
    this.attachModel(this.people.man, files.man.scene);
    this.attachModel(this.hr, files.hr.scene);
    this.attachModel(this.sarah, files.sarah.scene);
    // Colleagues: a copy of HR (who works upstairs), and a copy of whichever
    // player character wasn't chosen (set in showPathways).
    this.attachModel(this.colleagues[0], cloneSkinned(files.hr.scene));
    this.spareModels = { woman: cloneSkinned(files.woman.scene), man: cloneSkinned(files.man.scene) };
  }

  private attachModel(p: Person, model: THREE.Object3D) {
    const u = p.userData;
    if (u.model) {
      p.remove(u.model.root);
      u.model.mixer.stopAllAction();
    }
    model.scale.setScalar(0.01); // Mixamo works in centimetres
    model.traverse((o) => {
      if (o instanceof THREE.Mesh) {
        o.castShadow = true;
        o.receiveShadow = true;
        o.frustumCulled = false;
      }
    });
    u.body.visible = false;
    p.add(model);
    const mixer = new THREE.AnimationMixer(model);
    const actions: Record<string, THREE.AnimationAction> = {};
    for (const clip of this.clips) {
      const action = mixer.clipAction(clip);
      if (clip.name === "standToSit") {
        action.setLoop(THREE.LoopOnce, 1);
        action.clampWhenFinished = true;
      }
      actions[clip.name] = action;
    }
    u.model = { mixer, actions, playing: "", root: model };
    // The staff badge hangs on the chest bone, so it moves with the body.
    if (u.badge) {
      let chest: THREE.Object3D | undefined;
      model.traverse((o) => {
        if (!chest && /Spine2$/.test(o.name)) chest = o;
      });
      if (chest) {
        const badge = u.badge;
        const shown = badge.scale.x > 0.5;
        badge.removeFromParent();
        const holder = new THREE.Group();
        holder.add(badge);
        holder.scale.setScalar(100);
        holder.position.set(0, -47, -8.5);
        chest.add(holder);
        badge.scale.setScalar(shown ? 1 : 0.001);
      }
    }
    this.play(p, p.userData.seated ? "sit" : "idle", 0);
  }

  private play(p: Person, name: string, fade = 0.35) {
    const m = p.userData.model;
    if (!m || m.playing === name) return;
    const next = m.actions[name] ?? m.actions.idle;
    if (!next) return;
    const prev = m.actions[m.playing];
    next.reset().play();
    if (prev && fade > 0) prev.crossFadeTo(next, this.reducedMotion ? 0.01 : fade, false);
    else if (prev) prev.stop();
    m.playing = name;
  }

  /** Draws only the place the player is in, so far-off rooms don't show through the sky. */
  private showPlace(place: "street" | "room" | "office") {
    (Object.keys(this.places) as (keyof typeof this.places)[]).forEach((k) => (this.places[k].visible = k === place));
    this.hr.visible = place === "room";
    this.sarah.visible = place === "office";
  }

  // ---------- animation helpers ----------

  start() {
    const loop = (now: number) => {
      const dt = this.last ? Math.min(0.05, (now - this.last) / 1000) : 0;
      this.last = now;
      this.tick(now, dt);
      this.renderer.render(this.scene, this.camera);
      this.frame = requestAnimationFrame(loop);
    };
    this.frame = requestAnimationFrame(loop);
  }

  dispose() {
    cancelAnimationFrame(this.frame);
    this.resize.disconnect();
    this.scene.traverse((o) => {
      if (o instanceof THREE.Mesh) {
        o.geometry.dispose();
        const m = o.material as THREE.Material & { map?: THREE.Texture | null };
        m.map?.dispose();
        m.dispose();
      }
    });
    this.renderer.dispose();
  }

  private fit() {
    const parent = this.canvas.parentElement ?? this.canvas;
    const w = parent.clientWidth || window.innerWidth;
    const h = parent.clientHeight || window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    // Portrait phones see less from side to side, so widen the view.
    this.camera.fov = this.camera.aspect < 0.8 ? 64 : this.camera.aspect < 1.2 ? 54 : 45;
    // On phones the questions cover the bottom half, so lift the scene into the top half.
    if (this.camera.aspect < 0.8) this.camera.setViewOffset(w, h, 0, h * 0.17, w, h);
    else this.camera.clearViewOffset();
    this.camera.updateProjectionMatrix();
  }

  private tick(now: number, dt: number) {
    for (const t of [...this.tweens]) {
      const k = t.duration <= 0 ? 1 : Math.min(1, (now - t.start) / t.duration);
      t.step(ease(k));
      if (k >= 1) {
        this.tweens.splice(this.tweens.indexOf(t), 1);
        t.done();
      }
    }
    const people = [...Object.values(this.people), this.hr, this.sarah];
    for (const p of [...people, ...this.colleagues]) {
      const u = p.userData;
      if (u.model) {
        const want = u.walking ? "walk" : u.shaking ? "handshake" : u.waving ? "wave" : u.seated ? "sit" : "idle";
        this.play(p, want);
        if (u.model.actions.walk) u.model.actions.walk.timeScale = u.walkSpeed / MODEL_WALK_SPEED;
        u.model.mixer.update(this.reducedMotion && !u.seated ? 0 : dt);
        continue;
      }
      u.phase += dt * (u.walking ? 9 : 2);
      if (u.walking && !this.reducedMotion) {
        const swing = Math.sin(u.phase) * 0.55;
        u.legs[0].rotation.x = swing;
        u.legs[1].rotation.x = -swing;
        u.arms[0].rotation.x = -swing * 0.8;
        u.arms[1].rotation.x = swing * 0.8;
        u.body.position.y = (u.seated ? 0.5 : 0.92) + Math.abs(Math.cos(u.phase)) * 0.04;
      } else if (!u.seated) {
        u.legs.forEach((l) => (l.rotation.x *= 0.8));
        u.arms[0].rotation.x *= 0.8;
        u.body.position.y = 0.92 + (this.reducedMotion ? 0 : Math.sin(u.phase) * 0.006);
      }
      if (u.waving && !this.reducedMotion) {
        u.arms[1].rotation.z = 2.6 + Math.sin(u.phase * 4) * 0.35;
      } else if (!u.seated) {
        u.arms[1].rotation.z *= 0.85;
        u.arms[1].rotation.x *= 0.8;
      }
    }
    if (this.arrow.visible) this.arrow.position.y = this.arrow.userData.base + (this.reducedMotion ? 0 : Math.sin(now / 250) * 0.35);
    if (this.follow) {
      const p = this.follow.position;
      const back = new THREE.Vector3(0, 0, 1).applyAxisAngle(new THREE.Vector3(0, 1, 0), this.follow.rotation.y);
      const target = p.clone().addScaledVector(back, -6).add(new THREE.Vector3(0, 3.2, 0));
      this.camera.position.lerp(target, Math.min(1, dt * 3));
      this.look.lerp(p.clone().add(new THREE.Vector3(0, 1.3, 0)).addScaledVector(back, 3), Math.min(1, dt * 4));
    }
    this.camera.lookAt(this.look);
  }

  private animate(ms: number, step: (k: number) => void): Promise<void> {
    return new Promise((resolve) => {
      this.tweens.push({ start: performance.now(), duration: this.reducedMotion ? 0 : ms, step, done: resolve });
    });
  }

  private wait(ms: number) {
    return this.animate(ms, () => {});
  }

  private setCamera(pos: THREE.Vector3, look: THREE.Vector3) {
    this.camera.position.copy(pos);
    this.look.copy(look);
    this.camera.lookAt(this.look);
  }

  private moveCamera(pos: THREE.Vector3, look: THREE.Vector3, ms: number) {
    const fromPos = this.camera.position.clone();
    const fromLook = this.look.clone();
    return this.animate(ms, (k) => {
      this.camera.position.lerpVectors(fromPos, pos, k);
      this.look.lerpVectors(fromLook, look, k);
    });
  }

  private sit(p: Person) {
    p.userData.seated = true;
    p.userData.body.position.y = 0.5;
    p.userData.legs.forEach((l) => (l.rotation.x = -Math.PI / 2));
    p.userData.arms.forEach((a) => (a.rotation.x = -0.9));
  }

  private stand(p: Person) {
    p.userData.seated = false;
    p.userData.body.position.y = 0.92;
    p.userData.legs.forEach((l) => (l.rotation.x = 0));
    p.userData.arms.forEach((a) => (a.rotation.x = 0));
  }

  /** Walks a person through the points (y ignored), turning to face each leg of the walk. */
  private async walk(p: Person, points: THREE.Vector3[], speed = 1.5) {
    for (const target of points) {
      const from = p.position.clone();
      const to = new THREE.Vector3(target.x, 0, target.z);
      const distance = from.distanceTo(to);
      if (distance < 0.01) continue;
      const heading = Math.atan2(to.x - from.x, to.z - from.z);
      await this.turn(p, heading, 220);
      p.userData.walking = true;
      p.userData.walkSpeed = speed;
      await this.animate((distance / speed) * 1000, (k) => p.position.lerpVectors(from, to, k));
      p.userData.walking = false;
    }
  }

  private turn(p: Person, heading: number, ms: number) {
    const from = p.rotation.y;
    let delta = heading - from;
    delta = Math.atan2(Math.sin(delta), Math.cos(delta));
    return this.animate(ms, (k) => (p.rotation.y = from + delta * k));
  }

  // ---------- the steps the page asks for ----------

  /** Step 1: both characters on the pavement. The chosen one waves. */
  chooseCharacter(avatar: Avatar) {
    (Object.keys(this.people) as Avatar[]).forEach((a) => {
      const p = this.people[a];
      p.userData.waving = a === avatar;
      p.scale.setScalar(a === avatar ? 1.06 : 1);
    });
  }

  /** Step 2: the other character leaves; the camera rises to show both companies. */
  async showPathways(avatar: Avatar) {
    this.player = this.people[avatar];
    const otherAvatar: Avatar = avatar === "woman" ? "man" : "woman";
    const other = this.people[otherAvatar];
    const spare = this.spareModels[otherAvatar];
    if (spare && this.colleagues[1]) this.attachModel(this.colleagues[1], spare);
    this.player.userData.waving = false;
    this.player.scale.setScalar(1);
    other.visible = false;
    this.walk(this.player, [new THREE.Vector3(0, 0, 4.6)], 1.2).then(() => this.turn(this.player!, Math.PI, 300));
    const wide = this.camera.aspect > 1.2;
    const tall = this.camera.aspect < 0.8;
    await this.moveCamera(new THREE.Vector3(wide ? 4.5 : 0, tall ? 9 : 6.5, tall ? 30 : 19), new THREE.Vector3(wide ? 5 : 0, 4.5, -7), 1800);
  }

  /** Points the arrow at a building while the player is deciding. */
  highlightPathway(pathway: Pathway | null) {
    this.arrow.visible = pathway !== null;
    if (!pathway) return;
    const x = DOORS[pathway].x;
    this.arrow.position.set(x, pathway === "startup" ? 9.4 : 7, DOORS[pathway].z);
    this.arrow.userData.base = this.arrow.position.y;
  }

  /** Step 3: the player crosses the road and walks into the chosen company. */
  async walkIn(pathway: Pathway) {
    if (!this.player) return;
    this.pathway = pathway;
    this.arrow.visible = false;
    this.roomSign.map = this.signs[pathway];
    this.roomSign.needsUpdate = true;
    this.roomWall.color.set(pathway === "startup" ? "#fff1e4" : "#f4f7fb");
    const door = DOORS[pathway];
    this.follow = this.player;
    await this.walk(this.player, [new THREE.Vector3(door.x, 0, 4.2), new THREE.Vector3(door.x, 0, door.z + 1.2), new THREE.Vector3(door.x, 0, door.z + 0.2)], 2.2);
    this.follow = null;
  }

  /** Step 4 (behind a fade): into the meeting room, sit down, HR slides the offer across. */
  async meetHr() {
    const p = this.player;
    if (!p) return;
    this.stand(p);
    this.showPlace("room");
    p.position.set(ROOM.x, 0, ROOM.z + 5.2);
    p.rotation.y = Math.PI;
    this.setCamera(new THREE.Vector3(ROOM.x + 2.2, 2.3, ROOM.z + 3.6), new THREE.Vector3(ROOM.x, 1.1, ROOM.z - 1));
    this.hr.userData.waving = true;
    await this.walk(p, [new THREE.Vector3(ROOM.x, 0, ROOM.z + 0.9), new THREE.Vector3(ROOM.x, 0, ROOM.z - 0.15)], 1.3);
    await this.turn(p, Math.PI, 200);
    this.sit(p);
    this.hr.userData.waving = false;
    await this.moveCamera(new THREE.Vector3(ROOM.x + 1.3, 1.75, ROOM.z + 1.6), new THREE.Vector3(ROOM.x, 1.15, ROOM.z - 1.6), 1200);
  }

  /** Step 5: the envelope slides over and the letter comes out. */
  async openOffer() {
    const from = this.envelope.position.clone();
    const to = new THREE.Vector3(0, 0.81, -0.75);
    await this.animate(900, (k) => this.envelope.position.lerpVectors(from, to, k));
    await this.moveCamera(new THREE.Vector3(ROOM.x + 0.85, 1.55, ROOM.z + 0.05), new THREE.Vector3(ROOM.x + 0.15, 0.95, ROOM.z - 0.8), 1000);
    this.letter.visible = true;
    this.letter.position.set(0, 0.83, -0.75);
    this.letter.rotation.set(-Math.PI / 2, 0, 0);
    await this.animate(700, (k) => {
      this.letter.position.y = 0.83 + k * 0.2;
      this.letter.rotation.x = -Math.PI / 2 + k * 1.0;
      this.letter.rotation.y = k * 0.45;
    });
  }

  /** Step 6: offer signed. Stand, shake hands, and the staff badge appears. */
  async signOffer() {
    const p = this.player;
    if (!p) return;
    this.letter.visible = false;
    this.envelope.visible = false;
    await this.moveCamera(new THREE.Vector3(ROOM.x + 2.9, 1.7, ROOM.z - 0.4), new THREE.Vector3(ROOM.x, 1.2, ROOM.z - 1.1), 800);
    this.stand(p);
    this.stand(this.hr);
    // Step out from the chair to the table, facing HR.
    await this.walk(p, [new THREE.Vector3(ROOM.x + 0.55, 0, ROOM.z - 0.2), new THREE.Vector3(ROOM.x + 0.55, 0, ROOM.z - 0.45)], 1);
    await this.turn(p, Math.PI, 200);
    p.userData.arms[0].rotation.x = -1.1;
    this.hr.userData.arms[1].rotation.x = -1.1;
    p.userData.shaking = true;
    this.hr.userData.shaking = true;
    await this.wait(1600);
    p.userData.shaking = false;
    this.hr.userData.shaking = false;
    const badge = p.userData.badge;
    if (badge) await this.animate(500, (k) => badge.scale.setScalar(Math.max(0.001, k)));
    await this.wait(700);
    this.sit(this.hr);
  }

  /** Step 7 (behind a fade): the office floor. Walk to the desk, sit, and look into the screen. */
  async goToDesk() {
    const p = this.player;
    if (!p) return;
    this.stand(p);
    this.showPlace("office");
    p.position.set(DESK.x + 5, 0, DESK.z + 5);
    p.rotation.y = -Math.PI / 2;
    this.setCamera(new THREE.Vector3(DESK.x + 3.6, 2.6, DESK.z + 5.6), new THREE.Vector3(DESK.x + 1, 1, DESK.z + 0.5));
    this.sarah.userData.waving = true;
    await this.walk(p, [new THREE.Vector3(DESK.x + 1.6, 0, DESK.z + 1.4), new THREE.Vector3(DESK.x, 0, DESK.z + 0.6)], 1.6);
    await this.turn(p, Math.PI, 250);
    p.position.z = DESK.z + 0.35;
    this.sit(p);
    this.sarah.userData.waving = false;
    await this.moveCamera(new THREE.Vector3(DESK.x + 1.5, 1.7, DESK.z + 2), new THREE.Vector3(DESK.x, 1.1, DESK.z - 0.6), 1000);
    await this.wait(500);
  }

  /** Step 8: the camera moves into the computer screen, which shows the journey map. */
  async zoomIntoScreen() {
    await this.moveCamera(new THREE.Vector3(DESK.x, 1.15, DESK.z - 0.18), new THREE.Vector3(DESK.x, 1.15, DESK.z - 0.75), 1600);
  }

  get chosenPathway() {
    return this.pathway;
  }
}

/** True when this browser can draw WebGL. */
export function canUse3d(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
  } catch {
    return false;
  }
}
