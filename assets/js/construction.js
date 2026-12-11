// An illustrative, isometric job site. All geometry shares a single ground plane.
export const project = ([x, y, z]) => [398+x-y, 169+.43*(x+y)-z];
// Centerlines of the new roof steel, excluding the perimeter girder.
export const roofBeams = Array.from({length:11},(_,i)=>69+i*15.5);

export function drawSite(ctx) {
  let seed = 37;
  const random = () => (seed = seed*16807 % 2147483647) / 2147483647;
  ctx.lineJoin = ctx.lineCap = 'round';

  function path(points, fill, stroke, width = 1) {
    ctx.beginPath();
    points.forEach(([x,y],i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
    if (fill) {
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.lineWidth = width;
      ctx.strokeStyle = stroke;
      ctx.stroke();
    }
  }
  const line = (a,b,color,width) => path([project(a),project(b)],null,color,width);
  const face = (points,fill,edge,width) => path(points.map(project),fill,edge,width);
  const concrete = ['#546477','#344358','#202c3d'];
  const iron = ['#91a5b5','#4e6478','#263848'];
  const amber = ['#ffce76','#dc913d','#935027'];
  const coal = ['#334150','#1a2633','#111920'];
  const sand = ['#463b34','#322b26','#201f20'];

  // x,y,z mark the back corner of a cuboid, with z measured up from grade.
  function box(x,y,z,w,d,h,colors=concrete,edge='#0d1624aa') {
    const u=x+w, v=y+d, t=z+h;
    face([[x,v,z],[u,v,z],[u,v,t],[x,v,t]],colors[1],edge,.65);
    face([[u,y,z],[u,v,z],[u,v,t],[u,y,t]],colors[2],edge,.65);
    face([[x,y,t],[u,y,t],[u,v,t],[x,v,t]],colors[0],edge,.65);
  }

  function terrain() {
    // Fading survey grid and registration marks outside the excavation.
    ctx.save();
    const gradient=ctx.createRadialGradient(387,302,110,387,302,363);
    gradient.addColorStop(0,'#547b8b85');
    gradient.addColorStop(.76,'#547b8b3a');
    gradient.addColorStop(1,'#547b8b00');
    for (let i=-250;i<560;i+=25) {
      line([i,-250,-16],[i,600,-16],gradient,.85);
      line([-250,i,-16],[600,i,-16],gradient,.85);
    }
    for (let x=-100;x<460;x+=100) for (let y=-100;y<460;y+=100) {
      line([x-4,y,-16],[x+4,y,-16],gradient,2.5);
      line([x,y-4,-16],[x,y+4,-16],gradient,2.5);
    }
    // Fade the grid at the top and bottom of the canvas.
    const fade=ctx.createLinearGradient(0,0,0,480);
    fade.addColorStop(0,'transparent');
    fade.addColorStop(.21,'black');
    fade.addColorStop(.85,'black');
    fade.addColorStop(1,'transparent');
    ctx.globalCompositeOperation='destination-in';
    ctx.fillStyle=fade;
    ctx.fillRect(0,0,760,480);
    ctx.restore();
    box(0,0,-17,302,320,17,coal);
    box(0,0,-5,302,320,5,['#303942','#222932','#1c2632']);
    for (let i=0;i<3400;i++) {
      const x=random()*300, y=random()*318;
      line([x,y,0],[x+random()*2,y,0],random()>.4?'#c0d8d930':'#0c131d80',.8);
    }
    for (let i=0;i<300;i+=12) {
      line([i,320,-16],[i+4,320,-10],'#425366',.8);
      line([302,i,-16],[302,i+4,-10],'#425366',.8);
    }
    // Graded soil, sheet piling and a recessed trench.
    const rim=[[34,202,0],[232,202,0],[232,303,0],[34,303,0]];
    ctx.save();
    face(rim,'#171e26','#98a7ae',1.3);
    ctx.clip();
    box(32,200,-39,200,103,3,sand);
    for(let i=0;i<1100;i++){
      const x=38+random()*191,y=204+random()*95;
      line([x,y,-35],[x+random()*2,y,-35],random()>.5?'#c699704f':'#0d171f80',1.1);
    }
    for(let x=34;x<232;x+=6) box(x,202,-38,5.9,3,38,x%4 ? iron : concrete);
    for(let y=202;y<303;y+=6) box(34,y,-38,3,5.8,38,concrete);
    for(const z of [-31,-10]) {
      box(34,205,z,198,3,3,coal);
      box(37,202,z,3,101,3,coal);
    }
    for(let x=40;x<232;x+=32) box(x,208,-37,3,4,37,iron);
    ctx.restore();
    for(let i=0;i<198;i+=12) box(34+i,300,0,11,3,2,i%24 ? concrete : amber);
    for(let i=0;i<4;i++) box(9+i*5,177,0,4,86,4,iron);
    for(let i=0;i<6;i++) box(249,39+6*i,0,43,5,4,concrete);
    for(let i=0;i<3;i++) box(253,42+6*i,4,37,5,4,iron);
    for(let i=0;i<2;i++) {
      box(8,64+35*i,0,37,29,24,concrete);
      for(let j=0;j<8;j++) box(9+4.5*j,65+35*i,24,2,26,.9,iron);
    }
  }

  function crane() {
    const gold='#eaa751', light='#ffcf83', shade='#916134';
    box(183,1,0,42,28,10,concrete);
    for(let i=0;i<9;i++) {
      const z=10+i*19;
      line([195,21,z],[210,21,z+19],gold,1.65);
      line([195,21,z+19],[210,21,z],shade,1.4);
      line([210,5,z],[210,21,z+19],shade,1.4);
      line([210,5,z+19],[210,21,z],gold,1.4);
      box(194,4,z,18,18,2,amber);
    }
    for(const x of [195,210]) for(const y of [5,21]) box(x,y,8,2.4,2.4,176,amber);
    box(188,0,182,33,26,6,amber);
    box(182,12,188,15,14,13,iron);
    box(181,11,199,17,16,2,amber);
    // The jib slews independently of the grid.
    const [cx,cy]=project([202,13,204]);
    const jib=(r,h=0)=>[cx+r,cy-.18*r-h];
    const bar=(r,h,s,k,c=gold,w=1.5)=>path([jib(r,h),jib(s,k)],null,c,w);
    for(let r=-250;r<90;r+=17) {
      bar(r,0,r+8.5,12);
      bar(r+8.5,12,r+17,0,shade);
      bar(r,0,r+17,0,gold,3);
      bar(r,12,r+17,12,light,1.8);
    }
    for(const t of [-12,12]) bar(t,0,0,44,gold,2.6);
    for(const t of [-226,-121,80]) bar(t,11,0,44,'#98a3aa',.85);
    for(let k=0;k<4;k++) {
      const [x,y]=jib(62+7*k);
      path([[x,y],[x+6,y-1],[x+6,y+13],[x,y+14]],'#84929b','#283949');
    }
    bar(-202,0,-202,-45,'#91a1aa',1);
    bar(-198,0,-198,-45,'#91a1aa',1);
    bar(-203,-45,-197,-45,gold,4);
    bar(-200,-45,-200,-52,gold,1.4);
  }

  function structure() {
    const xs=[53,115,177,239],ys=[70,128,186];
    box(47,64,0,199,128,6,concrete);
    for(let floor=0;floor<3;floor++) {
      const z=6+floor*45;
      for (const y of ys) {
        for (const x of xs) {
          box(x-4,y-4,z,8,8,3,concrete);
          box(x-2.5,y-2.5,z+3,5,5,42,iron);
          line([x-2.5,y+2.5,z+3],[x-2.5,y+2.5,z+45],'#d2e8ff',1);
          if (floor===2) {
            box(x-3,y-3,z+45,6,6,2,iron);
            for (const k of [-1,1]) line([x+k,y,z+47],[x+k,y,z+54],'#a8b6c1',.9);
          }
        }
        if (y===70 || floor===0) {
          for(const x of [53,177]) {
            line([x,y,z],[x+62,y,z+42],'#658195',1.7);
            line([x+62,y,z],[x,y,z+42],'#658195',1.7);
          }
        }
        box(50,y-3,z+39,192,6,6,iron);
        line([50,y+3,z+45],[242,y+3,z+45],'#c1d2e1',1.1);
      }
      for (const x of xs) box(x-3,67,z+39,6,122,6,iron);
      for(const y of [70,128]) {
        line([242,y,z+2],[242,y+58,z+39],'#92a8b8',2);
        line([242,y+58,z+2],[242,y,z+39],'#52687b',2);
      }
      if (floor<2) {
        box(48,65,z+42,196,126,4,concrete);
        for(let x=50;x<242;x+=16) line([x,66,z+46],[x,190,z+46],'#9aafbe61',.7);
        for(let y=67;y<190;y+=16) line([49,y,z+46],[244,y,z+46],'#829db561',.7);
      } else {
        for(const x of roofBeams) box(x-1,70,z+41,2,117,3,iron);
        for(let i=0;i<8;i++) box(53,71+7*i,z+45,90,6.8,1.6,iron);
      }
      // Temporary edge protection.
      for (let x=53;x<=239;x+=31) line([x,190,z+44],[x,190,z+56],'#eaa751',1.25);
      for(const k of [50,55]) line([53,190,z+k],[239,190,z+k],'#f5b965',.95);
    }
    // Stacks of structural steel awaiting installation.
    for(let i=0;i<5;i++) box(254,87+9*i,0,39,7,9,iron);
  }

  function equipment() {
    // Tracked excavator and articulated boom.
    for(const x of [248,273]) {
      box(x,164,0,10,52,9,coal);
      for(let i=0;i<10;i++) box(x,165+i*5,8,10,3,2,concrete);
    }
    box(247,173,10,36,35,10,amber);
    box(247,169,20,36,16,10,amber);
    for(let x=252;x<278;x+=4) box(x,171,30,2,10,1,coal);
    box(269,187,20,14,19,17,coal);
    box(268,186,37,16,21,2,amber);
    line([283,188,35],[283,205,35],'#87acb5',1.6);
    const joints=[[258,196,21],[258,225,64],[258,246,54],[258,261,12]];
    for(let i=0;i<3;i++) {
      line(joints[i],joints[i+1],'#37281f',10);
      line(joints[i],joints[i+1],'#e19a42',7);
      line(joints[i],joints[i+1],'#ffcf70',2);
    }
    line([259,218,58],[259,244,58],'#bcc7cd',2);
    line([258,246,51],[258,255,21],'#bec4c2',2);
    box(250,254,3,16,12,10,amber);
    for (const y of [222,244,266,288]) {
      box(288,y,0,8,8,1,coal);
      line([292,y+4,2],[292,y+4,10],'#f5a352',4);
      line([292,y+4,6],[292,y+4,7],'white',3);
    }
  }

  terrain();
  crane();
  structure();
  equipment();
}
