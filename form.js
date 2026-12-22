const $=s=>document.querySelector(s);
const clock=()=> $('time').textContent=new Date().toLocaleTimeString('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit'})+' IST';
clock();setInterval(clock,15000);
const canvas=$('canvas'),ctx=canvas.getContext('2d'),{sin,cos,PI}=Math;
const motion=matchMedia('(prefers-reduced-motion: reduce)');
let paused=motion.matches,mode=0,angle=0,rot=.26,tilt=-.11,drag=null,visible=false,last=0;
const names=['Trefoil','Orbit','Cinquefoil'];
function path(t){
 if(mode===1)return [2.55*cos(t),2.55*sin(t),1.65*sin(3*t)];
 if(mode===2)return [(2.3+.93*cos(5*t))*cos(2*t),(2.3+.93*cos(5*t))*sin(2*t),.97*sin(5*t)];
 return [sin(t)+2*sin(2*t),cos(t)-2*cos(2*t),-1.12*sin(3*t)]
}
const slices=[];
for(let i=0;i<48;i++){
 const c=document.createElement('canvas');c.width=c.height=256;
 const g=c.getContext('2d'),grad=g.createRadialGradient(88,65,2,128,128,127);
 const light=.36+.64*i/47;
 for(const [r,red,green,blue] of [[0,255,195,121],[.2,255,142,69],[.5,255,88,18],[.78,249,59,4],[.91,197,38,1],[.975,126,22,0],[.99,255,124,47],[1,255,169,70]]){
 grad.addColorStop(r,'rgb('+[red*light**.65,green*light,blue*light].join(',')+')')}
 g.fillStyle=grad;g.beginPath();g.arc(128,128,127,0,2*PI);g.fill();slices.push(c)
}
function draw(){
 const w=canvas.width,h=canvas.height, pts=[],n=[350,225,420][mode],a=rot+.32*sin(angle),b=tilt+.37*sin(angle*.78),d=-.32+.19*cos(angle*.63);
 let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
 for(let i=0;i<n;i++){
 let [x,y,z]=path(2*PI*i/n+angle*.037);
 [x,z]=[x*cos(a)-z*sin(a),x*sin(a)+z*cos(a)];
 [y,z]=[y*cos(b)-z*sin(b),y*sin(b)+z*cos(b)];
 [x,y]=[x*cos(d)-y*sin(d),x*sin(d)+y*cos(d)];
 left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);pts.push({x,y,z,i})
 }
 const r=[.79,.91,.55][mode],scale=.94*Math.min(w/(right-left+2*r),h/(bottom-top+2*r));
 ctx.clearRect(0,0,w,h);
 const sorted=pts.slice().sort((a,b)=>a.z-b.z);
 for(const p of sorted){
 const X=w/2+(p.x-(left+right)/2)*scale,Y=h/2+(p.y-(top+bottom)/2)*scale;
 let light=Math.min(1,.73+p.z*.16-p.y*.06);
 const size=r*scale;
 ctx.drawImage(slices[Math.max(0,Math.round(light*47))],X-size,Y-size,size*2,size*2)
 }
}
function resize(){const ratio=Math.min(devicePixelRatio,1.75);canvas.width=canvas.clientWidth*ratio;canvas.height=canvas.clientHeight*ratio;draw()}
new ResizeObserver(resize).observe(canvas);
function frame(now){if(!visible||paused)return;if(now-last>=32){if(!drag){angle+=Math.min(55,now-last)*.00045;draw()}last=now}requestAnimationFrame(frame)}
new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible)requestAnimationFrame(frame)}).observe(canvas);
function state(){$('#play').textContent=paused?'▶':'Ⅱ';$('#play').setAttribute('aria-label',paused?'Play motion':'Pause motion')}
state();$('#play').onclick=()=>{paused=!paused;state();if(!paused)requestAnimationFrame(frame)};
function change(step){mode=(mode+step+3)%3;rot=.26;tilt=-.11;angle=0;$('#name').textContent='Fig. 0'+(mode+1)+'  /  '+names[mode];draw();if(!motion.matches)canvas.animate([{transform:'scale(.88)',opacity:.45},{transform:'scale(1)',opacity:1}],{duration:360,easing:'ease-out'})}
$('#next').onclick=()=>change(1);$('#prev').onclick=()=>change(-1);
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,rot,tilt]};
canvas.onpointermove=e=>{if(drag){rot=drag[2]+(e.clientX-drag[0])*.008;tilt=drag[3]+(e.clientY-drag[1])*.008;draw()}};
canvas.onlostpointercapture=()=>drag=null;
