import { drawDrone } from './quadrotor.js';
import { drawSite, project, roofBeams } from './construction.js';

const viewer = document.querySelector('.model');
const scene = viewer.querySelector('.scene');
const playback = viewer.querySelector('.playback');
const status = viewer.querySelector('output');
const count = viewer.querySelector('.view-count');
const mission = viewer.querySelector('.mission');
const prompts = viewer.querySelector('.prompts');
const buttons = [...prompts.querySelectorAll('button')];
const ctx = scene.getContext('2d');
const backdrop = document.createElement('canvas');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

const ground = (x,y,z,w,d) => [[x,y,z],[x+w,y,z],[x+w,y+d,z],[x,y+d,z]];
// Planned centerlines in the two exposed bays. The deck covers part of the left bay.
const beamPlan = [[69,84.5,100,115.5,131],[146.5,162,177.5,193,208.5,224]];
const aligned = x => roofBeams.some(center=>Math.abs(center-x)<1);
// Scripted map observations. Each task pairs a region with two viewing
// poses and the surfaces visible from them. Coordinates match drawSite.
const tasks = {
  soil: {
    prompt: 'Map the exposed soil after last night\u2019s rain.',
    rule: 'Soil from above', region: 'Trench floor selected', result: 'Soil mapped',
    views: [
      { at:[158,269,62], aim:[150,237,-35], patch:ground(116,215,-35,70,43) },
      { at:[62,260,59], aim:[80,237,-35], patch:ground(46,215,-35,70,43) }
    ]
  },
  roof: {
    prompt: 'Check that the new steel roof beams match the plan.',
    rule: 'Check beam placement', region: 'Roof frame located',
    get result() {
      const beams=beamPlan.flat();
      return beams.every(aligned) ? beams.length+' beams match plan' : 'Check beam alignment';
    },
    views: [
      { at:[144,202,239], aim:[100,156,141], patch:ground(61,128,141,78,58), beams:beamPlan[0] },
      { at:[268,169,256], aim:[185,128,141], patch:ground(139,71,141,93,115), beams:beamPlan[1] }
    ]
  },
  excavator: {
    prompt: 'Find the excavator and show the gap to the edge.',
    rule: 'Include the edge', region: 'Excavator located', result: 'Edge gap in view',
    views: [
      // Frame the machine and then look across the strip up to the rim.
      { at:[319,124,102], aim:[264,193,20],
        patch:[[242,189,42],[286,169,42],[286,169,0],[242,216,0]] },
      { at:[335,248,142], aim:[245,206,7], patch:ground(231,202,1,55,26) }
    ]
  }
};
const mix = (a,b,t) => a.map((value,i) => value+(b[i]-value)*t);
const smooth = t => t*t*(3-2*t);
const clamp = t => Math.max(0, Math.min(1,t));
const scale = .175;
let task, route, elapsed, clock=0, auto=true, finished=false;
const tour=[];
const scanStart=[9.2,14.7], scanDuration=1.6;
const completeAt=scanStart[1]+scanDuration;
let playing=!reduced.matches, visible=true, lastFrame=0, animation;
let pose=[9,205,110,78];

// The camera turns with the airframe. Unwrap headings across 0/360 degrees.
function facing(at,aim) {
  const x=aim[0]-at[0], y=aim[1]-at[1];
  return 23 + Math.atan2(x-y,x+y)*180/Math.PI;
}

function waypoint(time,at,aim) {
  const heading=route[route.length-1][1][3];
  const delta=facing(at,aim)-heading;
  route.push([time,[...at,heading+delta-360*Math.round(delta/360)]]);
}

function survey(start) {
  const fromRight = start[0]>165;
  const seeds = fromRight
    ? [[282,270,139],[132,297,143],[20,247,127]]
    : [[22,246,135],[138,292,148],[279,262,140]];
  const look = fromRight ? [[258,201,20],[160,190,85],[61,205,0]]
                         : [[55,185,72],[136,210,0],[265,189,20]];
  // Seed the semantic map from several bearings before ranking a region.
  route=[[0,start]];
  const entry=mix(start.slice(0,3),seeds[0],.45);
  entry[2]=Math.max(118,entry[2]);
  waypoint(1.4,entry,look[0]);
  seeds.forEach((at,i)=>waypoint([2.2,3.5,4.8][i],at,look[i]));
}

