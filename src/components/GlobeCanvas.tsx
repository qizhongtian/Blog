'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';

const R = 2.1;

function latLonToVec3(latDeg: number, lonDeg: number, radius: number) {
  const lat = THREE.MathUtils.degToRad(latDeg);
  const lon = THREE.MathUtils.degToRad(lonDeg);
  return new THREE.Vector3(
    radius * Math.cos(lat) * Math.cos(lon),
    radius * Math.sin(lat),
    radius * Math.cos(lat) * Math.sin(lon),
  );
}

function makeCirclePoints(radius: number, segments: number) {
  const points: THREE.Vector3[] = [];
  for (let i = 0; i <= segments; i += 1) {
    const angle = (i / segments) * Math.PI * 2;
    points.push(new THREE.Vector3(Math.cos(angle) * radius, 0, Math.sin(angle) * radius));
  }
  return points;
}

export default function GlobeCanvas() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      mount.dataset.webgl = 'off';
      return;
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.setAttribute('aria-hidden', 'true');
    mount.appendChild(renderer.domElement);

    const root = new THREE.Group();
    const tilt = new THREE.Group();
    const spin = new THREE.Group();
    root.add(tilt);
    tilt.add(spin);
    scene.add(root);

    const disposables: Array<{ dispose: () => void }> = [];
    const track = <T extends { dispose: () => void }>(item: T) => {
      disposables.push(item);
      return item;
    };

    // ---------------------------------------------------------------
    // 1. Core sphere (occludes the far side of the particle shell)
    // ---------------------------------------------------------------
    const coreGeo = track(new THREE.SphereGeometry(2.0, 48, 32));
    const coreMat = track(new THREE.MeshBasicMaterial({ color: 0x060a13 }));
    spin.add(new THREE.Mesh(coreGeo, coreMat));

    // ---------------------------------------------------------------
    // 2. Particle shell — Fibonacci sphere with twinkling shader
    // ---------------------------------------------------------------
    const COUNT = 2600;
    const positions = new Float32Array(COUNT * 3);
    const colors = new Float32Array(COUNT * 3);
    const sizes = new Float32Array(COUNT);
    const phases = new Float32Array(COUNT);
    const colorAcid = new THREE.Color(0xc9ff3f);
    const colorNeon = new THREE.Color(0x46e6ff);
    const colorWhite = new THREE.Color(0xeaf4ff);
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));

    for (let i = 0; i < COUNT; i += 1) {
      const y = 1 - (i / (COUNT - 1)) * 2;
      const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      const jitter = 1 + (Math.sin(i * 12.9898) * 43758.5453 - Math.floor(Math.sin(i * 12.9898) * 43758.5453) - 0.5) * 0.018;
      const r = (R - 0.01) * jitter;
      positions[i * 3] = Math.cos(theta) * radiusAtY * r;
      positions[i * 3 + 1] = y * r;
      positions[i * 3 + 2] = Math.sin(theta) * radiusAtY * r;

      const roll = Math.sin(i * 78.233) * 43758.5453;
      const pick = roll - Math.floor(roll);
      const c = pick > 0.82 ? colorAcid : pick > 0.5 ? colorNeon : colorWhite;
      const brightness = 0.55 + (1 - pick) * 0.55;
      colors[i * 3] = c.r * brightness;
      colors[i * 3 + 1] = c.g * brightness;
      colors[i * 3 + 2] = c.b * brightness;
      sizes[i] = pick > 0.9 ? 3.4 : 1.5 + pick * 2.1;
      phases[i] = pick * Math.PI * 2;
    }

    const dotGeo = track(new THREE.BufferGeometry());
    dotGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    dotGeo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    dotGeo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    dotGeo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));

    const dotMat = track(
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uPixelRatio: { value: renderer.getPixelRatio() },
        },
        vertexShader: /* glsl */ `
          uniform float uTime;
          uniform float uPixelRatio;
          attribute float aSize;
          attribute float aPhase;
          attribute vec3 aColor;
          varying vec3 vColor;
          varying float vTwinkle;
          void main() {
            vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
            float twinkle = 0.62 + 0.38 * sin(uTime * 1.5 + aPhase);
            gl_PointSize = aSize * uPixelRatio * (13.0 / -mvPosition.z) * (0.78 + twinkle * 0.42);
            gl_Position = projectionMatrix * mvPosition;
            vColor = aColor;
            vTwinkle = twinkle;
          }
        `,
        fragmentShader: /* glsl */ `
          varying vec3 vColor;
          varying float vTwinkle;
          void main() {
            float d = length(gl_PointCoord - vec2(0.5));
            float alpha = smoothstep(0.5, 0.06, d);
            if (alpha < 0.01) discard;
            gl_FragColor = vec4(vColor * (0.78 + vTwinkle * 0.55), alpha * 0.95);
          }
        `,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    spin.add(new THREE.Points(dotGeo, dotMat));

    // ---------------------------------------------------------------
    // 3. Lat / lon wireframe grid + glowing equator
    // ---------------------------------------------------------------
    const gridVerts: number[] = [];
    const pushSegment = (a: THREE.Vector3, b: THREE.Vector3) => {
      gridVerts.push(a.x, a.y, a.z, b.x, b.y, b.z);
    };

    const gridRadius = R + 0.012;
    const gridSegments = 96;
    for (let lat = -60; lat <= 60; lat += 20) {
      for (let i = 0; i < gridSegments; i += 1) {
        const a0 = (i / gridSegments) * Math.PI * 2;
        const a1 = ((i + 1) / gridSegments) * Math.PI * 2;
        const latRad = THREE.MathUtils.degToRad(lat);
        const rr = Math.cos(latRad) * gridRadius;
        const y = Math.sin(latRad) * gridRadius;
        pushSegment(new THREE.Vector3(Math.cos(a0) * rr, y, Math.sin(a0) * rr), new THREE.Vector3(Math.cos(a1) * rr, y, Math.sin(a1) * rr));
      }
    }
    for (let lon = 0; lon < 360; lon += 20) {
      const steps = 36;
      for (let i = 0; i < steps; i += 1) {
        const lat0 = -90 + (i / steps) * 180;
        const lat1 = -90 + ((i + 1) / steps) * 180;
        pushSegment(latLonToVec3(lat0, lon, gridRadius), latLonToVec3(lat1, lon, gridRadius));
      }
    }
    const gridGeo = track(new THREE.BufferGeometry());
    gridGeo.setAttribute('position', new THREE.Float32BufferAttribute(gridVerts, 3));
    const gridMat = track(
      new THREE.LineBasicMaterial({
        color: 0x46e6ff,
        transparent: true,
        opacity: 0.11,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    spin.add(new THREE.LineSegments(gridGeo, gridMat));

    const equatorPts = makeCirclePoints(R + 0.02, 160);
    const equatorGeo = track(new THREE.BufferGeometry().setFromPoints(equatorPts));
    const equatorMat = track(
      new THREE.LineBasicMaterial({
        color: 0xc9ff3f,
        transparent: true,
        opacity: 0.28,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    spin.add(new THREE.Line(equatorGeo, equatorMat));

    // ---------------------------------------------------------------
    // 4. Data arcs with travelling light pulses
    // ---------------------------------------------------------------
    const ARCS = 9;
    const ARC_SEGMENTS = 56;
    const arcPoints: THREE.Vector3[][] = [];
    const pulseCountPerArc = 3;
    const pulseTotal = ARCS * pulseCountPerArc;
    const pulsePositions = new Float32Array(pulseTotal * 3);
    const pulseColors = new Float32Array(pulseTotal * 3);
    const pulseSizes = new Float32Array(pulseTotal);
    const pulseMeta: Array<{ arc: number; phase: number; speed: number; color: THREE.Color }> = [];

    let seed = 20261216;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < ARCS; i += 1) {
      let a = latLonToVec3(rand() * 120 - 60, rand() * 360, 1);
      let b = latLonToVec3(rand() * 120 - 60, rand() * 360, 1);
      let guard = 0;
      while (a.angleTo(b) < 0.85 && guard < 24) {
        b = latLonToVec3(rand() * 120 - 60, rand() * 360, 1);
        guard += 1;
      }
      const lift = 0.2 + rand() * 0.22;
      const pts: THREE.Vector3[] = [];
      for (let s = 0; s <= ARC_SEGMENTS; s += 1) {
        const t = s / ARC_SEGMENTS;
        const dir = new THREE.Vector3().copy(a).lerp(b, t).normalize();
        const radius = (R + 0.015) * (1 + lift * Math.sin(Math.PI * t));
        pts.push(dir.multiplyScalar(radius));
      }
      arcPoints.push(pts);

      const arcColor = i % 2 === 0 ? 0xc9ff3f : 0x46e6ff;
      const arcGeo = track(new THREE.BufferGeometry().setFromPoints(pts));
      const arcMat = track(
        new THREE.LineBasicMaterial({
          color: arcColor,
          transparent: true,
          opacity: 0.36,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        }),
      );
      spin.add(new THREE.Line(arcGeo, arcMat));

      const pulseColor = new THREE.Color(arcColor);
      for (let k = 0; k < pulseCountPerArc; k += 1) {
        const index = i * pulseCountPerArc + k;
        pulseColors[index * 3] = pulseColor.r;
        pulseColors[index * 3 + 1] = pulseColor.g;
        pulseColors[index * 3 + 2] = pulseColor.b;
        pulseSizes[index] = 2.6 + rand() * 1.2;
        pulseMeta.push({
          arc: i,
          phase: (k / pulseCountPerArc + rand() * 0.18) % 1,
          speed: 0.11 + rand() * 0.08,
          color: pulseColor,
        });
      }
    }

    const pulseGeo = track(new THREE.BufferGeometry());
    pulseGeo.setAttribute('position', new THREE.BufferAttribute(pulsePositions, 3));
    pulseGeo.setAttribute('aColor', new THREE.BufferAttribute(pulseColors, 3));
    pulseGeo.setAttribute('aSize', new THREE.BufferAttribute(pulseSizes, 1));
    const pulseMat = track(
      new THREE.ShaderMaterial({
        uniforms: { uPixelRatio: { value: renderer.getPixelRatio() } },
        vertexShader: /* glsl */ `
          uniform float uPixelRatio;
          attribute vec3 aColor;
          attribute float aSize;
          varying vec3 vColor;
          void main() {
            vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
            gl_PointSize = aSize * uPixelRatio * (15.0 / -mvPosition.z);
            gl_Position = projectionMatrix * mvPosition;
            vColor = aColor;
          }
        `,
        fragmentShader: /* glsl */ `
          varying vec3 vColor;
          void main() {
            float d = length(gl_PointCoord - vec2(0.5));
            float core = smoothstep(0.5, 0.0, d);
            float halo = smoothstep(0.5, 0.18, d);
            if (core < 0.01) discard;
            gl_FragColor = vec4(vColor * (0.9 + halo * 0.9), core);
          }
        `,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    const pulsePoints = new THREE.Points(pulseGeo, pulseMat);
    pulsePoints.frustumCulled = false;
    spin.add(pulsePoints);

    // ---------------------------------------------------------------
    // 5. Atmosphere rim glow
    // ---------------------------------------------------------------
    const atmoGeo = track(new THREE.SphereGeometry(R + 0.22, 64, 48));
    const atmoMat = track(
      new THREE.ShaderMaterial({
        uniforms: { uColor: { value: new THREE.Color(0x3bdcff) } },
        vertexShader: /* glsl */ `
          varying vec3 vNormal;
          varying vec3 vViewDir;
          void main() {
            vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
            vNormal = normalize(normalMatrix * normal);
            vViewDir = normalize(-mvPosition.xyz);
            gl_Position = projectionMatrix * mvPosition;
          }
        `,
        fragmentShader: /* glsl */ `
          uniform vec3 uColor;
          varying vec3 vNormal;
          varying vec3 vViewDir;
          void main() {
            float rim = 1.0 - abs(dot(normalize(vNormal), normalize(vViewDir)));
            float intensity = pow(clamp(rim, 0.0, 1.0), 2.8);
            gl_FragColor = vec4(uColor * intensity, intensity * 0.9);
          }
        `,
        side: THREE.BackSide,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    root.add(new THREE.Mesh(atmoGeo, atmoMat));

    // ---------------------------------------------------------------
    // 6. Orbit rings + satellites
    // ---------------------------------------------------------------
    const orbitA = new THREE.Group();
    orbitA.rotation.set(1.16, 0, -0.34);
    const ringAGeo = track(new THREE.BufferGeometry().setFromPoints(makeCirclePoints(2.85, 180)));
    const ringAMat = track(
      new THREE.LineBasicMaterial({
        color: 0x46e6ff,
        transparent: true,
        opacity: 0.3,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    orbitA.add(new THREE.Line(ringAGeo, ringAMat));

    const satGeo = track(new THREE.SphereGeometry(0.045, 12, 12));
    const satAcidMat = track(new THREE.MeshBasicMaterial({ color: 0xc9ff3f }));
    const satNeonMat = track(new THREE.MeshBasicMaterial({ color: 0x46e6ff }));
    const satPinkMat = track(new THREE.MeshBasicMaterial({ color: 0xff3d9a }));

    const satA = new THREE.Mesh(satGeo, satAcidMat);
    satA.position.set(2.85, 0, 0);
    orbitA.add(satA);
    root.add(orbitA);

    const orbitB = new THREE.Group();
    orbitB.rotation.set(1.3, 0, 0.58);
    const ringBPts = makeCirclePoints(3.08, 200);
    const ringBGeo = track(new THREE.BufferGeometry().setFromPoints(ringBPts));
    const ringBMat = track(
      new THREE.LineDashedMaterial({
        color: 0xc9ff3f,
        dashSize: 0.1,
        gapSize: 0.11,
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    const ringB = new THREE.Line(ringBGeo, ringBMat);
    ringB.computeLineDistances();
    orbitB.add(ringB);

    const satB1 = new THREE.Mesh(satGeo, satNeonMat);
    satB1.position.set(-3.08, 0, 0);
    const satB2 = new THREE.Mesh(satGeo, satPinkMat);
    satB2.position.set(0, 0, -3.08);
    orbitB.add(satB1, satB2);
    root.add(orbitB);

    // ---------------------------------------------------------------
    // 7. Starfield
    // ---------------------------------------------------------------
    const STAR_COUNT = 720;
    const starPositions = new Float32Array(STAR_COUNT * 3);
    for (let i = 0; i < STAR_COUNT; i += 1) {
      const u = rand() * 2 - 1;
      const theta = rand() * Math.PI * 2;
      const r = 5.5 + rand() * 11;
      const s = Math.sqrt(1 - u * u);
      starPositions[i * 3] = Math.cos(theta) * s * r;
      starPositions[i * 3 + 1] = u * r * 0.75;
      starPositions[i * 3 + 2] = Math.sin(theta) * s * r - 2;
    }
    const starGeo = track(new THREE.BufferGeometry());
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMat = track(
      new THREE.PointsMaterial({
        color: 0xa8dcff,
        size: 0.04,
        sizeAttenuation: true,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // ---------------------------------------------------------------
    // 8. Sizing, interaction and render loop
    // ---------------------------------------------------------------
    let width = 1;
    let height = 1;
    let cameraZ = 8.5;

    const resize = () => {
      const rect = mount.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      camera.aspect = width / height;
      cameraZ = width < 420 ? 9.1 : width < 560 ? 8.8 : 8.5;
      camera.position.z = cameraZ;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
      renderer.render(scene, camera);
    };

    resize();

    let raf = 0;
    let elapsed = 0;
    let lastFrameTime = performance.now();
    let spinAngle = 0;
    let dragSpin = 0;
    let dragSpinTarget = 0;
    let dragVelocity = 0;
    let tiltOffset = 0;
    let tiltTarget = 0;
    let pointerX = 0;
    let pointerY = 0;
    let rootX = 0;
    let rootY = 0;
    let dragging = false;
    let lastPointerX = 0;
    let lastPointerY = 0;
    let scrollP = 0;
    let visible = true;

    const onPointerMoveWindow = (event: PointerEvent) => {
      pointerX = (event.clientX / window.innerWidth) * 2 - 1;
      pointerY = (event.clientY / window.innerHeight) * 2 - 1;
    };

    const onPointerDown = (event: PointerEvent) => {
      dragging = true;
      lastPointerX = event.clientX;
      lastPointerY = event.clientY;
      dragVelocity = 0;
      renderer.domElement.setPointerCapture?.(event.pointerId);
    };

    const onPointerMoveDrag = (event: PointerEvent) => {
      if (!dragging) return;
      const dx = event.clientX - lastPointerX;
      const dy = event.clientY - lastPointerY;
      lastPointerX = event.clientX;
      lastPointerY = event.clientY;
      dragSpinTarget += dx * 0.0055;
      dragVelocity = dx * 0.0055;
      tiltTarget = THREE.MathUtils.clamp(tiltTarget + dy * 0.0038, -0.42, 0.55);
    };

    const onPointerUp = (event: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      renderer.domElement.releasePointerCapture?.(event.pointerId);
    };

    const onScroll = () => {
      const viewport = window.innerHeight || 1;
      scrollP = THREE.MathUtils.clamp(window.scrollY / viewport, 0, 1.15);
    };

    const canvas = renderer.domElement;

    const updatePulses = (time: number) => {
      for (let i = 0; i < pulseMeta.length; i += 1) {
        const meta = pulseMeta[i];
        const pts = arcPoints[meta.arc];
        const t = (meta.phase + time * meta.speed) % 1;
        const f = t * (pts.length - 1);
        const i0 = Math.floor(f);
        const i1 = Math.min(pts.length - 1, i0 + 1);
        const mix = f - i0;
        const a = pts[i0];
        const b = pts[i1];
        pulsePositions[i * 3] = a.x + (b.x - a.x) * mix;
        pulsePositions[i * 3 + 1] = a.y + (b.y - a.y) * mix;
        pulsePositions[i * 3 + 2] = a.z + (b.z - a.z) * mix;
      }
      pulseGeo.attributes.position.needsUpdate = true;
    };

    const renderFrame = (time: number) => {
      const dt = Math.min(0.05, Math.max(0, (time - lastFrameTime) / 1000));
      lastFrameTime = time;
      elapsed = time / 1000;

      // inertia after releasing the drag
      if (!dragging) {
        dragSpinTarget += dragVelocity;
        dragVelocity *= 0.94;
        if (Math.abs(dragVelocity) < 0.0002) dragVelocity = 0;
        spinAngle += 0.075 * dt;
      } else {
        spinAngle += 0.075 * dt * 0.25;
      }
      dragSpin += (dragSpinTarget - dragSpin) * 0.09;
      tiltOffset += (tiltTarget - tiltOffset) * 0.08;

      rootX += (pointerX * 0.2 - rootX) * 0.045;
      rootY += (-pointerY * 0.13 - rootY) * 0.045;

      spin.rotation.y = spinAngle + dragSpin + pointerX * 0.32;
      tilt.rotation.x = 0.24 + tiltOffset + pointerY * 0.12;
      tilt.rotation.z = -0.32;
      root.position.x = rootX;
      root.position.y = rootY - scrollP * 0.55;

      orbitA.rotation.y = elapsed * 0.22;
      orbitB.rotation.y = -elapsed * 0.16;
      stars.rotation.y = elapsed * 0.008;
      stars.rotation.x = Math.sin(elapsed * 0.05) * 0.04;

      camera.position.z = cameraZ + scrollP * 1.1;
      camera.position.y = 0.25 - scrollP * 0.35;
      camera.lookAt(0, -scrollP * 0.12, 0);

      dotMat.uniforms.uTime.value = elapsed;
      updatePulses(elapsed);

      renderer.render(scene, camera);
    };

    const loop = (time: number) => {
      raf = window.requestAnimationFrame(loop);
      if (!visible || document.hidden) return;
      renderFrame(time);
    };

    const start = () => {
      if (raf) return;
      lastFrameTime = performance.now();
      raf = window.requestAnimationFrame(loop);
    };

    const stop = () => {
      if (!raf) return;
      window.cancelAnimationFrame(raf);
      raf = 0;
    };

    const resizeObserver = new ResizeObserver(() => resize());
    resizeObserver.observe(mount);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.02 },
    );
    intersectionObserver.observe(mount);

    const onVisibilityChange = () => {
      lastFrameTime = performance.now();
    };

    if (reducedMotion) {
      renderFrame(performance.now());
      window.addEventListener('scroll', onScroll, { passive: true });
    } else {
      onScroll();
      window.addEventListener('pointermove', onPointerMoveWindow, { passive: true });
      canvas.addEventListener('pointerdown', onPointerDown);
      canvas.addEventListener('pointermove', onPointerMoveDrag);
      canvas.addEventListener('pointerup', onPointerUp);
      canvas.addEventListener('pointercancel', onPointerUp);
      window.addEventListener('scroll', onScroll, { passive: true });
      document.addEventListener('visibilitychange', onVisibilityChange);
      start();
    }

    return () => {
      stop();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMoveWindow);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMoveDrag);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
      for (const item of disposables) item.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      if (canvas.parentElement === mount) mount.removeChild(canvas);
    };
  }, []);

  return <div ref={mountRef} className="globe-canvas" aria-hidden="true" />;
}
