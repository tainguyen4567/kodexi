import React, { useEffect, useRef } from 'react';

export type SideRaysOrigin =
  | 'top-right'
  | 'top-left'
  | 'bottom-right'
  | 'bottom-left'
  | 'right'
  | 'left';

export interface SideRaysBackgroundProps {
  rayColor1?: string;
  rayColor2?: string;
  blend?: number;
  origin?: SideRaysOrigin;
  speed?: number;
  intensity?: number;
  spread?: number;
  density?: number;
  sharpness?: number;
  followMouse?: boolean;
  className?: string;
}

const VERTEX_SHADER = `
  attribute vec2 aPosition;
  varying vec2 vUv;
  void main() {
    vUv = aPosition * 0.5 + 0.5;
    gl_Position = vec4(aPosition, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision highp float;
  varying vec2 vUv;

  uniform float uTime;
  uniform vec2 uResolution;
  uniform vec2 uOrigin;
  uniform vec2 uMouse;
  uniform vec3 uColor1;
  uniform vec3 uColor2;
  uniform float uBlend;
  uniform float uSpeed;
  uniform float uIntensity;
  uniform float uSpread;
  uniform float uDensity;
  uniform float uSharpness;

  float hash(float n) {
    return fract(sin(n) * 43758.5453123);
  }

  float noise(float x) {
    float i = floor(x);
    float f = fract(x);
    float u = f * f * (3.0 - 2.0 * f);
    return mix(hash(i), hash(i + 1.0), u);
  }

  void main() {
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 uv = vUv;
    uv.x *= aspect;

    vec2 origin = uOrigin;
    origin.x *= aspect;

    // Subtle pointer lean
    vec2 mouseOffset = (uMouse - 0.5) * 0.14;
    vec2 delta = uv - origin;
    float dist = length(delta);

    vec2 targetCenter = vec2(0.5 * aspect, 0.5) + mouseOffset;
    vec2 dir = normalize(targetCenter - origin);
    float baseAngle = atan(dir.y, dir.x);
    float angle = atan(delta.y, delta.x) - baseAngle;
    angle = mod(angle + 3.14159265, 6.28318530) - 3.14159265;

    float spreadHalf = max(0.18, uSpread * 0.36);
    float narrowBeam = exp(-pow(angle / (spreadHalf * 0.55), 2.0));
    float wideBloom = exp(-pow(angle / (spreadHalf * 1.45), 2.0));

    float t = uTime * uSpeed * 0.25;
    float rayCoord = angle * uDensity * 3.1;

    float wave1 = sin(rayCoord + t * 0.9 + noise(rayCoord * 0.5 + t * 0.35) * 1.6);
    float wave2 = sin(rayCoord * 1.9 - t * 0.7 + 1.7);
    float wave3 = sin(rayCoord * 0.65 + t * 0.45 - 0.8);
    float combined = (wave1 * 0.5 + wave2 * 0.3 + wave3 * 0.2) * 0.5 + 0.5;

    float crispPower = mix(1.15, 3.8, clamp(uSharpness, 0.0, 1.0));
    float rays = pow(clamp(combined, 0.0, 1.0), crispPower);

    float radialFade = exp(-dist * 1.15);
    float coreHotspot = exp(-dist * 2.2) * 0.45;

    float layer1Intensity = wideBloom * (0.38 + 0.62 * rays) * radialFade;
    float layer2Intensity = (narrowBeam * (0.32 + 0.68 * rays) * radialFade + coreHotspot * narrowBeam);

    float angleBias = smoothstep(-spreadHalf, spreadHalf, angle);
    vec3 rayMix = mix(uColor1 * layer1Intensity, uColor2 * layer2Intensity, clamp(angleBias * (1.0 - uBlend * 0.45) + uBlend * 0.35, 0.0, 1.0));
    vec3 finalCol = rayMix * uIntensity * 0.34;
    float alpha = clamp((layer1Intensity * 0.55 + layer2Intensity * 0.65) * uIntensity * 0.26, 0.0, 0.82);

    gl_FragColor = vec4(finalCol, alpha);
  }
`;

