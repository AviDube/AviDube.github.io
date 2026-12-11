// Orthographic illustration of the inspection drone.
export function drawDrone(ctx, angle, phase = 0) {
  const ink = '#101c29', blue = '#27d8c2', white = '#fbfcff', steel = '#c4cfdf';
  const tau = 2 * Math.PI;
  const signs = [-1, 1];
  let dx, dy;
  const depth = (x, y) => -dy * x + dx * y;
  const project = ([x, y, z]) => [330 + dx*x + dy*y, 197 + .44*depth(x,y) - .898*z];

  function drawPath(points, fill, stroke = ink, width = 1) {
    ctx.beginPath();
    points.forEach((p,i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p));
    if (fill) {
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
    }
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.stroke();
  }

  function line(a, b, color = ink, width = 1) {
    drawPath([project(a), project(b)], null, color, width);
  }

  function tube(a, b, width, color = steel) {
    line(a, b, ink, width + 2.3);
    line(a, b, color, width);
    const highlight = p => [p[0], p[1], p[2]+width*.28];
    line(highlight(a), highlight(b), white, width*.22);
  }

  function disc(x,y,z,r,color,edge = ink,weight = 1.15) {
    ctx.beginPath();
    ctx.ellipse(...project([x,y,z]),r,r*.44,0,0,tau);
    if (color) {
      ctx.fillStyle = color;
      ctx.fill();
    }
    ctx.strokeStyle = edge;
    ctx.lineWidth = weight;
    ctx.stroke();
  }

  function cylinder(x,y,z,r,h,side = steel,top = white) {
    const arc = Array.from({length:21}, (_,i) => [r*Math.cos(i*tau/40), .44*r*Math.sin(i*tau/40)]);
    const rim = z => {
      const [u,v] = project([x,y,z]);
      return arc.map(([a,b]) => [u+a,v+b]);
    };
    drawPath([...rim(z), ...rim(z+h).reverse()],side);
    disc(x,y,z+h,r,top);
  }

  // Rings are counterclockwise in aircraft coordinates. Cull faces pointing away.
  function plate(shape, bottom, top, color = white, side = steel, scale = 1) {
    const low = shape.map(([x,y]) => project([x,y,bottom]));
    const high = shape.map(([x,y]) => project([x*scale,y*scale,top]));
    low.forEach((a,i) => {
      const j = (i+1) % low.length;
      if (a[0] > low[j][0]) drawPath([a, low[j], high[j], high[i]], side);
    });
    drawPath(high,color,ink,1.35);
  }

  function box(x,y,z,w,d,h,side,top) {
    plate([[x-w,y-d],[x+w,y-d],[x+w,y+d],[x-w,y+d]],z,z+h,top,side);
  }

  // Four separate tapered legs, one under each arm.
  function leg(x,y) {
    const [u,v] = project([x,y,-7]);
    const [a,b] = project([x*.95,y*.95,-145]);
    drawPath([[u-10,v],[u+10,v],[a+4,b],[a,b+4],[a-4,b]],ink);
    drawPath([[u-7,v],[u+1,v],[a,b-6],[a-2,b-6]],'#75859c');
    drawPath([[u+3,v],[u+6,v],[a+2,b-14]],steel);
    drawPath([[u-10,v],[a-4,b],[a,b+4],[a+4,b],[u+10,v]],null,'#87a5b5',.95);
    cylinder(x*.952,y*.952,-141,5,8,ink);
    cylinder(x*.957,y*.957,-128,5.5,5,blue);
    cylinder(x*.99,y*.99,-24,9,12,ink);
    disc(x*.99,y*.99,-18,3,white);
  }

  // The AirLab payload is tilted 30 degrees toward the camera face.
  function lidar() {
    const tilt = ([x,y,z]) => [x, y*.866-z*.5, -52+y*.5+z*.866];
    const ring = (z,r) => Array.from({length:49},(_,i) => {
      const t = tau*i/48;
      return project(tilt([r*Math.cos(t),r*Math.sin(t),z]));
    });
    const bracket = (z,r,color) => drawPath(ring(z,r),color,ink,1.3);
    box(0,0,-49,25,20,34,ink);
    bracket(-24,33,steel);
    // Shaded optical window and its protective cage.
    const cx = project(tilt([0,0,-53]))[0];
    const color = ctx.createLinearGradient(cx-25,0,cx+25,0);
    color.addColorStop(0,'#081527');
    color.addColorStop(.38,'#145bd8');
    color.addColorStop(.62,'#243e71');
    color.addColorStop(1,'#081327');
    for (let i=24; i>=0; i--) {
      drawPath(ring(-53-i,Math.sqrt(25*25-i*i)),color,color,.8);
    }
    for (let i=0;i<4;i++) {
      const t = tau*i/4;
      const rim = tilt([29*Math.cos(t),29*Math.sin(t),-50]);
      if (depth(...rim) < depth(...tilt([0,0,-50]))) continue;
      const arc = Array.from({length:15},(_,j) => {
        const a = j/14*Math.PI/2;
        return project(tilt([29*Math.cos(t)*Math.cos(a),29*Math.sin(t)*Math.cos(a),-50-29*Math.sin(a)]));
      });
      drawPath(arc,null,ink,4);
      drawPath(arc,null,steel,2);
    }
    for (let z=-54;z<=-48;z++) drawPath(ring(z,30),steel,steel);
    for (let z=-47;z<=-25;z++) drawPath(ring(z,22),white,steel);
    bracket(-35,23,steel);
    bracket(-32,23,steel);
    const corners = [[-34,-34],[34,-34],[34,34],[-34,34]];
    const face = z => corners.map(([x,y])=>project(tilt([x,y,z])));
    const low=face(-26), high=face(14);
    const topVisible = .44 * .866 > .898 * .5 * dx;
    if (!topVisible) drawPath(low,steel);
    for (let i=0;i<4;i++) {
      const j=(i+1)%4;
      if (low[i][0] <= low[j][0]) continue;
      drawPath([low[i],low[j],high[j],high[i]],i%2 ? '#bfccda' : '#e1e8f1',ink,1.5);
      for (let k=1;k<=8;k++) {
        const at = z => tilt([0,1].map(a=>corners[i][a]+k/9*(corners[j][a]-corners[i][a])).concat(z));
        line(at(-19),at(6),ink,3);
      }
    }
    if (topVisible) drawPath(high,white);
  }

  function cameras() {
    const face = [[-29,-12],[-29,21],[-18,32],[15,32],[29,21],[29,-12],[17,-23],[-17,-23]];
    const shape = y => face.map(([x,z])=>project([x,y,z]));
    drawPath(shape(65),steel);
    drawPath(shape(70),ink);
    const lens = (x,z,r,color,stroke=steel) => {
      const ring = Array.from({length:36},(_,i) =>
        project([x+Math.sin(i*tau/36)*r,71,z+Math.cos(i*tau/36)*r]));
      drawPath(ring,color,stroke,1.25);
    };
    for (const s of signs) {
      lens(s*12,15,7,steel);
      lens(s*12,15,4,ink);
    }
    lens(7,-6,11,ink);
    lens(7,-6,7,blue);
    lens(7,-6,4,ink,blue);
    lens(5,-4,1.5,white);
    lens(-14,-5,3,blue);
  }

  function fuselage() {
    const frame = [[-40,-57],[40,-57],[62,-35],[62,40],[36,61],[-36,61],[-62,40],[-62,-35]];
    plate(frame,-17,-10,white,ink);
    for (const s of signs) {
      // Batteries, retaining bands, and the wiring along the sides.
      box(s*49,1,-10,17,40,37,'#354358','#5b697f');
      for (const y of [-22,21]) box(s*49,y,-10,18,4,39,ink,ink);
      const cable = [[s*51,41,11],[s*50,53,10],[s*35,58,5],[s*24,43,3]];
      drawPath(cable.map(project),null,blue,3);
      tube([s*23,-39,0],[s*23,-46,50],4,ink);
    }
    box(0,-46,49,23,16,5,ink);
    box(0,-46,54,14,12,4,steel);
    for (const z of [0,12,24]) {
      for (const x of signs) for (const y of signs) cylinder(25*x,y*27,z-9,3,9,ink);
      box(0,4,z,31,34,3,ink,z===24?'#5374b6':steel);
      for (const x of signs) {
        disc(24*x,32,z+3,2,white);
        box(19*x,36,z+3,7,4,4,steel);
      }
    }
    box(3,13,27,15,15,16,steel);
    for (let i=-6;i<10;i+=4) line([i,28,34],[i+2,28,34],ink,2);
    const strap = Array.from({length:31},(_,i) => {
      const t=i*Math.PI/30;
      return project([53*Math.cos(t),-6,27+37*Math.sin(t)]);
    });
    drawPath(strap,null,ink,11);
    drawPath(strap,null,'#738196',5);
    drawPath(strap,null,steel,1.2);
    if (dx>0) cameras();
  }

  function boom(x,y) {
    const point = (t,z=0) => [x*t,y*t,z];
    tube(point(.29),point(1),9,'#445165');
    line(point(.37,5),point(.97,5),blue,2);
    for (const t of [.51,.71,.86]) tube(point(t),point(t+.01),11,ink);
    cylinder(x,y,-13,14,6,ink);
    cylinder(x,y,-7,16,5);
    cylinder(x,y,-2,13,6,ink);
    cylinder(x,y,4,15,10,steel);
    for (let i=-6;i<=6;i++) {
      const a = i*.23 - Math.atan2(dy,dx);
      line([x+15*Math.sin(a),y+15*Math.cos(a),6],[x+15*Math.sin(a),y+15*Math.cos(a),12],ink,1.6);
    }
    cylinder(x,y,14,15,4,blue);
    cylinder(x,y,18,10,5);
    for (let i=0;i<8;i++) disc(x+12*Math.cos(tau*i/8),y+12*Math.sin(tau*i/8),18,1,ink);
    cylinder(x,y,23,6,4,ink);
  }

  function rotor([x,y],index) {
    disc(x,y,27,112,'#ccfaf622','#75e7e3',1.2);
    ctx.setLineDash([3,5]);
    disc(x,y,27,106,null,'#58cccd',.8);
    ctx.setLineDash([]);
    const blade = [[5,-4],[24,-9],[46,-12],[75,-12],[97,-7],[108,-1],[107,3],[73,6],[38,10],[17,6]];
    ctx.globalAlpha = .75;
    for (let i=0;i<3;i++) {
      const a = [.12,.5,.28,.7][index] + i*tau/3 + phase * (index % 2 ? 1 : -1);
      const point = ([u,v]) => project([x+u*Math.cos(a)-v*Math.sin(a),y+u*Math.sin(a)+v*Math.cos(a),27]);
      drawPath(blade.map(point),white,ink,1.5);
      drawPath([[9,2],[40,-3],[75,-4],[106,2],[73,6],[38,10]].map(point),steel,ink,.8);
      drawPath([[89,-8],[95,-6],[96,3],[90,3]].map(point),blue,blue);
    }
    ctx.globalAlpha = 1;
    cylinder(x,y,25,9,6,ink);
    cylinder(x,y,31,5,5,blue);
    disc(x,y,36,2,ink);
  }

  function render() {
    const yaw = (angle-23) * tau/360;
    dx = Math.cos(yaw);
    dy = Math.sin(yaw);

    ctx.lineCap = ctx.lineJoin = 'round';
    const hubs = [[-128,-133],[128,-133],[128,133],[-128,133]];
    const sorted = hubs.map((p,i) => ({p,i,d:depth(...p)})).sort((a,b)=>a.d-b.d);
    for (const hub of sorted) {
      if (hub.d>=0) continue;
      leg(...hub.p);
      boom(...hub.p);
      rotor(hub.p,hub.i);
    }
    lidar();
    fuselage();
    for (const hub of sorted) {
      if (hub.d<0) continue;
      leg(...hub.p);
      boom(...hub.p);
      rotor(hub.p,hub.i);
    }
  }
  render();
}
