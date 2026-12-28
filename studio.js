import {classify} from './intent.js';

const clock=document.querySelector('time');
const riyadh=new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Riyadh'});
function tick(){clock.textContent=riyadh.format(new Date())+' UTC+3'}
tick();setInterval(tick,30000);

if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries)if(entry.isIntersecting){
      entry.target.classList.add('entered');
      observer.unobserve(entry.target);
    }
  },{threshold:.12});
  document.querySelectorAll('article,.lab,.role,#contact').forEach(el=>observer.observe(el));
}

const input=document.querySelector('form input');
const ranking=document.querySelector('#ranking');
function match(){
  const prediction=classify(input.value);
  document.querySelector('output').textContent=prediction.intent==='unknown'?'No clear match':'Matched → '+prediction.intent;
  ranking.replaceChildren(...prediction.ranking.slice(0,3).map(([name,score])=>{
    const row=document.createElement('div');
    row.className='rank';
    const track=document.createElement('i'),bar=document.createElement('b');
    bar.style.width=Math.min(100,score*100)+'%';
    if(prediction.intent===name)bar.style.background='var(--lime)';
    track.append(bar);row.append(name,track,score.toFixed(2));
    return row;
  }));
}
document.querySelector('form').onsubmit=e=>{e.preventDefault();match()};
const prompts=['Can I park nearby?','What does cleaning cost?','When are you open?','Tell me a joke'];
document.querySelectorAll('.examples button').forEach((btn,i)=>{
  btn.onclick=()=>{input.value=prompts[i];match()};
});
match();
