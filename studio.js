import {classify} from './intent.js';

const $=s=>document.querySelector(s);
const all=s=>[...document.querySelectorAll(s)];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const clock=$('time');
const riyadh=new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Riyadh'});
function tick(){clock.textContent=riyadh.format(new Date())+' UTC+3'}
tick();setInterval(tick,30000);

const input=$('#demo-apex input');
const ranking=$('#ranking');
const prompts=['Can I park nearby?','What does cleaning cost?','When are you open?','Tell me a joke'];
function match(){
  const prediction=classify(input.value);
  const found=prediction.intent!=='unknown';
  $('#demo-apex output').textContent=found?'Matched → '+prediction.intent:'No clear match';
  $('.model').classList.toggle('accepted',found);
  $('.model').classList.remove('routing-now');
  void ranking.offsetWidth;
  $('.model').classList.add('routing-now');
  const [[,first],[,second]]=prediction.ranking;
  $('.explain').textContent=found?'The top score is at least 0.44 and leads by at least 0.09.':first<.44?'No score reaches 0.44. Apex asks for clarification.':first-second<.09?'Two answers are too close. Apex asks for clarification.':'Too little text to route this question.';
  ranking.replaceChildren(...prediction.ranking.slice(0,3).map(([name,score])=>{
    const row=document.createElement('div');
    row.className='rank';
    const track=document.createElement('i'),bar=document.createElement('b');
    bar.style.width=Math.min(100,score*100)+'%';
    if(prediction.intent===name)bar.style.background='var(--warm)';
    track.append(bar);row.append(name,track,score.toFixed(2));
    return row;
  }));
  all('#demo-apex .examples button').forEach((btn,i)=>btn.setAttribute('aria-pressed',String(input.value===prompts[i])));
}
$('#demo-apex form').onsubmit=e=>{e.preventDefault();match()};
all('#demo-apex .examples button').forEach((btn,i)=>btn.onclick=()=>{input.value=prompts[i];match()});
match();
$('#copy').onclick=async event=>{
  const btn=event.target;
  try{
    await navigator.clipboard.writeText($('.email').href.slice(7));
    btn.textContent='Copied ✓';
  }catch{
    const r=document.createRange();r.selectNodeContents($('.email').firstChild);
    const s=getSelection();s.removeAllRanges();s.addRange(r);
    btn.textContent='Email selected';
  }
  setTimeout(()=>btn.textContent='Copy email',2100);
};

