// A swept tube with a moving studio reflection. The surface, normals and
// silhouette are computed in object space; there are no video or texture files.
const stage=document.querySelector('#visual'), canvas=stage.querySelector('canvas');
const fallback=stage.querySelector('img'), controls=stage.querySelector('.console');
function still(){
  canvas.hidden=true;
  controls.hidden=true;
  fallback.hidden=false;
}
// Canvas renderer for devices that cannot create a WebGL context.
// Project sample rings along the same three tracks, painting back to front.
function particleRenderer(ctx){
  const tau=Math.PI*2, {sin,cos}=Math;
  function point(a,shape,time){
    if(shape===0){
      const r=1.23+.46*cos(3*a);
      return [r*sin(2*a),r*cos(2*a),.63*sin(3*a)];
    }
    if(shape===1){
      const r=1.21+.26*sin(5*a);
      return [r*cos(a),r*sin(a),.68*sin(4*a+time*.55)];
    }
    return [1.3*sin(a),1.04*sin(2*a),.65*cos(a)];
  }
  const colors=Array.from({length:48},(_,i)=>{
    const t=i/47;
    return 'rgb('+[160+50*t,128+124*t,255-140*t].map(Math.round).join(',')+')';
  });
  return function render(mode,time,x,y,change){
    const w=canvas.width,h=canvas.height;
    const angle=time*.115-.30, ax=y+.28*sin(time*.46)-.21, ay=x+.36*cos(time*.38)+.12;
    const pitch=cos(ax),roll=sin(ax),yaw=cos(ay),turn=sin(ay),c=cos(angle),s=sin(angle);
    const scale=w*(mode===2?.218:.194)*(1-change*.13);
    const layers=Array.from({length:54},()=>[]);
    const count=w<520?155:230;
    for(let i=0;i<count;i++){
      const a=i*tau/count,[px,py,pz]=point(a,mode,time),[qx,qy,qz]=point(a+.001,mode,time);
      const dx=qx-px,dy=qy-py,dz=qz-pz;
      const norm=Math.hypot(dx,dy),length=Math.hypot(dx,dy,dz);
      const radius=(mode===2?.48:.42)+.026*cos(6*a+time*.62);
      const sideX=dy/norm,sideY=-dx/norm;
      for(let j=0;j<44;j++){
        const b=j*tau/44+a*2-.13*time,u=radius*cos(b),v=radius*sin(b);
        const X=px+u*sideX-v*sideY*dz/length;
        const Y=py+u*sideY+v*sideX*dz/length;
        const Z=pz-v*norm/length;
        const y1=Y*pitch-Z*roll,z1=Y*roll+Z*pitch;
        const x1=X*yaw-z1*turn,z2=X*turn+z1*yaw;
        const k=scale/(1-.104*z2);
        const color=Math.floor(47*Math.pow(.5+.5*sin(3*a-time*.37+.58*cos(b)),3));
        const depth=Math.min(53,Math.max(0,Math.floor(26+11*z2)));
        layers[depth].push([w/2+k*(x1*c-y1*s),h/2+k*(x1*s+y1*c),color]);
      }
    }
    ctx.clearRect(0,0,w,h);
    layers.forEach((layer,i)=>{
      const size=(1.55+2.6*i/54)*w/665;
      ctx.globalAlpha=.23+.74*i/54;
      for(const [a,b,tint] of layer){
        ctx.fillStyle=colors[tint];
        ctx.fillRect(a,b,size,size);
      }
    });
  };
}