function hexToRgbNormalized(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [0.83, 0.69, 0.22];
  return [((num >> 16) & 255) / 255, ((num >> 8) & 255) / 255, (num & 255) / 255];
}

function resolveOrigin(origin: SideRaysOrigin): [number, number] {
  switch (origin) {
    case 'top-left':
      return [-0.05, 1.05];
    case 'bottom-right':
      return [1.05, -0.05];
    case 'bottom-left':
      return [-0.05, -0.05];
    case 'right':
      return [1.08, 0.52];
    case 'left':
      return [-0.08, 0.52];
    case 'top-right':
    default:
      return [1.04, 1.04];
  }
}

function compileShader(gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

/**
 * WebGL volumetric side-rays shader background inspired by React Bits Side Rays.
 */
export const SideRaysBackground: React.FC<SideRaysBackgroundProps> = ({
  rayColor1 = '#D4AF37',
  rayColor2 = '#6366F1',
  blend = 0.45,
  origin = 'top-right',
  speed = 1.6,
  intensity = 1.35,
  spread = 1.9,
  density = 5.5,
  sharpness = 0.45,
  followMouse = true,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef({ targetX: 0.5, targetY: 0.5, x: 0.5, y: 0.5 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: false });
    if (!gl) return;

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;

    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(program, 'aPosition');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const uniforms = {
      time: gl.getUniformLocation(program, 'uTime'),
      resolution: gl.getUniformLocation(program, 'uResolution'),
      origin: gl.getUniformLocation(program, 'uOrigin'),
      mouse: gl.getUniformLocation(program, 'uMouse'),
      color1: gl.getUniformLocation(program, 'uColor1'),
      color2: gl.getUniformLocation(program, 'uColor2'),
      blend: gl.getUniformLocation(program, 'uBlend'),
      speed: gl.getUniformLocation(program, 'uSpeed'),
      intensity: gl.getUniformLocation(program, 'uIntensity'),
      spread: gl.getUniformLocation(program, 'uSpread'),
      density: gl.getUniformLocation(program, 'uDensity'),
      sharpness: gl.getUniformLocation(program, 'uSharpness'),
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const width = Math.max(1, Math.floor(window.innerWidth * dpr));
      const height = Math.max(1, Math.floor(window.innerHeight * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!followMouse) return;
      pointerRef.current.targetX = e.clientX / Math.max(window.innerWidth, 1);
      pointerRef.current.targetY = 1 - e.clientY / Math.max(window.innerHeight, 1);
    };

    resize();
    window.addEventListener('resize', resize);
    if (followMouse) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
    }

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const c1 = hexToRgbNormalized(rayColor1);
    const c2 = hexToRgbNormalized(rayColor2);
    const [ox, oy] = resolveOrigin(origin);

    let rafId = 0;
    const start = performance.now();

    const renderFrame = (now: number) => {
      const elapsed = prefersReducedMotion ? 0 : (now - start) / 1000;
      const p = pointerRef.current;
      p.x += (p.targetX - p.x) * 0.06;
      p.y += (p.targetY - p.y) * 0.06;

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

      gl.uniform1f(uniforms.time, elapsed);
      gl.uniform2f(uniforms.resolution, canvas.width, canvas.height);
      gl.uniform2f(uniforms.origin, ox, oy);
      gl.uniform2f(uniforms.mouse, p.x, p.y);
      gl.uniform3f(uniforms.color1, c1[0], c1[1], c1[2]);
      gl.uniform3f(uniforms.color2, c2[0], c2[1], c2[2]);
      gl.uniform1f(uniforms.blend, blend);
      gl.uniform1f(uniforms.speed, speed);
      gl.uniform1f(uniforms.intensity, intensity);
      gl.uniform1f(uniforms.spread, spread);
      gl.uniform1f(uniforms.density, density);
      gl.uniform1f(uniforms.sharpness, sharpness);

      gl.drawArrays(gl.TRIANGLES, 0, 6);

      if (!prefersReducedMotion && speed > 0) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [rayColor1, rayColor2, blend, origin, speed, intensity, spread, density, sharpness, followMouse]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-0 h-full w-full ${className}`}
    />
  );
};
