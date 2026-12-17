"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uProgress;
  uniform float uPixelRatio;
  uniform vec2 uPointer;

  attribute vec3 aOrigin;
  attribute float aSeed;
  attribute float aSize;
  attribute float aColor;
  attribute float aGlyph;

  varying float vAlpha;
  varying float vColor;
  varying float vPulse;
  varying float vGlyph;

  float ease(float x) {
    x = clamp(x, 0.0, 1.0);
    return 1.0 - pow(1.0 - x, 4.0);
  }

  void main() {
    float local = ease((uProgress - aSeed * 0.42) / 0.58);
    vec3 target = position;
    vec3 origin = aOrigin;

    float scatter = 1.0 - local;
    float wave = sin(uTime * 1.7 + aSeed * 31.0 + target.y * 2.6);
    origin.xz += vec2(cos(aSeed * 79.0), sin(aSeed * 63.0)) * wave * scatter * 0.5;
    vec3 p = mix(origin, target, local);

    float breathe = sin(uTime * 0.85 + target.y * 1.8 + aSeed * 9.0) * 0.018 * local;
    p.xz *= 1.0 + breathe;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = min(15.0, aSize * uPixelRatio * (9.0 / max(1.0, -mv.z)));

    vAlpha = local * (0.62 + aSeed * 0.38);
    vColor = aColor;
    vPulse = 0.62 + 0.38 * sin(uTime * 2.2 + aSeed * 45.0);
    vGlyph = aGlyph;
  }
`;

const fragmentShader = /* glsl */ `
  uniform sampler2D uGlyphAtlas;
  varying float vAlpha;
  varying float vColor;
  varying float vPulse;
  varying float vGlyph;

  void main() {
    vec2 cell = vec2(mod(floor(vGlyph), 8.0), floor(floor(vGlyph) / 8.0));
    vec2 atlasUv = (cell + vec2(gl_PointCoord.x, 1.0 - gl_PointCoord.y)) / 8.0;
    float glyph = texture2D(uGlyphAtlas, atlasUv).a;
    vec2 uv = gl_PointCoord - 0.5;
    float glow = smoothstep(0.65, 0.05, length(uv)) * 0.22;
    if (glyph < 0.06 && glow < 0.08) discard;
    vec3 greenA = vec3(0.08, 0.48, 0.26);
    vec3 greenB = vec3(0.55, 1.0, 0.58);
    vec3 foliage = mix(greenA, greenB, vPulse);
    vec3 gold = vec3(1.0, 0.76, 0.24);
    vec3 redLight = vec3(1.0, 0.045, 0.035);
    vec3 blueLight = vec3(0.08, 0.38, 1.0);
    vec3 greenLight = vec3(0.12, 1.0, 0.28);
    vec3 color = foliage;
    if (vColor > 3.5) color = greenLight;
    else if (vColor > 2.5) color = blueLight;
    else if (vColor > 1.5) color = redLight;
    else if (vColor > 0.5) color = gold;
    gl_FragColor = vec4(color, (glyph + glow) * vAlpha);
  }
`;

const ringVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uProgress;
  attribute float aPhase;
  varying float vAlpha;
  varying float vPhase;

  void main() {
    float reveal = smoothstep(aPhase - 0.12, aPhase + 0.18, uProgress);
    vec3 p = position;
    p.y += sin(uTime * 1.3 + aPhase * 18.0) * 0.008;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
    vAlpha = reveal;
    vPhase = aPhase;
  }
`;

const ringFragmentShader = /* glsl */ `
  uniform float uTime;
  varying float vAlpha;
  varying float vPhase;

  void main() {
    float shimmer = 0.62 + 0.38 * sin(uTime * 2.5 + vPhase * 38.0);
    vec3 color = mix(vec3(0.62, 0.34, 0.06), vec3(1.0, 0.82, 0.35), shimmer);
    gl_FragColor = vec4(color, vAlpha * (0.48 + shimmer * 0.45));
  }
`;

function random(seed: number) {
  const x = Math.sin(seed * 127.1) * 43758.5453123;
  return x - Math.floor(x);
}

