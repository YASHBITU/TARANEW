import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

const Mesh = 'mesh' as any;
const PlaneGeometry = 'planeGeometry' as any;
const ShaderMaterial = 'shaderMaterial' as any;

const FRAGMENT_SHADER = `
  uniform float uTime;
  uniform vec2 uMouse;
  uniform vec2 uResolution;
  uniform vec3 uColor1;
  uniform vec3 uColor2;
  uniform vec3 uColor3;
  varying vec2 vUv;

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(a, b, u.x) + (c - a) * u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(cos(0.5), sin(0.5), -sin(0.5), cos(0.5));
    // Reduced iterations for mobile performance
    for (int i = 0; i < 4; ++i) {
      v += a * noise(p);
      p = rot * p * 2.0 + 100.0;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = (gl_FragCoord.xy - 0.5 * uResolution.xy) / min(uResolution.y, uResolution.x);
    float f = fbm(uv + 0.1 * uTime + fbm(uv + 0.15 * uTime));
    vec3 color = mix(uColor1, uColor2, clamp(f * 2.0, 0.0, 1.0));
    color = mix(color, uColor3, clamp(length(f), 0.0, 1.0) * 0.1);
    color *= (1.0 - length(uv) * 0.4);
    gl_FragColor = vec4(color, 1.0);
  }
`;

const VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const ShaderPlane = ({ isTalking }: { isTalking: boolean }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const { viewport, size } = useThree();

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uMouse: { value: new THREE.Vector2(0, 0) },
    uResolution: { value: new THREE.Vector2(size.width, size.height) },
    uColor1: { value: new THREE.Color('#000000') },
    uColor2: { value: new THREE.Color('#D4AF37') },
    uColor3: { value: new THREE.Color('#F5E0A3') }
  }), []);

  useFrame((state) => {
    if (meshRef.current) {
      const material = meshRef.current.material as THREE.ShaderMaterial;
      material.uniforms.uTime.value += state.clock.getDelta() * (isTalking ? 0.8 : 0.3);
      material.uniforms.uResolution.value.set(size.width, size.height);
    }
  });

  return (
    <Mesh ref={meshRef} scale={[viewport.width, viewport.height, 1]}>
      <PlaneGeometry args={[1, 1]} />
      <ShaderMaterial fragmentShader={FRAGMENT_SHADER} vertexShader={VERTEX_SHADER} uniforms={uniforms} transparent />
    </Mesh>
  );
};

const LiquidBackground: React.FC<{ isTalking?: boolean }> = ({ isTalking = false }) => {
  return (
    <div className="fixed inset-0 z-0 bg-black pointer-events-none">
      <Canvas
        camera={{ position: [0, 0, 1], fov: 50 }}
        dpr={window.innerWidth < 768 ? 1 : [1, 2]}
        gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
      >
        <ShaderPlane isTalking={isTalking} />
      </Canvas>
    </div>
  );
};

export default LiquidBackground;