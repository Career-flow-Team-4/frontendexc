import { useEffect, useRef } from 'react';

// Lightweight WebGL2 adaptation of the supplied Originkit Ribbon Glow.
export default function RibbonGlow() {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current, gl = canvas?.getContext('webgl2', { antialias:false, alpha:false });
    if (!gl) return;
    const vs = `#version 300 es\nconst vec2 P[3]=vec2[3](vec2(-1.,-1.),vec2(3.,-1.),vec2(-1.,3.));void main(){gl_Position=vec4(P[gl_VertexID],0.,1.);}`;
    const fs = `#version 300 es
precision highp float;uniform vec2 uRes;uniform float uTime;uniform vec2 uMouse;out vec4 o;
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
void main(){vec2 p=(gl_FragCoord.xy-.5*uRes)/uRes.y;vec2 d=p-uMouse;float w=exp(-dot(d,d)/.17);p=uMouse+rot(w*.34)*d;p=rot(.47)*p/1.12;float t=uTime*.42+12.;float breath=.5+(-sin(uTime*.7)+sin(uTime*.5+1.))*.25;vec2 u=rot(.6)*(p-vec2(-.62,.24)*(1.));mat2 fold=mat2(cos(2.13),sin(2.13),-.963,cos(2.13));vec3 col=vec3(0.);for(float i=1.;i<=84.;i++){u.x-=sin(u.y*.42+t+i*.007)*.13;u.y-=sin(u.x*2.4-t+i*.02)*.027;u=fold*u*.953;vec2 q=(u-vec2(.36+breath*.1,0.))*vec2(2.1,.17);float g=.0021/(dot(q,q)+.0019)*(.25+breath*.4);float k=sin(i*.16+t*1.2+length(u)*2.)*.5+.5;col+=g*mix(mix(vec3(12.,173.,180.)/255.,vec3(23.,155.,193.)/255.,smoothstep(0.,.5,k)),vec3(45.,114.,222.)/255.,smoothstep(.5,1.,k))*exp2(-length(u)*.37);}
col=col*2.4/(col*2.4+vec3(.7));col=pow(clamp(col,0.,1.),vec3(.85,.92,.98));vec3 bg=vec3(.027,.035,.055);o=vec4(bg+col*(1.-bg),1.);}`;
    const compile=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);return gl.getShaderParameter(s,gl.COMPILE_STATUS)?s:null;};
    const v=compile(gl.VERTEX_SHADER,vs), f=compile(gl.FRAGMENT_SHADER,fs); if(!v||!f)return;
    const prog=gl.createProgram();gl.attachShader(prog,v);gl.attachShader(prog,f);gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))return;
    gl.useProgram(prog);gl.bindVertexArray(gl.createVertexArray());let raf,tm=0,mx=0,my=0;
    const move=e=>{const r=canvas.getBoundingClientRect();mx=(e.clientX-r.left)/r.height-r.width/r.height/2;my=(r.height/2-(e.clientY-r.top))/r.height;};canvas.addEventListener('pointermove',move);
    const draw=()=>{const d=Math.min(devicePixelRatio||1,1.5),w=Math.max(1,canvas.clientWidth*d),h=Math.max(1,canvas.clientHeight*d);if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}gl.viewport(0,0,w,h);gl.uniform2f(gl.getUniformLocation(prog,'uRes'),w,h);gl.uniform1f(gl.getUniformLocation(prog,'uTime'),tm+=.012);gl.uniform2f(gl.getUniformLocation(prog,'uMouse'),mx,my);gl.drawArrays(gl.TRIANGLES,0,3);raf=requestAnimationFrame(draw);};draw();return()=>{cancelAnimationFrame(raf);canvas.removeEventListener('pointermove',move);gl.deleteProgram(prog);};
  },[]);
  return <canvas className="ribbon-canvas" ref={ref} aria-hidden="true"/>;
}
