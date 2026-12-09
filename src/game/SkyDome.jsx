import { useMemo, useState, useEffect } from 'react';
import * as THREE from 'three';
import { THEME } from '../config/theme';

const vert = 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }';
const frag = `
uniform vec3 top; uniform vec3 mid; uniform vec3 hor; varying vec3 vP;
void main(){
  float h = normalize(vP).y;
  vec3 c = mix(hor, mid, smoothstep(0., .25, h));
  c = mix(c, top, smoothstep(.2, .8, h));
  gl_FragColor = vec4(c, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

// Twilight gradient sky + huge glowing moon. Horizon colour == fog colour so distant pop-in is invisible.
export default function SkyDome() {
  const [bgTex, setBgTex] = useState(null);
  useEffect(() => {
    new THREE.TextureLoader().load('/environment/bg.png', (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      setBgTex(tex);
    });
  }, []);

  const uniforms = useMemo(() => ({
    top: { value: new THREE.Color(THEME.sky.top) },
    mid: { value: new THREE.Color(THEME.sky.mid) },
    hor: { value: new THREE.Color(THEME.sky.horizon) },
  }), []);
  return (
    <>
      <mesh renderOrder={-10} frustumCulled={false}>
        <sphereGeometry args={[250, 24, 16]} />
        <shaderMaterial side={THREE.BackSide} depthWrite={false} fog={false} uniforms={uniforms} vertexShader={vert} fragmentShader={frag} />
      </mesh>
      {bgTex && (
        <mesh position={[0, 48, -190]} renderOrder={-5}>
          <planeGeometry args={[360, 140]} />
          <meshBasicMaterial map={bgTex} transparent fog={false} depthWrite={false} />
        </mesh>
      )}
      <mesh position={[-60, 62, -180]}>
        <sphereGeometry args={[13, 24, 16]} />
        <meshBasicMaterial color={[2.2, 2.0, 1.7]} toneMapped={false} fog={false} />
      </mesh>
      <mesh position={[-60, 62, -181]}>
        <sphereGeometry args={[24, 24, 16]} />
        <meshBasicMaterial color="#ffb6f0" transparent opacity={0.22} fog={false} depthWrite={false} />
      </mesh>
    </>
  );
}