function createGlyphAtlas() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const context = canvas.getContext("2d");
  if (!context) return new THREE.Texture();
  context.clearRect(0, 0, 512, 512);
  context.fillStyle = "white";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.font = "bold 47px ui-monospace, SFMono-Regular, Menlo, monospace";
  const glyphs = "01{}[]<>/*+-=AIagentRNDY$#@!?;:()|_^~%&".padEnd(64, ".");
  for (let i = 0; i < 64; i++) {
    const x = (i % 8) * 64 + 32;
    const y = Math.floor(i / 8) * 64 + 34;
    context.fillText(glyphs[i], x, y);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = false;
  return texture;
}

function makeAsciiGeometry(entries: Array<{x:number;y:number;z:number;color:number;seed:number;size:number;glyph:number}>) {
  const positions:number[]=[]; const origins:number[]=[]; const seeds:number[]=[];
  const sizes:number[]=[]; const colors:number[]=[]; const glyphs:number[]=[];
  entries.forEach((entry,index) => {
    positions.push(entry.x,entry.y,entry.z);
    const angle=random(index+21.8)*Math.PI*2;
    const radius=2.8+random(index+73.4)*4.4;
    origins.push(Math.cos(angle)*radius,-2.3+random(index+18.6)*6.7,Math.sin(angle)*radius);
    seeds.push(entry.seed); sizes.push(entry.size); colors.push(entry.color); glyphs.push(entry.glyph);
  });
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute("position",new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute("aOrigin",new THREE.Float32BufferAttribute(origins,3));
  geometry.setAttribute("aSeed",new THREE.Float32BufferAttribute(seeds,1));
  geometry.setAttribute("aSize",new THREE.Float32BufferAttribute(sizes,1));
  geometry.setAttribute("aColor",new THREE.Float32BufferAttribute(colors,1));
  geometry.setAttribute("aGlyph",new THREE.Float32BufferAttribute(glyphs,1));
  return geometry;
}

function buildSculpture(mobile:boolean) {
  const entries:Array<{x:number;y:number;z:number;color:number;seed:number;size:number;glyph:number}>=[];
  const rows=mobile?48:64;
  const cell=mobile?0.067:0.053;
  for(let row=0;row<rows;row++){
    const yN=row/(rows-1);
    const tier=(yN*9)%1;
    const width=Math.max(3,Math.floor((1-yN)*(mobile?43:61)*(0.88+0.12*(1-tier)))+3);
    const radius=(1-yN)*cell*width/2;
    const samples=Math.max(1,Math.ceil(2*Math.PI*radius/cell));
    for(let column=0;column<samples;column++){
      if(random(row*101+column*13+4.2)<0.08) continue;
      const angle=2*Math.PI*(column+0.5*(row%2))/samples;
      const x=radius*Math.cos(angle);
      const y=-1.38+yN*3.42;
      const colorRoll=random(row*53+column*7+8.6);
      const bulb=colorRoll>0.947;
      const color=bulb?2+Math.floor(random(row*17+column*31+3.1)*3):(colorRoll<0.022?1:0);
      entries.push({x,y,z:radius*Math.sin(angle),color,seed:Math.min(.95,yN*.78+random(row*31+column*5)*.18),size:bulb?7.1:5.2+random(row+column)*1.4,glyph:Math.floor(random(row*67+column*23)*48)});
    }
  }
  return makeAsciiGeometry(entries);
}

function buildPresents(mobile:boolean){
  const entries:Array<{x:number;y:number;z:number;color:number;seed:number;size:number;glyph:number}>=[];
  const boxes=[{x:-1.23,w:12,h:8,color:3},{x:.92,w:13,h:9,color:2},{x:.05,w:9,h:6,color:1}];
  const cell=mobile?.064:.055;
  boxes.forEach((box,boxIndex)=>{
    for(let y=0;y<box.h;y++) for(let x=0;x<box.w;x++){
      const ribbon=x===Math.floor(box.w/2)||y===Math.floor(box.h/2);
      entries.push({x:box.x+(x-box.w/2)*cell,y:-1.65+y*cell,z:.14,color:ribbon?1:box.color,seed:.12+boxIndex*.05+random(x+y*box.w)*.08,size:6.2,glyph:Math.floor(random(x*19+y*41+boxIndex)*48)});
    }
  });
  return makeAsciiGeometry(entries);
}

function buildRings() {
  const vertices: number[] = [];
  const phases: number[] = [];

  const segment = (a: THREE.Vector3, b: THREE.Vector3, phase: number) => {
    vertices.push(a.x, a.y, a.z, b.x, b.y, b.z);
    phases.push(phase, Math.min(1, phase + 0.025));
  };

  const circle = (radius: number, y: number, sections: number, phase: number, gaps = 0) => {
    for (let i = 0; i < sections; i++) {
      if (gaps && i % gaps === 0) continue;
      const a = (i / sections) * Math.PI * 2;
      const b = ((i + 1) / sections) * Math.PI * 2;
      segment(
        new THREE.Vector3(Math.cos(a) * radius, y, Math.sin(a) * radius),
        new THREE.Vector3(Math.cos(b) * radius, y, Math.sin(b) * radius),
        phase + (i / sections) * 0.16,
      );
    }
  };

  circle(1.52, -1.48, 128, 0.0);
  circle(1.82, -1.485, 144, 0.04, 12);
  circle(2.14, -1.49, 160, 0.08, 8);
  circle(2.52, -1.5, 180, 0.12, 15);
  circle(2.72, -1.505, 190, 0.15, 10);

  // Radial circuitry and repeating rune-like marks make the floor rings feel engineered.
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2;
    const phase = 0.08 + (i / 36) * 0.18;
    const v = (r: number, offset = 0) => new THREE.Vector3(Math.cos(a + offset) * r, -1.492, Math.sin(a + offset) * r);
    segment(v(1.58), v(i % 3 === 0 ? 2.55 : 2.02), phase);
    const glyphRadius = i % 2 ? 2.28 : 2.42;
    const width = 0.035 + (i % 3) * 0.012;
    segment(v(glyphRadius, -width), v(glyphRadius, width), phase + 0.06);
    segment(v(glyphRadius - 0.12, -width), v(glyphRadius, -width), phase + 0.07);
    if (i % 4 === 0) segment(v(2.02, -0.02), v(2.22, 0.02), phase + 0.08);
  }

  // A five-point star assembles last and crowns the tree.
  const starPoint = (index: number) => {
    const outer = index % 2 === 0;
    const angle = Math.PI / 2 + index * Math.PI / 5;
    const radius = outer ? 0.36 : 0.15;
    return new THREE.Vector3(Math.cos(angle) * radius, 2.19 + Math.sin(angle) * radius, 0);
  };
  for (let i = 0; i < 10; i++) {
    segment(starPoint(i), starPoint((i + 1) % 10), 0.78 + i * 0.012);
    for(const depth of [-0.115,0.115]) segment(new THREE.Vector3(0,2.19,depth),starPoint(i),0.80+i*.009);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setAttribute("aPhase", new THREE.Float32BufferAttribute(phases, 1));
  return geometry;
}

function buildStars(count: number) {
  const positions = new Float32Array(count * 3);
  const origins = new Float32Array(count * 3);
  const seeds = new Float32Array(count);
  const sizes = new Float32Array(count);
  const colors = new Float32Array(count);
  const glyphs = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const angle = random(i + 3.2) * Math.PI * 2;
    const radius = 4.0 + random(i + 7.7) * 8.0;
    const y = -2.5 + random(i + 11.1) * 8.0;
    positions.set([Math.cos(angle) * radius, y, Math.sin(angle) * radius - 1.0], i * 3);
    origins.set([positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2]], i * 3);
    seeds[i] = random(i + 15.4) * 0.12;
    sizes[i] = 0.8 + random(i + 19.9) * 1.4;
    colors[i] = random(i + 23.5) > 0.84 ? 1 : 0;
    glyphs[i] = Math.floor(random(i + 31.2) * 48);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aOrigin", new THREE.BufferAttribute(origins, 3));
  geometry.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
  geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
  geometry.setAttribute("aColor", new THREE.BufferAttribute(colors, 1));
  geometry.setAttribute("aGlyph", new THREE.BufferAttribute(glyphs, 1));
  return geometry;
}