// For two equally valuable patches the tour with lower total arrival time
// starts with the nearer patch. The gap view requires locating the machine first.
function planNextView() {
  const current=route[route.length-1][1];
  const open=task.views.filter(view=>!tour.includes(view));
  const distance=view=>Math.hypot(...view.at.map((v,i)=>v-current[i]));
  if (task!==tasks.excavator) open.sort((a,b)=>distance(a)-distance(b));
  const next=open[0];
  const i=tour.length;
  if (i===1) route.push([scanStart[0]+scanDuration,current]);
  waypoint(i===0 ? 6.4 : 12.5,current.slice(0,3),next.aim);
  if (task===tasks.excavator) {
    waypoint(i===0 ? 7.9 : 13.5,i===0 ? [322,239,134] : [340,196,133],next.aim);
  } else if (task===tasks.roof) {
    if (i===0) waypoint(7.9,[current[0]<165 ? 88 : 270,244,183],next.aim);
    else waypoint(13.6,[200,190,254],next.aim);
  } else if (i===0) {
    waypoint(7.9,[current[0]<165 ? 36 : 209,280,104],next.aim);
  }
  waypoint(scanStart[i],next.at,next.aim);
  tour.push(next);
}

// Cubic interpolation keeps velocity continuous through intermediate poses.
// A repeated position means hover, including while changing heading.
function sample(time) {
  const i=route.findIndex(([t])=>t>time);
  if (i<0) return route[route.length-1][1];
  const [t0,a]=route[i-1], [t1,b]=route[i];
  const u=(time-t0)/(t1-t0);
  const prev=route[Math.max(i-2,0)][1], next=route[Math.min(i+1,route.length-1)][1];
  return a.map((v,k)=>{
    const d=b[k]-v;
    const tangent=s=>s*d>0 ? Math.sign(d)*Math.min(Math.abs(d),Math.abs(s)) : 0;
    return v+d*smooth(u)+u*(1-u)*((1-u)*tangent(v-prev[k])-u*tangent(next[k]-b[k]));
  });
}

function polygon(points, fill, edge, width=1) {
  ctx.beginPath();
  for (const [x,y] of points) ctx.lineTo(x,y);
  ctx.closePath();
  if (fill) {
    ctx.fillStyle=fill;
    ctx.fill();
  }
  ctx.lineWidth=width;
  ctx.strokeStyle=edge;
  ctx.stroke();
}

function scan(source, patch, strength, progress) {
  const [a,b,c,d] = patch.map(project);
  const at = (u,v) => mix(mix(a,b,u),mix(d,c,u),v);
  const sweep = smooth(progress);
  const top = at(sweep,0), bottom = at(sweep,1);
  ctx.save();
  ctx.globalAlpha = strength;
  const glow = ctx.createLinearGradient(...source,...at(.5,.5));
  glow.addColorStop(0,'#64fff481');
  glow.addColorStop(1,'#3bffdd0d');
  polygon([source,a,b,c,d],glow,'#62ffe180');
  polygon([source,b,c],'#34ecd315','#64e8d582');
  polygon([source,d,a],null,'#54eed878');
  polygon([a,b,c,d],'#39fcd920','#74fae1',1.3);
  // A raster of samples makes the boundary of the current view legible.
  for(let col=0;col<=24;col++) {
    const u=col/24;
    ctx.fillStyle=Math.abs(u-sweep)<.12 ? '#ecfffb' : '#5dffe3b0';
    for(let row=0;row<=12;row++) {
      const [x,y]=at(u,row/12);
      ctx.fillRect(x-1,y-1,1.65,1.65);
    }
  }
  polygon([source,top,bottom],'#51eeda2e','#82ffed94');
  ctx.shadowColor='#25ffd9';
  ctx.shadowBlur=12;
  polygon([top,bottom],null,'#c1fff8',2);
  for(const [x,y] of [a,b,c,d]) {
    ctx.fillStyle='#d4fff8';
    ctx.fillRect(x-2,y-2,4,4);
  }
  ctx.restore();
}

