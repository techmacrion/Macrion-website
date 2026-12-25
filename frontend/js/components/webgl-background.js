/**
 * WebGL Background Component
 * Renders domain-warped chrome ripples shader reacting to pointer move and scroll.
 */

export function initWebGLBackground(still) {
  const canvas = document.getElementById('gl');
  if (!canvas) return null;

  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false });
  if (!gl) {
    console.warn('[Macrion] WebGL not supported on this device.');
    return null;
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
  vec3 baseNavy = vec3(0.018, 0.035, 0.085);
  vec3 chromeDiffuse = vec3(0.18, 0.30, 0.52) * d + vec3(0.38, 0.48, 0.66) * pow(d, 2.2);
  vec3 chromeSpecular = vec3(0.88, 0.95, 1.0) * sp * 1.5 + vec3(0.24, 0.54, 1.0) * pow(sp, 0.5) * 0.90;
  vec3 col = baseNavy + chromeDiffuse + chromeSpecular;
  col *= 0.58 * (1.0 - 0.64 * dot(uv, uv));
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

  // Look these up once: asking the driver every frame stalls the main thread
  const [uR, uM, uT, uS] = ['r', 'm', 't', 's'].map(n => gl.getUniformLocation(pr, n));
  let mx = 0, my = 0, tx = 0, ty = 0;

  window.addEventListener('pointermove', e => {
    tx = e.clientX / window.innerWidth - 0.5;
    ty = 0.5 - e.clientY / window.innerHeight;
  }, { passive: true });

  // The image is soft, so a smaller buffer looks the same and costs far less.
  // The canvas is 100lvh tall, so a phone's collapsing address bar doesn't resize it.
  let viewH = 1;
  let changed = true;
  const resize = () => {
    const scale = Math.min(0.8, 1280 / canvas.clientWidth);
    viewH = canvas.clientHeight;
    canvas.width = Math.round(canvas.clientWidth * scale);
    canvas.height = Math.round(viewH * scale);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(uR, canvas.width, canvas.height);
    changed = true;
  };
  resize();
  new ResizeObserver(resize).observe(canvas);

  let lastScroll = -1;
  return function draw(now) {
    const sc = window.scrollY / viewH;
    if (still && !changed && sc === lastScroll) return;
    changed = false;
    lastScroll = sc;
    if (!still) {
      mx += (tx - mx) * 0.05;
      my += (ty - my) * 0.05;
    }
    gl.uniform2f(uM, mx, my);
    gl.uniform1f(uT, still ? 0 : now / 1000);
    gl.uniform1f(uS, sc);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
}
