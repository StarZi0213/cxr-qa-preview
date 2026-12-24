const $=id=>document.getElementById(id),all=cases.flatMap(c=>c.qs),pretty=t=>t.replaceAll('_',' ');
for(const [id,k] of [['label','c'],['task','t']]){for(const v of [...new Set(all.map(q=>q[k]))].sort())$(id).add(new Option(pretty(v),v));$(id).onchange=filter}
let list,j,k,q,visible;
function filter(){
 const term=$('search').value.trim().toLowerCase();
 list=cases.map(c=>({...c,qs:c.qs.filter(x=>(!$('label').value||x.c===$('label').value)&&(!$('task').value||x.t===$('task').value)&&[x.q,x.a,x.c,...x.o].join(' ').toLowerCase().includes(term))})).filter(c=>c.qs.length);
 $('status').textContent=list.length?list.length+' cases · '+list.reduce((n,c)=>n+c.qs.length,0).toLocaleString('en-US')+' questions':'0 cases';
 $('panel').hidden=!list.length;$('pick').replaceChildren(...list.map((c,i)=>new Option('Case '+String(c.n).padStart(3,'0'),i)));rail();if(list.length)go(0,0)
}
function rail(){
 $('empty').hidden=!!list.length;
 $('rail').replaceChildren(...list.map((c,i)=>{
  const b=document.createElement('button'),img=new Image(),s=document.createElement('span');
  img.loading='lazy';img.src='images/'+c.n+'.png';img.alt='Case ';s.textContent=String(c.n).padStart(3,'0');b.append(img,s);b.onclick=()=>go(i,0);return b
 }))
}
function focusItem(parent,index){
 const p=$(parent),el=p.children[index];p.querySelector('.active')?.classList.remove('active');el.classList.add('active');
 p.scrollLeft+=el.getBoundingClientRect().left-p.getBoundingClientRect().left-(p.clientWidth-el.offsetWidth)/2
}
function fit(){
 const im=$('scan'),s=$('stage'),ratio=Math.min(s.clientWidth/im.naturalWidth,s.clientHeight/im.naturalHeight);
 if(isFinite(ratio))Object.assign($('film').style,{width:im.naturalWidth*ratio+'px',height:im.naturalHeight*ratio+'px'})
}
new ResizeObserver(fit).observe($('stage'));$('scan').onload=fit;
function go(a,b){
 j=a;k=b;const c=list[j];q=c.qs[k];$('pick').selectedIndex=j;
 $('prev').disabled=!j;$('next').disabled=j===list.length-1;
 $('back').disabled=!j&&!k;$('forward').disabled=$('next').disabled&&k===c.qs.length-1;
 $('scan').src='images/'+c.n+'.png';$('size').textContent='Ref. '+c.w+' × '+c.h;
 $('count').textContent='Case '+(j+1)+' / '+list.length;focusItem('rail',j);
 visible=q.b.length>0&&q.a!=='NONE';$('box').disabled=!visible;draw();
 $('nums').replaceChildren(...c.qs.map((x,i)=>{let el=document.createElement('button');el.textContent=x.i;el.title=pretty(x.t);el.onclick=()=>go(j,i);return el}));focusItem('nums',k);
 $('finding').textContent=q.c;$('kind').textContent=pretty(q.t);$('promptText').textContent=q.q;
 const answers=q.t==='vote_multiselect_labels'?q.a.split('; '):[q.a];
 $('answer').replaceChildren();
 if(!q.o.length||!answers.every(v=>q.o.includes(v))){
  const title=document.createElement('strong');title.textContent=q.t==='bbox_output'?'✓ Answer · [xmin, ymin, xmax, ymax]':'✓ Answer';$('answer').append(title,q.a)
 }
 $('opts').replaceChildren(...q.o.map((o,i)=>{
  const el=document.createElement('div'),letter=document.createElement('span'),text=document.createElement('div');
  letter.className='letter';letter.textContent='ABCD'[i];el.className='option';
  if(answers.includes(o)){el.classList.add('good');const tag=document.createElement('strong');tag.textContent='✓ Correct answer';text.append(tag)}
  text.append(o);el.append(letter,text);return el
 }));
 $('position').textContent='QA '+(k+1)+' / '+c.qs.length;$('content').scrollTop=0
}
function draw(){
 $('box').classList.toggle('on',visible);$('box').setAttribute('aria-pressed',visible);
 let boxes=q.b;
 if(q.t==='bbox_output'){
  const [x,y,r,s]=JSON.parse(q.a),{w,h}=list[j];boxes=[[100*x/w,100*y/h,100*(r-x)/w,100*(s-y)/h]]
 }
 $('overlay').replaceChildren(...(visible?boxes:[]).map(([x,y,w,h])=>{let e=document.createElement('i');Object.assign(e.style,{left:x+'%',top:y+'%',width:w+'%',height:h+'%'});return e}))
}
$('box').onclick=()=>{visible=!visible;draw()};
$('search').oninput=filter;$('reset').onclick=()=>{for(let id of ['search','label','task'])$(id).value='';filter()};
$('pick').onchange=e=>go(+e.target.value,0);$('prev').onclick=()=>go(j-1,0);$('next').onclick=()=>go(j+1,0);
$('back').onclick=()=>k?go(j,k-1):go(j-1,list[j-1].qs.length-1);$('forward').onclick=()=>k+1<list[j].qs.length?go(j,k+1):go(j+1,0);
$('film').onclick=$('zoom').onclick=$('close').onclick=()=>document.fullscreenElement?document.exitFullscreen():$('stage').requestFullscreen();
document.onkeydown=e=>{if(!list.length||/INPUT|SELECT/.test(e.target.tagName))return;if(e.key==='ArrowRight')$('forward').click();if(e.key==='ArrowLeft')$('back').click()};
filter();