const mast=$('.mast'),sky=$('.scene'),pause=$('#pause'),canvas=$('#flock');
const ctx=canvas.getContext('2d'),arc=$('#arc'),total=arc.getTotalLength();
let active=!reduced.matches,visible=true,clockTime=0,frame=0,prev=0;
const birds=[[0,0,1.05],[-22,-22,.73],[-52,-8,.79],[-71,-28,.62],[-90,-16,.55],[-37,24,.8],[-82,29,.54],[-112,37,.37]];
// Draw wing silhouettes along staggered paths in the same viewBox as the horizon.
function flight(t){
  const dot=arc.getPointAtLength(total*(.5+.44*Math.cos(.29*t+1.1)));
  $('#satellite').setAttribute('transform','translate('+dot.x+' '+dot.y+')');
  if(!ctx)return;
  ctx.clearRect(0,0,1902,827);
  ctx.fillStyle='#291f19';
  birds.forEach(([dx,dy,size],i)=>{
    const phase=2.7*t+i*2.68;
    const x=1174+dx+56*Math.sin(.21*t)+9*Math.sin(.72*t+i);
    const y=421+dy-22*Math.sin(.32*t)+9*Math.cos(.65*t+i);
    const wing=6*Math.sin(phase);
    ctx.save();ctx.translate(x,y);ctx.scale(size,size);ctx.rotate(-.18+.18*Math.sin(.8*t+i));
    ctx.beginPath();
    ctx.moveTo(-12,-3+wing);
    ctx.quadraticCurveTo(-6,-6+wing*.45,0,-1);
    ctx.quadraticCurveTo(7,-6+wing*.45,13,-4+wing);
    ctx.quadraticCurveTo(5,-3+wing*.42,0,2);
    ctx.quadraticCurveTo(-4,-3+wing*.42,-12,-3+wing);
    ctx.fill();ctx.restore();
  });
}
function size(){
  const k=Math.min(1.5,sky.clientWidth*devicePixelRatio/1902);
  canvas.width=1902*k;canvas.height=827*k;
  ctx?.setTransform(k,0,0,k,0,0);flight(clockTime);
}
function loop(now){
  if(!prev||now-prev>32){
    clockTime+=prev?Math.min(65,now-prev)/1000:0;
    prev=now;flight(clockTime);
  }
  frame=requestAnimationFrame(loop);
}
function sync(){
  cancelAnimationFrame(frame);prev=0;
  mast.classList.toggle('paused',!active);
  pause.setAttribute('aria-label',active?'Pause scene':'Play scene');
  pause.querySelector('path').setAttribute('d',active?'M4 1h3v14H4zm7 0h3v14h-3z':'M4 1L16 8 4 15Z');
  if(active&&visible&&!document.hidden)frame=requestAnimationFrame(loop);
  scrollView();
}
function scrollView(){
  const y=Math.max(0,scrollY);
  $('.progress').style.transform='scaleX('+Math.min(1,y/Math.max(1,document.documentElement.scrollHeight-innerHeight))+')';
  if(y<mast.offsetHeight+50){
    sky.style.translate=active&&!reduced.matches?'0 '+(y*.18)+'px':'none';
    $('.copy').style.translate=active&&!reduced.matches?'0 '+(-y*.075)+'px':'none';
  }
}
pause.onclick=()=>{active=!active;sync()};
reduced.addEventListener('change',()=>{active=!reduced.matches;sync()});
document.addEventListener('visibilitychange',sync);
window.addEventListener('resize',size);
window.addEventListener('scroll',scrollView,{passive:true});
size();sync();
if('IntersectionObserver' in window)new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(mast);

if(window.Motion&&'IntersectionObserver' in window){
  const {animate,inView,stagger}=window.Motion;
  const ease=[.18,.8,.23,1];
  inView('.work,.role,.sec-title,.demo-tabs,#contact',node=>{
    node.classList.add('entered');
    if(reduced.matches)return;
    if(node.matches('.work')){
      animate(node.querySelector('.preview'),{clipPath:['inset(12% 8% 12% 8% round 42px)','inset(0% 0% 0% 0% round 14px)']},{duration:.88,ease});
      animate([...node.querySelector('.project-copy').children],{opacity:[0,1],y:[32,0]},{duration:.62,ease,delay:stagger(.065)});
    }else animate(node,{opacity:[0,1],y:[26,0]},{duration:.7,ease});
  },{amount:.06});
  for(const el of all('.preview')){
    const mock=el.querySelector('.mock');
    el.onpointermove=e=>{
      if(e.pointerType==='touch'||reduced.matches)return;
      const box=el.getBoundingClientRect();
      const x=(e.clientX-box.left)/box.width-.5,y=(e.clientY-box.top)/box.height-.5;
      animate(mock,{rotateX:-y*13,rotateY:x*16,rotateZ:0},{duration:.4,ease});
    };
    el.onpointerleave=()=>{
      if(!reduced.matches)animate(mock,{rotateX:0,rotateY:0,rotateZ:el.matches('.apex,.ledger')?-4:4},{duration:.7,ease});
    };
  }
}

for(const trigger of all('.replay')){
  trigger.onclick=()=>{
    const project=trigger.closest('.work');
    const view=project.querySelector('.preview');
    if(view.matches('.daylight')){
      const night=view.classList.toggle('night');
      view.querySelector('.weather strong').textContent=night?'17°C':'24°C';
      trigger.setAttribute('aria-pressed',String(night));
      trigger.querySelector('span').textContent=night?'Day view':'Night view';
      trigger.setAttribute('aria-label',trigger.querySelector('span').textContent);
    }else if(reduced.matches){
      const show=project.querySelector('details');
      show.open=!show.open;
    }else{
      project.classList.remove('entered');
      void project.offsetWidth;
      project.classList.add('entered');
    }
  };
  function labelAction(){
    if(trigger.parentElement.querySelector('.daylight'))return;
    trigger.hidden=reduced.matches;
  }
  reduced.addEventListener('change',labelAction);
  labelAction();
}
