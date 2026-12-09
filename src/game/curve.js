export const curveUniforms = {
  uCurve1: { value: 0 },
  uCurve2: { value: 0 },
};

// Updates road curvature based on distance traveled so the path smoothly
// alternates between left, right, and S-curves like Subway Surfers.
export function updateCurve(distance) {
  curveUniforms.uCurve1.value = Math.sin(distance * 0.004) * 0.0022;
  curveUniforms.uCurve2.value = Math.cos(distance * 0.0065) * 0.000032;
}

// Injects world-space X curving into a Three.js material's vertex shader.
export function applyCurve(mat) {
  if (!mat || mat.userData._curved) return mat;
  mat.userData._curved = true;
  const prev = mat.onBeforeCompile;
  mat.onBeforeCompile = (shader, renderer) => {
    if (prev) prev(shader, renderer);
    shader.uniforms.uCurve1 = curveUniforms.uCurve1;
    shader.uniforms.uCurve2 = curveUniforms.uCurve2;
    shader.vertexShader =
      `uniform float uCurve1;\nuniform float uCurve2;\n` +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        `vec4 curveWp = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          curveWp = instanceMatrix * curveWp;
        #endif
        curveWp = modelMatrix * curveWp;
        float curveS = max(0.0, -curveWp.z);
        curveWp.x += uCurve1 * curveS * curveS + uCurve2 * curveS * curveS * curveS;
        vec4 mvPosition = viewMatrix * curveWp;
        gl_Position = projectionMatrix * mvPosition;`
      );
  };
  return mat;
}
