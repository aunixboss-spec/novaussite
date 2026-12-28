(()=>{(()=>{"use strict";if(window.NovausHalftone)return;let N={dots:{id:0,angle:45},lines:{id:1,angle:0},waves:{id:2,angle:0},cross:{id:3,angle:45}},Z=2,J=2048*2048,x=500,ee=`#version 300 es
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`,te=`#version 300 es
precision highp float;
uniform sampler2D uImage;
uniform vec2 uRes;
uniform vec2 uImageRes;
uniform float uDpr;
uniform float uIntro;
uniform vec4 uInk;
uniform vec4 uPaper;
out vec4 outColor;

float luma(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }

float inkAmount(vec3 c, float contrast) {
  float inkL = uInk.a > 0.0 ? luma(uInk.rgb / uInk.a) : 0.0;
  float paperL = uPaper.a > 0.0 ? luma(uPaper.rgb / uPaper.a) : 1.0 - step(0.5, inkL);
  float span = paperL - inkL;
  if (abs(span) < 0.05) span = inkL < 0.5 ? 1.0 : -1.0;
  float amount = (inkL + span - luma(c)) / span;
  return clamp((amount - 0.5) * contrast + 0.5, 0.0, 1.0);
}

vec2 imageUv(vec2 frag) {
  float surface = uRes.x / uRes.y;
  float image = uImageRes.x / uImageRes.y;
  vec2 scale = surface > image ? vec2(1.0, image / surface) : vec2(surface / image, 1.0);
  return (frag / uRes - 0.5) * scale + 0.5;
}
`,ne=`
uniform float uSize;
uniform float uAngle;
uniform float uPattern;
uniform float uContrast;

mat2 rotation(float a) {
  float c = cos(a);
  float s = sin(a);
  return mat2(c, s, -s, c);
}

float darkness(vec2 frag) {
  return inkAmount(texture(uImage, imageUv(frag)).rgb, uContrast);
}

float dotArea(float r) {
  if (r <= 0.5) return 3.14159265 * r * r;
  float overhang = r * r * acos(0.5 / r) - 0.5 * sqrt(r * r - 0.25);
  return 3.14159265 * r * r - 4.0 * overhang;
}

float dotRadius(float coverage) {
  if (coverage <= 0.78539816) return sqrt(coverage / 3.14159265);
  float lo = 0.5;
  float hi = 0.70710678;
  for (int i = 0; i < 12; i++) {
    float mid = 0.5 * (lo + hi);
    if (dotArea(mid) < coverage) lo = mid;
    else hi = mid;
  }
  return 0.5 * (lo + hi);
}

float line(float y, float halfWidth) {
  float d = abs(fract(y) - 0.5);
  float aa = fwidth(y) * 0.75;
  return 1.0 - smoothstep(halfWidth - aa, halfWidth + aa, d);
}

// Intro: the picture develops from the top down as uIntro runs from 0 to 1.
float develop(vec2 frag) {
  float y = 1.0 - frag.y / uRes.y;
  return smoothstep(y, y + 0.35, uIntro * 1.35);
}

void main() {
  float cell = uSize * uDpr;
  vec2 frag = gl_FragCoord.xy;
  mat2 toScreen = rotation(uAngle);
  vec2 p = toScreen * frag / cell;
  int pattern = int(uPattern + 0.5);
  float ink;

  if (pattern == 0) {
    vec2 center = transpose(toScreen) * ((floor(p) + 0.5) * cell);
    float radius = dotRadius(darkness(center));
    float d = length(fract(p) - 0.5);
    float aa = fwidth(p.x) * 0.5;
    ink = 1.0 - smoothstep(radius - aa, radius + aa, d);
  } else if (pattern == 3) {
    float halfWidth = (1.0 - sqrt(1.0 - darkness(frag))) * 0.5;
    vec2 q = rotation(1.5708) * p;
    ink = max(line(p.y, halfWidth), line(q.y, halfWidth));
  } else {
    float wave = pattern == 2 ? sin(p.x * 1.1) * 0.45 : 0.0;
    ink = line(p.y + wave, darkness(frag) * 0.5);
  }

  outColor = mix(uPaper, uInk, ink * develop(frag));
}
`,X="novaus-halftone-style",ae=`
.halftone-image {
  position: relative;
  overflow: hidden;
  isolation: isolate;
}
.halftone-image > img {
  display: block;
  width: 100%;
  height: 100%;
  max-width: none;
  object-fit: cover;
  opacity: 1;
  transition: opacity ${x}ms ease;
}
.halftone-image[data-state="loading"] > img,
.halftone-image[data-state="ready"] > img { opacity: 0; }
.halftone-image > .ht-canvas {
  pointer-events: none;
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  max-width: none;
  opacity: 0;
  transition: opacity ${x}ms ease;
}
.halftone-image[data-state="ready"] > .ht-canvas { opacity: 1; }
.halftone-image > .ht-pulse {
  pointer-events: none;
  position: absolute;
  inset: 0;
  opacity: 0;
  transition: opacity ${x}ms ease;
}
.halftone-image[data-state="loading"] > .ht-pulse { opacity: 1; }
.halftone-image > .ht-pulse > i {
  display: block;
  width: 100%;
  height: 100%;
  background: currentColor;
  opacity: 0.1;
  animation: ht-pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}
@keyframes ht-pulse {
  0%, 100% { opacity: 0.1; }
  50% { opacity: 0.05; }
}
@media (prefers-reduced-motion: reduce) {
  .halftone-image > img,
  .halftone-image > .ht-canvas,
  .halftone-image > .ht-pulse { transition: none; }
  .halftone-image > .ht-pulse > i { animation: none; }
}
`;function F(){if(document.getElementById(X))return;let e=document.createElement("style");e.id=X,e.textContent=ae,document.head.appendChild(e)}let d;function z(e){if(!e||e==="transparent"||e==="rgba(0, 0, 0, 0)")return[0,0,0,0];if(d||(d=document.createElement("canvas").getContext("2d",{willReadFrequently:!0})),!d)return[0,0,0,0];d.clearRect(0,0,1,1),d.fillStyle="#000",d.fillStyle=e,d.fillRect(0,0,1,1);let[t,n,a,c]=d.getImageData(0,0,1,1).data,r=c/255;return[t/255*r,n/255*r,a/255*r,r]}let h,q=new Set;function W(e,t,n){let a=e.createShader(t);return a?(e.shaderSource(a,n),e.compileShader(a),a):null}function re(){let e=document.createElement("canvas"),t=e.getContext("webgl2",{antialias:!1,premultipliedAlpha:!0});return t?(e.addEventListener("webglcontextlost",n=>{n.preventDefault(),h=void 0,queueMicrotask(()=>{for(let a of q)a.request()})}),{gl:t,canvas:e,parallel:t.getExtension("KHR_parallel_shader_compile"),program:void 0}):null}function oe(){return h!==void 0||(h=re()),h}function ie(e){let{gl:t}=e,n=W(t,t.VERTEX_SHADER,ee),a=W(t,t.FRAGMENT_SHADER,te+ne),c=t.createProgram();return!n||!a||!c?null:(t.attachShader(c,n),t.attachShader(c,a),t.linkProgram(c),t.deleteShader(n),t.deleteShader(a),{program:c,pending:!0,locations:new Map})}function se(e){let{gl:t,parallel:n}=e;e.program===void 0&&(e.program=ie(e));let a=e.program;if(!a)return!1;if(a.pending){if(n&&!t.getProgramParameter(a.program,n.COMPLETION_STATUS_KHR))return null;if(t.getProgramParameter(a.program,t.LINK_STATUS))a.pending=!1;else{for(let c of t.getAttachedShaders(a.program)||[]){let r=t.getShaderInfoLog(c);r&&console.error(r)}return console.error(t.getProgramInfoLog(a.program)),t.deleteProgram(a.program),e.program=null,!1}}return a}function G(e,t,n){return t.locations.has(n)||t.locations.set(n,e.gl.getUniformLocation(t.program,n)),t.locations.get(n)??null}function ce(e,t,n){t!==null&&(typeof n=="number"?e.uniform1f(t,n):n.length===2?e.uniform2fv(t,n):n.length===3?e.uniform3fv(t,n):e.uniform4fv(t,n))}function M(e){return[e.naturalWidth,e.naturalHeight]}function le(e,t){let[n,a]=M(t);if(!n||!a)return null;let c=e.getParameter(e.MAX_TEXTURE_SIZE),r=Math.min(1,c/Math.max(n,a));if(r===1)return t;let i=document.createElement("canvas");i.width=Math.max(1,Math.floor(n*r)),i.height=Math.max(1,Math.floor(a*r));let s=i.getContext("2d");return s?(s.drawImage(t,0,0,i.width,i.height),i):null}function ue(e,t,n){e.getError(),e.bindTexture(e.TEXTURE_2D,t),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!0),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1);let a=le(e,n);if(!a)return!1;try{e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,a)}catch{return!1}return e.getError()!==e.NO_ERROR?!1:(e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.getError()===e.NO_ERROR)}let fe=["uRes","uImageRes","uDpr","uIntro","uInk","uPaper","uSize","uAngle","uPattern","uContrast"];function de(e,t,n,a,c){let{gl:r}=e,{width:i,height:s}=a.canvas;(e.canvas.width<i||e.canvas.height<s)&&(e.canvas.width=Math.max(e.canvas.width,i),e.canvas.height=Math.max(e.canvas.height,s)),r.viewport(0,0,i,s),r.useProgram(t.program),r.activeTexture(r.TEXTURE0),r.bindTexture(r.TEXTURE_2D,n),r.uniform1i(G(e,t,"uImage"),0);for(let p of fe)ce(r,G(e,t,p),c[p]);r.drawArrays(r.TRIANGLES,0,3),a.clearRect(0,0,i,s),a.drawImage(e.canvas,0,e.canvas.height-s,i,s,0,0,i,s)}let y;function me(){return y??(y=window.matchMedia("(prefers-reduced-motion: reduce)")),y.matches}function B(e){let t=e.dataset,n=Object.prototype.hasOwnProperty.call(N,t.pattern)?t.pattern:"dots",a=N[n],c=(r,i)=>{if(r==null||r==="")return i;let s=parseFloat(r);return Number.isFinite(s)?s:i};return{pattern:a.id,size:Math.max(2,c(t.size,8)),angle:c(t.angle,a.angle)*Math.PI/180,contrast:c(t.contrast,1),intro:Math.max(0,c(t.intro,1.2))}}function L(e){if(e.__halftone)return e.__halftone;e.classList.add("halftone-image");let t=e.querySelector("img");t||(t=document.createElement("img"),t.decoding="async",e.prepend(t)),e.dataset.src&&t.getAttribute("src")!==e.dataset.src&&t.setAttribute("src",e.dataset.src),!t.hasAttribute("alt")&&e.dataset.alt!==void 0&&(t.alt=e.dataset.alt);let n=document.createElement("canvas");n.className="ht-canvas",n.setAttribute("aria-hidden","true");let a=document.createElement("div");a.className="ht-pulse",a.setAttribute("aria-hidden","true");let c=document.createElement("i");a.appendChild(c),e.append(a,n);let r=n.getContext("2d"),i=B(e),s=t.getAttribute("src")||"",p="",g=null,m=null,C=!0,v=!1,w=!1,b=!("IntersectionObserver"in window),_=1,H=[0,0,0,1],K=[1,1,1,1],T=null,E=!1,D=0,I=!1,O=o=>{p!==o&&(p=o,e.dataset.state=o)},V=()=>{let o=getComputedStyle(e);H=z(o.color),K=z(o.backgroundColor)},A=()=>{g&&m&&g.gl.deleteTexture(m),m=null,g=null,C=!0},R=()=>{w=!0,A(),O("plain")},pe=o=>{D=0,!(!b||!v||w)&&ge(o)&&f()},f=()=>{D||!b||!v||w||(D=requestAnimationFrame(pe))},ge=o=>{let l=oe();if(!l)return R(),!1;let u=se(l);if(u===null)return!0;if(u===!1||(g!==l&&(A(),g=l),!r))return R(),!1;if(C){if(m||(m=l.gl.createTexture()),!m||!ue(l.gl,m,t))return R(),!1;C=!1}let S=me(),P=1;return E||(T===null&&(T=o),S||i.intro<=0?(E=!0,P=1):(P=Math.min(1,(o-T)/(i.intro*1e3)),P>=1&&(E=!0))),de(l,u,m,r,{uRes:[n.width,n.height],uImageRes:M(t),uDpr:_,uIntro:P,uInk:H,uPaper:K,uSize:i.size,uAngle:i.angle,uPattern:i.pattern,uContrast:i.contrast}),O("ready"),!E},Y=()=>{let o=e.getBoundingClientRect(),l=Math.max(1,o.width*o.height);_=Math.min(window.devicePixelRatio||1,Z,Math.sqrt(J/l));let u=Math.max(1,Math.round(o.width*_)),S=Math.max(1,Math.round(o.height*_));n.width===u&&n.height===S||(n.width=u,n.height=S,f())},ve=()=>{V(),f()},j=()=>{v=!1,w=!1,A();let o=()=>{M(t)[0]&&(v=!0,f())};typeof t.decode=="function"?t.decode().catch(()=>{}).then(o):o()},$=()=>{if(v=!1,A(),I){I=!1,t.removeAttribute("crossorigin"),t.src=s;return}R()},Q=o=>{try{return new URL(o,location.href).origin!==location.origin}catch{return!1}};("ResizeObserver"in window?new ResizeObserver(Y):null)?.observe(e),"IntersectionObserver"in window&&new IntersectionObserver(l=>{for(let u of l)b=u.isIntersecting,b&&f()},{rootMargin:"200px"}).observe(e);let Ee=new MutationObserver(ve);for(let o=e;o;o=o.parentElement)Ee.observe(o,{attributes:!0,attributeFilter:["class","style","data-theme"]});new MutationObserver(o=>{let l=!1;for(let u of o)u.attributeName==="data-src"&&(l=!0);if(i=B(e),l){let u=e.dataset.src||t.getAttribute("src")||"";if(u&&u!==s){s=u,Q(s)&&(I=!0,t.crossOrigin="anonymous"),t.src=s;return}}f()}).observe(e,{attributes:!0,attributeFilter:["data-pattern","data-size","data-angle","data-contrast","data-intro","data-src"]}),y??(y=window.matchMedia("(prefers-reduced-motion: reduce)"));let Re=()=>f();y.addEventListener?.("change",Re),V(),O("loading"),Y(),Q(s)&&(I=!0,t.crossOrigin="anonymous"),t.addEventListener("load",j),t.addEventListener("error",$),t.complete&&(t.naturalWidth?j():s&&$());let U={request:f,replay(){if(i.intro<=0){f();return}T=null,E=!1,f()}};return e.__halftone=U,q.add(U),U}function k(e=document){F();for(let t of e.querySelectorAll("[data-halftone]"))L(t)}function he(e){let t=typeof e=="string"?document.querySelector(e):e;(t?.__halftone||(t?L(t):null))?.replay()}window.NovausHalftone={init:k,mount(e){return F(),L(e)},replay:he},document.readyState==="loading"?document.addEventListener("DOMContentLoaded",()=>k(),{once:!0}):k()})();})();
