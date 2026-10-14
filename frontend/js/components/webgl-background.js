/**
 * WebGL Background Component
 * Renders domain-warped chrome ripples shader reacting to pointer move and scroll.
 */

export function initWebGLBackground() {
  const canvas = document.getElementById('gl');
  if (!canvas) return;

  const gl = canvas.getContext('webgl');
  if (!gl) {
    console.warn('[Macrion] WebGL not supported on this device.');
    return;
  }

  const vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0,1);}';
  const fs = `precision highp float;
uniform vec2 r,m;uniform float t,s;
void main(){
  vec2 uv=(gl_FragCoord.xy-.5*r)/r.y;
  vec2 q=uv*2.+vec2(0.,s*2.);
  for(float i=1.;i<5.;i++){
    q+=vec2(sin(q.y*i*1.3+t*.3+m.x*2.),cos(q.x*i*1.1-t*.25+m.y*2.))/i*.9;
  }
  float h=sin(q.x*1.5)*cos(q.y*1.5);
  vec3 n=normalize(vec3(dFdx(h)*r.y*.08,dFdy(h)*r.y*.08,1.));
  vec3 L=normalize(vec3(m*1.5,.8));
  float d=max(dot(n,L),0.), sp=pow(max(dot(reflect(-L,n),vec3(0,0,1)),0.),24.);
  vec3 baseNavy = vec3(0.005, 0.010, 0.024);
  vec3 chromeDiffuse = (vec3(0.10, 0.17, 0.30) * d + vec3(0.22, 0.28, 0.40) * pow(d, 2.4)) * 0.6;
  vec3 chromeSpecular = vec3(0.70, 0.82, 0.95) * sp * 0.85 + vec3(0.15, 0.38, 0.78) * pow(sp, 0.6) * 0.45;
  vec3 col = baseNavy + chromeDiffuse + chromeSpecular;
  col *= 0.34 * (1.0 - 0.78 * dot(uv, uv));
  gl_FragColor=vec4(col,1.);
}`;

  gl.getExtension('OES_standard_derivatives');
  const sh = (type, src) => {
    const o = gl.createShader(type);
    gl.shaderSource(o, src.replace('precision', '#extension GL_OES_standard_derivatives:enable\nprecision'));
    gl.compileShader(o);
    return o;
  };

  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(pr);
  gl.useProgram(pr);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

  const loc = gl.getAttribLocation(pr, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const U = n => gl.getUniformLocation(pr, n);
  let mx = 0, my = 0, tx = 0, ty = 0, sc = 0;

  window.addEventListener('pointermove', e => {
    tx = e.clientX / window.innerWidth - 0.5;
    ty = 0.5 - e.clientY / window.innerHeight;
  });

  const still = window.matchMedia('(prefers-reduced-motion:reduce)').matches;

  function renderFrame(now) {
    const d = Math.min(window.devicePixelRatio || 1, 1.5);
    if (canvas.width !== window.innerWidth * d || canvas.height !== window.innerHeight * d) {
      canvas.width = window.innerWidth * d;
      canvas.height = window.innerHeight * d;
      gl.viewport(0, 0, canvas.width, canvas.height);
    }

    mx += (tx - mx) * 0.05;
    my += (ty - my) * 0.05;
    sc += (window.scrollY / window.innerHeight - sc) * 0.08;

    gl.uniform2f(U('r'), canvas.width, canvas.height);
    gl.uniform2f(U('m'), mx, my);
    gl.uniform1f(U('t'), still ? 0 : now / 1000);
    gl.uniform1f(U('s'), sc);

    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    requestAnimationFrame(renderFrame);
  }

  requestAnimationFrame(renderFrame);
}