function paint() {
  if (!backdrop.width) return;
  ctx.setTransform(1,0,0,1,0,0);
  ctx.clearRect(0,0,scene.width,scene.height);
  ctx.drawImage(backdrop,0,0);
  ctx.setTransform(scene.width/760,0,0,scene.height/480,0,0);
  pose=sample(elapsed);
  const [x,y]=project(pose);
  const heading=pose[3], yaw=(heading-23)*Math.PI/180;
  const bob=1.5*Math.sin(clock*.003);
  const origin=[x+scale*28*Math.sin(yaw),y+bob+scale*(91+13*Math.cos(yaw))];
  drawRoute();
  drawObservations(origin,yaw);
  ctx.save();
  ctx.translate(x,y+bob);
  ctx.scale(scale,scale);
  ctx.translate(-330,-197);
  drawDrone(ctx,heading,clock*.015);
  ctx.restore();
}

function drawRoute() {
  // Only the next leg is dispatched. Replan after observing the first patch.
  const goal=scanStart[tour.length-1];
  const planned=elapsed>=(tour.length===1 ? 5.9 : 11.8) && elapsed<goal;
  ctx.save();
  ctx.lineCap='round';
  function trace(start,end,color,dash) {
    ctx.beginPath();
    ctx.moveTo(...project(sample(start)));
    for (let t=start+.06;t<end;t+=.06) ctx.lineTo(...project(sample(t)));
    ctx.lineTo(...project(sample(end)));
    ctx.setLineDash(dash);
    ctx.strokeStyle=color;
    ctx.lineWidth=2;
    ctx.stroke();
  }
  trace(Math.max(elapsed-4.5,0),elapsed,'#75ebdd99',[1,6]);
  if (planned) {
    trace(elapsed,goal,'#befff4cf',[7,6]);
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.arc(...project(sample(goal)),6,0,Math.PI*2);
    ctx.fillStyle='#133333';
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function drawObservations(origin,yaw) {
  const t=elapsed;
  if (t<4.8) {
    // Sweep a broad field of view while the initial map is being built.
    const tip=(a,r)=>[origin[0]+Math.sin(a)*r,origin[1]+68+.43*Math.cos(a)*r];
    const a=tip(yaw-.57,90), b=tip(yaw+.57,90);
    const ray=tip(yaw+.54*Math.sin(t*5),90);
    const glow=ctx.createLinearGradient(...origin,...tip(yaw,90));
    glow.addColorStop(0,'#5bffe5aa');
    glow.addColorStop(1,'#64ffe520');
    polygon([origin,a,b],glow,'#84ffe1a6',1.3);
    polygon([origin,ray],null,'#b8fff1cf',1.5);
    polygon([a,b],null,'#94ffeb',2);
    return;
  }
  task.views.forEach(view=>{
    const {patch}=view;
    const start=scanStart[tour.indexOf(view)] ?? Infinity;
    const points=patch.map(project);
    if (t<start) {
      // Dashed boundaries are hypotheses. Only a completed camera sweep
      // adds a solid patch to the map.
      ctx.save();
      ctx.setLineDash([5,5]);
      polygon(points,'#fed18d12','#ffcf85',1.8);
      ctx.restore();
    }
    if (view.beams) {
      // Compare only the centerlines the sweep has crossed.
      const edge=mix(patch[0],patch[1],smooth(clamp((t-start)/scanDuration)))[0];
      ctx.save();
      for (const x of view.beams) {
        const seen=x<=edge;
        ctx.setLineDash(seen ? [] : [4,4]);
        const color=seen ? (aligned(x) ? '#8cffe1' : '#ff825c') : '#ffcc74';
        polygon([project([x,patch[0][1],141]),project([x,patch[2][1],141])],null,color,2.3);
      }
      ctx.restore();
    }
    if (t>=start+scanDuration) {
      if (view.beams && !view.beams.every(aligned)) return;
      polygon(points,'#49e5c940','#79fce0',2);
      const [x,y]=mix(points[0],points[2],.5);
      ctx.beginPath();
      ctx.arc(x,y,9,0,2*Math.PI);
      ctx.fillStyle='#83ffe4';
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x-4,y);
      ctx.lineTo(x-1,y+3);
      ctx.lineTo(x+5,y-3);
      ctx.lineWidth=2.3;
      ctx.strokeStyle='#10302b';
      ctx.stroke();
    } else if (t>start-1.35) {
      scan(origin,patch,clamp((t-start+1.35)/1.35),clamp((t-start)/scanDuration));
    }
  });
}

function describe() {
  const t=elapsed;
  if (t<1.4) return task.rule;
  if (t<4.8) return 'Mapping the site';
  if (t<5.9) return task.region;
  if (t<7.1) return 'Ordering viewpoints';
  if (t<scanStart[0]) return 'Flying to view 1';
  if (t<scanStart[0]+scanDuration) return task===tasks.roof ? 'Checking roof bay 1' : 'Scanning view 1';
  if (t<11.8) return 'Updating the map';
  if (t<12.8) return 'Replanning the tour';
  if (t<scanStart[1]) return 'Flying to view 2';
  if (t<completeAt) return task===tasks.roof ? 'Checking roof bay 2' : 'Scanning view 2';
  return task.result;
}

function render() {
  if (!tour.length && elapsed>=4.8) planNextView();
  if (tour.length===1 && elapsed>=scanStart[0]+scanDuration) planNextView();
  const label=describe();
  if (status.value!==label) {
    status.value=label;
    count.textContent=scanStart.filter(t=>elapsed>=t+scanDuration).length+' / 2 views';
  }
  paint();
}

function select(button,instant=false) {
  task=tasks[button.dataset.task];
  mission.querySelector('q').textContent=task.prompt;
  for (const choice of buttons) choice.setAttribute('aria-pressed',choice===button);
  tour.length=0;
  survey(pose);
  elapsed=instant ? completeAt : 0;
  finished=instant;
  playing=!instant;
  render();
  sync();
}

function tick(now) {
  const delta=now-lastFrame;
  if (delta>=1000/30 - 1) {
    lastFrame=now;
    clock+=Math.min(delta,100);
    elapsed+=Math.min(delta,100)/1000;
    if (auto && elapsed>=19) {
      const current=buttons.findIndex(button=>tasks[button.dataset.task]===task);
      select(buttons[(current+1)%buttons.length]);
      return;
    }
    render();
    if (!auto && elapsed>=completeAt) {
      playing=false;
      finished=true;
      sync();
      return;
    }
  }
  animation=requestAnimationFrame(tick);
}

function sync() {
  cancelAnimationFrame(animation);
  const mode=finished ? 'Replay' : playing ? 'Pause' : 'Play';
  playback.dataset.mode=mode.toLowerCase();
  playback.setAttribute('aria-label',mode+' inspection');
  if (playing && visible && !document.hidden) {
    lastFrame=performance.now();
    animation=requestAnimationFrame(tick);
  }
}

playback.addEventListener('click',() => {
  if (finished) {
    auto=false;
    select(prompts.querySelector('[aria-pressed=true]'));
  } else {
    playing=!playing;
    sync();
  }
});
buttons.forEach(button=>button.addEventListener('click',()=>{
  auto=false;
  status.setAttribute('aria-live','polite');
  select(button,reduced.matches);
}));
function resize() {
  const w=Math.round(viewer.clientWidth*Math.min(2.5, Math.max(1.5,window.devicePixelRatio)));
  if (!w || w===backdrop.width) return;
  scene.width=backdrop.width=w;
  scene.height=backdrop.height=Math.round(w*480/760);
  const bg=backdrop.getContext('2d');
  bg.scale(w/760,scene.height/480);
  drawSite(bg);
  paint();
}

viewer.hidden=false;
backdrop.width=0;
select(buttons[0],reduced.matches);
resize();
new ResizeObserver(resize).observe(viewer);
new IntersectionObserver(([entry]) => {
  visible=entry.isIntersecting;
  sync();
}).observe(viewer);
document.addEventListener('visibilitychange',sync);
reduced.addEventListener('change',() => {
  select(prompts.querySelector('[aria-pressed=true]'),reduced.matches);
});