export function ParticleHero() {
  const mountRef = useRef<HTMLDivElement>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: "high-performance" });
    } catch {
      setFallback(true);
      return;
    }

    const mobile = window.matchMedia("(max-width: 700px)").matches;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(mobile ? 52 : 44, 1, 0.1, 60);
    camera.position.set(0, mobile ? 0.2 : 0.15, mobile ? 8.6 : 7.2);

    renderer.setClearColor(0x050807, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, mobile ? 1.25 : 1.75));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    mount.appendChild(renderer.domElement);

    const group = new THREE.Group();
    group.position.set(mobile ? 0 : 1.55, mobile ? 0.35 : 0.05, 0);
    scene.add(group);

    const glyphAtlas = createGlyphAtlas();
    const uniforms = {
      uTime: { value: 0 },
      uProgress: { value: reduceMotion ? 1 : 0 },
      uPixelRatio: { value: renderer.getPixelRatio() },
      uPointer: { value: new THREE.Vector2() },
      uGlyphAtlas: { value: glyphAtlas },
    };
    const particleMaterial = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const starsMaterial = particleMaterial.clone();
    starsMaterial.uniforms = {
      uTime: uniforms.uTime,
      uProgress: { value: 1 },
      uPixelRatio: uniforms.uPixelRatio,
      uPointer: { value: new THREE.Vector2() },
      uGlyphAtlas: uniforms.uGlyphAtlas,
    };

    const sculpture = new THREE.Points(buildSculpture(mobile), particleMaterial);
    group.add(sculpture);
    const presents = new THREE.Points(buildPresents(mobile), particleMaterial);
    group.add(presents);

    const ringUniforms = { uTime: uniforms.uTime, uProgress: uniforms.uProgress };
    const ringMaterial = new THREE.ShaderMaterial({
      vertexShader: ringVertexShader,
      fragmentShader: ringFragmentShader,
      uniforms: ringUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const rings = new THREE.LineSegments(buildRings(), ringMaterial);
    group.add(rings);

    const stars = new THREE.Points(buildStars(mobile ? 420 : 900), starsMaterial);
    scene.add(stars);

    const pointerTarget = new THREE.Vector2();
    const onPointerMove = (event: PointerEvent) => {
      pointerTarget.set((event.clientX / window.innerWidth - 0.5) * 2, -(event.clientY / window.innerHeight - 0.5) * 2);
    };
    const onTouchMove = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (touch) pointerTarget.set((touch.clientX / window.innerWidth - 0.5) * 2, -(touch.clientY / window.innerHeight - 0.5) * 2);
    };

    const resize = () => {
      const rect = mount.getBoundingClientRect();
      renderer.setSize(rect.width, rect.height, false);
      camera.aspect = rect.width / Math.max(1, rect.height);
      camera.updateProjectionMatrix();
      uniforms.uPixelRatio.value = renderer.getPixelRatio();
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("resize", resize, { passive: true });
    resize();

    const clock = new THREE.Clock();
    let frame = 0;
    let elapsed = 0;
    const animate = () => {
      frame = requestAnimationFrame(animate);
      const delta = Math.min(clock.getDelta(), 0.05);
      if (document.hidden) return;
      elapsed += delta;
      uniforms.uTime.value = elapsed;
      if (!reduceMotion) uniforms.uProgress.value = Math.min(1, elapsed / 6.0);
      uniforms.uPointer.value.lerp(pointerTarget, 0.045);

      const px = uniforms.uPointer.value.x;
      const py = uniforms.uPointer.value.y;
      group.rotation.y = px * 0.16 + (reduceMotion ? 0 : elapsed * 0.22);
      group.rotation.x += ((py * 0.055) - group.rotation.x) * 0.035;
      stars.rotation.y = elapsed * 0.004;
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("resize", resize);
      sculpture.geometry.dispose();
      presents.geometry.dispose();
      rings.geometry.dispose();
      stars.geometry.dispose();
      particleMaterial.dispose();
      ringMaterial.dispose();
      starsMaterial.dispose();
      glyphAtlas.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={mountRef} className={`particle-canvas${fallback ? " particle-canvas-fallback" : ""}`} aria-hidden="true" />;
}