function boot(){
  const gl=canvas.getContext('webgl',{antialias:true,alpha:true,premultipliedAlpha:false,preserveDrawingBuffer:false});
  const ctx=gl?null:canvas.getContext('2d');
  if(!gl&&!ctx)return still();
  let paint;
  if(gl){
  const vs=`
    precision highp float;
    attribute vec2 uv;
    uniform vec2 turn;
    uniform float aspect, time, shape, shrink;
    varying vec3 N, P;
    varying vec2 coord;
    mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
    vec3 spine(float a){
      if(shape<0.5){
        float r=1.23+0.46*cos(3.*a);
        return vec3(r*sin(2.*a),r*cos(2.*a),.63*sin(3.*a));
      }
      if(shape<1.5){
        float r=1.21+.26*sin(5.*a);
        return vec3(r*cos(a),r*sin(a),.68*sin(4.*a+time*.55));
      }
      return vec3(1.3*sin(a),1.04*sin(2.*a),.65*cos(a));
    }
    void main(){
      float u=uv.x*6.2831853;
      float v=uv.y*6.2831853;
      vec3 C=spine(u);
      vec3 T=normalize(spine(u+.001)-spine(u-.001));
      vec3 B=normalize(cross(T,vec3(0.,0.,1.)));
      vec3 A=cross(B,T);
      float thick=shape<.5?.408:shape<1.5?.38:.47;
      float radius=thick+.036*cos(u*6.+time*.62);
      vec3 n=cos(v)*A+sin(v)*B;
      vec3 p=C+radius*n;
      mat2 x=rot(turn.y+.28*sin(time*.46)-.21);
      mat2 y=rot(turn.x+.36*cos(time*.38)+.12);
      mat2 z=rot(-.30+time*.115);
      p.yz=x*p.yz; n.yz=x*n.yz;
      p.xz=y*p.xz; n.xz=y*n.xz;
      p.xy=z*p.xy; n.xy=z*n.xy;
      float scale=shape>1.5?.411:.384;
      float depth=1.-.104*p.z;
      gl_Position=vec4(p.x*scale*shrink,p.y*scale*shrink*aspect,-p.z*.28,depth);
      P=p;N=n;coord=uv;
    }`;
  const fs=`
    precision highp float;
    varying vec3 P, N;
    varying vec2 coord;
    uniform float time;
    float strip(float d,float w){return exp(-d*d/w);}
    void main(){
      vec3 n=normalize(N);
      vec3 v=normalize(vec3(0.,0.,9.6)-P);
      vec3 r=reflect(-v,n);
      float f=pow(1.-clamp(dot(n,v),0.,1.),2.);
      float t=coord.x*6.2831853;
      float flow=sin(3.*t-time*.37+.58*cos(6.2831853*coord.y));
      vec3 violet=vec3(.56,.39,1.);
      vec3 ice=vec3(.58,.78,1.);
      vec3 lime=vec3(.72,1.,.44);
      vec3 tint=mix(violet,ice,.32+.27*cos(2.*t+time*.27));
      tint=mix(tint,lime,smoothstep(.53,.98,flow));
      float key=max(0.,dot(n,normalize(vec3(-.54,.83,.4))));
      float q=r.y+.3*r.x+.22*r.z;
      float g=r.x-.22*r.z+.25*r.y;
      float light=.16+.45*key+.37*strip(q-.41,.18)+.52*strip(q+.55,.039)+.51*strip(g+.6,.065);
      light*=.83+.17*P.z;
      vec3 color=tint*light;
      color+=vec3(.92,.85,1.)*(.68*strip(q-.67,.0024)+.42*strip(g-.82,.008)+.37*strip(q+.68,.002));
      color=mix(color,tint*1.18,f*.84);
      float line=.5+.5*cos(6.2831853*(34.*coord.y+6.*coord.x)-time*.45);
      color*=.82+.18*smoothstep(.09,.65,line);
      color+=.16*pow(line,7.)*tint;
      color+=vec3(.68,.91,1.)*pow(f,4.)*.46;
      gl_FragColor=vec4(color,1.);
    }`;
  const program=gl.createProgram();
  function shader(type,source){
    const sh=gl.createShader(type);gl.shaderSource(sh,source);gl.compileShader(sh);
    if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
    gl.attachShader(program,sh);
  }
  shader(gl.VERTEX_SHADER,vs);shader(gl.FRAGMENT_SHADER,fs);gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const cols=264,rows=72,pts=[],indices=[];
  for(let i=0;i<=cols;i++)for(let j=0;j<=rows;j++){
    pts.push(i/cols,j/rows);
    const a=i*(rows+1)+j,b=a+rows+1;
    if(i<cols&&j<rows)indices.push(a,b,a+1,b,b+1,a+1);
  }
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(pts),gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW);
  const uv=gl.getAttribLocation(program,'uv');
  gl.enableVertexAttribArray(uv);gl.vertexAttribPointer(uv,2,gl.FLOAT,false,0,0);
  gl.enable(gl.DEPTH_TEST);
  const un=name=>gl.getUniformLocation(program,name);
  const T=un('time'),A=un('aspect'),R=un('turn'),S=un('shape'),K=un('shrink');
  paint=(mode,clock,x,y,change)=>{
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.uniform1f(T,clock);gl.uniform1f(A,canvas.width/canvas.height);
    gl.uniform1f(S,mode);gl.uniform2f(R,x,y);gl.uniform1f(K,1.-change*.13);
    gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0);
  }
  }else paint=particleRenderer(ctx);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let playing=!reduced.matches,inView=true,last=0,id=0,clock=0,mode=0;
  let x=0,y=0,goalX=0,goalY=0,change=0;
  const buttons=controls.querySelectorAll('.switch button'),play=controls.querySelector('#play');
  function draw(){paint(mode,clock,x,y,change)}
  function size(){
    const d=Math.min(devicePixelRatio||1,1.8,1150/Math.max(1,canvas.clientWidth));
    canvas.width=Math.max(1,Math.round(canvas.clientWidth*d));
    canvas.height=Math.max(1,Math.round(canvas.clientHeight*d));
    if(gl)gl.viewport(0,0,canvas.width,canvas.height);
    draw();
  }
  function frame(now){
    if(!last||now-last>(gl?30:40)){
      const dt=last?Math.min(.065,(now-last)*.001):0;
      last=now;clock+=dt;
      x+=(goalX-x)*.12;y+=(goalY-y)*.12;
      change=Math.max(0,change-dt*3.2);
      draw();
    }
    id=requestAnimationFrame(frame);
  }
  function sync(){
    cancelAnimationFrame(id);last=0;
    play.setAttribute('aria-label',playing?'Pause animation':'Play animation');
    play.firstElementChild.style.display=playing?'block':'none';
    play.querySelector('span').hidden=playing;
    if(playing&&inView&&!document.hidden)id=requestAnimationFrame(frame);
    else draw();
  }
  const triangle=document.createElement('span');
  triangle.textContent='▶︎';play.append(triangle);
  play.onclick=()=>{playing=!playing;sync()};
  buttons.forEach((btn,i)=>btn.onclick=()=>{
    mode=i;change=playing?1:0;
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
    controls.querySelector('#variant').textContent='0'+(i+1)+' / '+btn.getAttribute('aria-label');
    draw();
  });
  canvas.addEventListener('pointermove',e=>{
    if(e.pointerType==='touch'||!playing)return;
    const box=canvas.getBoundingClientRect();
    goalX=((e.clientX-box.left)/box.width-.5)*.94;
    goalY=((e.clientY-box.top)/box.height-.5)*.84;
  });
  canvas.addEventListener('pointerleave',()=>{goalX=goalY=0});
  reduced.addEventListener('change',()=>{playing=!reduced.matches;sync()});
  document.addEventListener('visibilitychange',sync);
  if('IntersectionObserver'in window)new IntersectionObserver(([e])=>{inView=e.isIntersecting;sync()}).observe(stage);
  canvas.addEventListener('webglcontextlost',()=>{cancelAnimationFrame(id);still()});
  controls.hidden=false;
  window.addEventListener('resize',size);
  size();sync();
}
try{boot()}catch(error){console.warn('Using static artwork',error);still()}
