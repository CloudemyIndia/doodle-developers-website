import {
  BoxGeometry, BufferGeometry, CanvasTexture, Color, ConeGeometry, CurvePath, CylinderGeometry,
  DirectionalLight, EdgesGeometry, ExtrudeGeometry, Group, HemisphereLight,
  LineBasicMaterial, LineCurve3, LineSegments, Mesh, MeshBasicMaterial,
  MeshStandardMaterial, OrthographicCamera, PCFShadowMap, PlaneGeometry, Scene, Shape,
  ShaderMaterial, SphereGeometry, SRGBColorSpace, TorusGeometry, Vector3, WebGLRenderer,
} from "three";

function buildMap(scene) {
  const ink = "#292322", yellow = "#f0b866", plaster = "#776254";
  const materials = new Map();
  const cube = new BoxGeometry(), sphere = new SphereGeometry(1, 24, 16);
  const cylinder = new CylinderGeometry(1, 1, 1, 24);
  function group(parent, x, y, z) {
    const node = new Group();
    node.position.set(x, y, z);
    parent.add(node);
    return node;
  }
  function object(parent, geometry, color, x, y, z, w = 1, h = 1, d = 1) {
    if (!materials.has(color)) materials.set(color, new MeshStandardMaterial({ color, roughness: .77 }));
    const mesh = new Mesh(geometry, materials.get(color));
    mesh.position.set(x, y, z);
    mesh.scale.set(w, h, d);
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }
  const box = (parent, color, x, y, z, w, h, d) => object(parent, cube, color, x, y, z, w, h, d);
  const round = (parent, color, x, y, z, w, h, d) => object(parent, cylinder, color, x, y, z, w, h, d);
  const ball = (parent, color, x, y, z, w, h, d) => object(parent, sphere, color, x, y, z, w, h, d);
  const point = (x, y, z) => new Vector3(x, y, z);

  const outline = new LineBasicMaterial({ color: "#b88056", transparent: true, opacity: .64 });
  function frame(parent, x, y, z, w, h, d) {
    const edges = new LineSegments(new EdgesGeometry(cube), outline);
    edges.position.set(x, y, z);
    edges.scale.set(w, h, d);
    parent.add(edges);
  }
  function base(parent, width, depth) {
    box(parent, "#352820", 0, -.075, 0, width, .15, depth);
    frame(parent, 0, -.075, 0, width, .15, depth);
    for (let x = .5; x < width / 2; x += .5) {
      for (const sign of [-1, 1]) box(parent, "#564033", x * sign, .006, 0, .012, .01, depth);
    }
    for (let z = .5; z < depth / 2; z += .5) {
      for (const sign of [-1, 1]) box(parent, "#564033", 0, .006, z * sign, width, .01, .012);
    }
  }

  const gridPoints = [];
  for (let x = -11.25; x <= 11.25; x += .75) gridPoints.push(point(x, -.14, -7.5), point(x, -.14, 5.25));
  for (let z = -7.5; z <= 5.25; z += .75) gridPoints.push(point(-11.25, -.14, z), point(11.25, -.14, z));
  const gridMaterial = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      origin: { value: point(-8.15, 0, .65) },
      destination: { value: point(-6.45, 0, -5.85) },
      progress: { value: .4 },
    },
    vertexShader: `
      varying vec2 gridPosition;
      void main() {
        gridPosition = position.xz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 origin;
      uniform vec3 destination;
      uniform float progress;
      varying vec2 gridPosition;
      void main() {
        vec2 direction = normalize(destination.xz - origin.xz);
        vec2 center = mix(origin.xz, destination.xz, progress);
        vec2 delta = gridPosition - center;
        float along = abs(dot(delta, direction));
        float across = abs(dot(delta, vec2(-direction.y, direction.x)));
        float wave = (1.0 - smoothstep(0.04, 1.45, along))
                   * (1.0 - smoothstep(0.55, 2.7, across))
                   * smoothstep(0.0, 0.10, progress)
                   * (1.0 - smoothstep(0.88, 1.0, progress));
        gl_FragColor = vec4(mix(vec3(0.55, 0.42, 0.35), vec3(0.72, 0.91, 0.83), wave),
                            0.15 + wave * 0.59);
      }
    `,
  });
  scene.add(new LineSegments(new BufferGeometry().setFromPoints(gridPoints), gridMaterial));

  function label(parent, text, x, y, z, width) {
    const surface = document.createElement("canvas");
    surface.width = 512;
    surface.height = 128;
    const context = surface.getContext("2d");
    context.fillStyle = "#221916";
    context.fillRect(0, 0, 512, 128);
    context.fillStyle = "#f7f3e6";
    context.font = "600 52px system-ui";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(text, 256, 64);
    const texture = new CanvasTexture(surface);
    texture.colorSpace = SRGBColorSpace;
    const sign = new Mesh(new PlaneGeometry(width, width / 4), new MeshBasicMaterial({ map: texture }));
    sign.position.set(x, y, z);
    parent.add(sign);
  }

  const store = group(scene, -8.15, .12, .65);
  store.rotation.y = Math.PI / 2;
  base(store, 4.2, 4.05);
  const display = group(store, 0, 0, -.7);
  frame(display, 0, 2.15, -.12, 3.5, 3.65, .2);
  label(display, "PRODUCT GRID", 0, 3.87, .06, 2.5);
  const jacket = new Shape();
  [[-.37,.49],[-.60,.35],[-.78,-.31],[-.52,-.4],[-.37,-.09],[-.37,-.53],[.37,-.53],[.37,-.09],[.52,-.4],[.78,-.31],[.60,.35],[.37,.49],[.15,.54],[0,.4],[-.15,.54]].forEach(([x,y],i) => i ? jacket.lineTo(x,y) : jacket.moveTo(x,y));
  jacket.closePath();
  const jacketGeometry = new ExtrudeGeometry(jacket, { depth: .12, bevelSize: .022, bevelThickness: .022, bevelSegments: 3 });
  const products = [];
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 3; col++) {
      const x = (col - 1) * 1.12;
      const y = 2.92 - row * 1.53;
      frame(display, x, y, .045, 1.01, 1.30, .09);
      const item = group(display, x, y, .19);
      products.push(item);
      if (col === 0) {
        const color = row ? "#b09086" : "#82968f";
        round(item, color, 0, -.05, 0, .19, .54, .19);
        ball(item, color, 0, .21, 0, .19, .15, .19);
        round(item, "#d2b08c", 0, .38, 0, .077, .16, .077);
      } else if (col === 1) {
        object(item, jacketGeometry, row ? "#9a7863" : "#65857c", 0, 0, 0, .49, .58, .61);
      } else {
        box(item, row ? "#8b8470" : "#ae7651", 0, -.035, 0, .47, .49, .24);
        const handle = object(item, new TorusGeometry(.14, .025, 8, 24), "#d2ae83", 0, .24, 0);
        handle.scale.y = .85;
      }
    }
  }
  const shopper = group(store, .55, .025, 1.05);
  for (const x of [-.11, .11]) {
    box(shopper, "#423f41", x, .34, 0, .16, .63, .18);
    box(shopper, "#b6a78f", x, .06, -.045, .17, .11, .29);
  }
  ball(shopper, "#9c7054", 0, .87, 0, .27, .36, .18);
  ball(shopper, "#c89570", 0, 1.31, -.022, .15, .19, .155);
  ball(shopper, "#2d2524", 0, 1.41, .015, .153, .114, .145);
  box(shopper, "#876652", .25, .9, -.1, .12, .34, .13).rotation.x = .5;

  const server = group(scene, -6.45, .12, -5.85);
  base(server, 2.4, 2.1);
  frame(server, 0, 1.24, 0, 1.35, 2.45, 1.06);
  const activityLeds = [];
  const ledOn = new Color("#a8e3bc");
  const ledIdle = new Color("#223f34");
  for (let row = 0; row < 5; row++) {
    const y = .32 + row * .4;
    frame(server, 0, y, 0, 1.16, .26, .85);
    box(server, ink, 0, y, -.08, 1.07, .16, .60);
    for (let slot = 0; slot < 4; slot++) {
      box(server, "#574b44", -.36 + slot * .12, y, .225, .078, .022, .013);
    }
    box(server, "#b68a55", .22, y, .23, .046, .038, .018);
    const led = new Mesh(cube, new MeshBasicMaterial({ color: ledIdle }));
    led.position.set(.39, y, .234);
    led.scale.set(.069, .052, .019);
    server.add(led);
    activityLeds.push(led);
  }
  label(server, "ORDER API", 0, 2.65, .54, 1.85);

  const warehouse = group(scene, -.65, .12, -1.15);
  base(warehouse, 6.25, 4.55);
  frame(warehouse, 0, 1.58, -2.14, 6.22, 2.95, .19);
  frame(warehouse, -3.02, 1.34, -.53, .19, 2.44, 3.17);
  box(warehouse, ink, 0, 3.15, -2.14, 6.3, .19, .31);
  label(warehouse, "ORDER ROUTING", 0, 2.65, -2.023, 2.9);
  for (const x of [-2.15, -1.25, 1.42, 2.31]) {
    box(warehouse, ink, x, 1.46, -2.02, .65, .82, .04);
    box(warehouse, "#dbe8e0", x, 1.46, -1.993, .55, .73, .018);
  }
  box(warehouse, ink, .2, .49, -.28, 4.7, .7, 1.25);
  for (let i=0; i<16; i++) box(warehouse, i%2 ? "#525c5d" : "#596464", -2 + i*.29, .858, -.28, .271, .08, 1.02);
  for (const z of [-.93,.38]) box(warehouse, yellow, .2, .84, z, 4.71, .14, .10);
  const packages = Array.from({length:4}, () => {
    const parcel = group(warehouse,0,1.05,-.27);
    box(parcel,"#c89457",0,0,0,.43,.29,.43);
    box(parcel,"#eed39b",0,.148,0,.09,.012,.43);
    return parcel;
  });
  function robot(x) {
    round(warehouse, ink, x, .35, -1.3, .35, .25, .35);
    const arm = group(warehouse, x, .5, -1.3);
    round(arm, yellow, 0, .29, 0, .20, .58, .20);
    ball(arm, yellow, 0,.62,0,.18,.18,.18);
    box(arm,yellow,0,.86,.27,.21,.24,.74).rotation.x = -.35;
    ball(arm,ink,0,.89,.57,.14,.14,.14);
    box(arm,yellow,0,.72,.76,.14,.43,.15).rotation.x = -.25;
    for (const dx of [-.095,.095]) box(arm,ink,dx,.51,.78,.058,.18,.09);
    return arm;
  }
  const robots = [robot(-1.5), robot(1.45)];
  function worker(x,z) {
    const person = group(warehouse,x,.19,z);
    for (const dx of [-.085,.085]) box(person,ink,dx,.27,0,.13,.53,.15);
    box(person,"#f0ece0",0,.69,0,.32,.43,.24);
    ball(person,"#a77154",0,1,0,.14,.16,.143);
    ball(person,yellow,0,1.11,0,.16,.09,.16);
    box(person,ink,.17,.70,-.17,.15,.21,.04).rotation.x = -.65;
  }
  worker(-1.62,.93);
  worker(1.76,.94);
  for (const x of [1.6,2.18,2.75]) box(warehouse,"#bc8f5d",x,.39,1.74,.47,.37,.45);

  const scanner = group(warehouse, -2.32, .035, 1.55);
  box(scanner, "#675149", 0, .08, 0, .52, .14, .36);
  box(scanner, "#5b4a41", 0, .40, 0, .10, .56, .10);
  const scannerHead = box(scanner, "#796757", 0, .70, -.05, .26, .17, .24);
  scannerHead.rotation.x = -.27;
  box(scanner, "#90b2a6", 0, .715, .075, .16, .065, .023);

  function house(x,z,color) {
    const home = group(scene,x,.08,z);
    base(home, 3.35, 3.15);
    frame(home,0,.89,0,2.0,1.38,1.65);
    box(home,color,0,.89,-.45,1.93,1.32,.18);
    const roof = object(home,new ConeGeometry(1,1,4),ink,0,1.88,0,1.58,.78,1.38);
    roof.rotation.y = Math.PI/4;
    box(home,ink,.39,.62,.835,.38,.82,.06);
    box(home,"#a4bfc3",-.47,.96,.85,.60,.48,.07);
    box(home,plaster,-.47,.96,.896,.047,.48,.025);
    box(home,"#b0a087",.39,.14,1.38,.55,.13,.77);
    box(home, "#55483b", -1.06, .15, 1.02, .60, .23, .38);
    for (const [x, y, z] of [[-1.23,.36,1.02],[-1.03,.42,.97],[-.86,.33,1.05]]) {
      ball(home, "#657a63", x, y, z, .14, .19, .13);
    }
  }
  house(7.83,-1.58,"#876852");

  const pin = group(scene,8.25,.35,.04);
  const marker = new Shape();
  marker.moveTo(0,0);
  marker.bezierCurveTo(-.15,.17,-.46,.54,-.46,.78);
  marker.absarc(0,.78,.46,Math.PI,0,true);
  marker.bezierCurveTo(.46,.54,.15,.17,0,0);
  const hole = new Shape();
  hole.absarc(0,.79,.18,0,Math.PI*2);
  marker.holes.push(hole);
  object(pin,new ExtrudeGeometry(marker,{depth:.13,bevelSize:.02,bevelThickness:.02}),"#da7347",0,0,0);
  const pinRing = object(scene,new TorusGeometry(.43,.029,10,36),yellow,8.25,.13,.04);
  pinRing.rotation.x=-Math.PI/2;

  const roadNodes = [
    [1.75, 1.27], [1.75, 2.85], [9.0, 2.85], [9.0, .45], [8.26, .45],
  ];
  function road(from, to, width = .5) {
    const [x1, z1] = from;
    const [x2, z2] = to;
    const length = Math.hypot(x2 - x1, z2 - z1);
    const surface = box(scene, "#4a4545", (x1 + x2) / 2, -.062, (z1 + z2) / 2, width, .028, length + width);
    surface.rotation.y = Math.atan2(x2 - x1, z2 - z1);
  }
  const route = new CurvePath();
  for (let i = 1; i < roadNodes.length; i++) {
    const from = roadNodes[i - 1], to = roadNodes[i];
    road(from, to);
    route.add(new LineCurve3(point(from[0], .01, from[1]), point(to[0], .01, to[1])));
  }
  for (const [from, to] of [
    [[3.45, 2.85], [3.45, 4.1]],
    [[5.15, 2.85], [5.15, 4.1]],
    [[3.45, 4.1], [10.45, 4.1]],
    [[9, 2.85], [10.45, 2.85]],
    [[10.45, 4.1], [10.45, .45]],
    [[9, .45], [10.45, .45]],
  ]) road(from, to, .31);
  const travelled = roadNodes.slice(1).map((_, i) => {
    const [x, z] = roadNodes[i];
    const [endX, endZ] = roadNodes[i + 1];
    const segment = box(scene, "#a4bbae", x, -.038, z, .075, .013, 1);
    segment.rotation.y = Math.atan2(endX - x, endZ - z);
    return { segment, x, z, endX, endZ, length: Math.hypot(endX - x, endZ - z) };
  });
  const tracker = group(scene, 0, 0, 0);
  round(tracker, "#253b34", 0, .025, 0, .28, .035, .28);
  round(tracker, "#b3dbca", 0, .052, 0, .17, .045, .17);
  const halo = object(tracker, new TorusGeometry(.32, .018, 8, 32), "#a4bbae", 0, .053, 0);
  halo.rotation.x = -Math.PI / 2;

  const gridHandoffs = [point(-8.15, 0, .65), point(-6.45, 0, -5.85), point(-.65, 0, -1.15)];

  function animate(seconds) {
    products.forEach((item, i) => { item.rotation.y = Math.sin(seconds * .85 + i * .8) * .31; });
    const cycle = seconds % 18;
    const handoff = cycle < 4 ? 0 : 1;
    const routing = cycle >= 3.5 && cycle < 8;
    activityLeds.forEach(({ material }, row) => {
      const phase = (seconds * (routing ? 1.35 : .64) + row * .371) % 1;
      const flash = Math.max(0, 1 - Math.abs(phase - .16) / .13);
      material.color.copy(ledIdle).lerp(ledOn, flash);
    });
    gridMaterial.uniforms.origin.value.copy(gridHandoffs[handoff]);
    gridMaterial.uniforms.destination.value.copy(gridHandoffs[handoff + 1]);
    gridMaterial.uniforms.progress.value = cycle < 8 ? (cycle % 4) / 4 : 1;
    robots.forEach((arm,i) => { arm.rotation.y=Math.sin(seconds*1.35+i*Math.PI)*.49; });
    packages.forEach((parcel,i) => {
      const t=(seconds*.17+i/4)%1;
      parcel.position.x=-2.02+t*4.43;
      parcel.scale.setScalar(Math.min(1,t*14,(1-t)*14));
    });
    const progress=Math.min(1,Math.max(0,(cycle-8)/8));
    tracker.position.copy(route.getPoint(progress));
    halo.scale.setScalar(1 + .18 * Math.sin(seconds * 4));
    let distance = progress * route.getLength();
    for (const { segment, x, z, endX, endZ, length } of travelled) {
      const t = Math.min(1, Math.max(0, distance / length));
      segment.visible = t > 0;
      segment.scale.z = t * length;
      segment.position.x = x + (endX - x) * t / 2;
      segment.position.z = z + (endZ - z) * t / 2;
      distance -= length;
    }
    const emphasis=progress>.92 ? .12*Math.sin(seconds*5) : 0;
    pin.position.y=.35+Math.abs(emphasis);
    pinRing.scale.setScalar(1+emphasis);
  }
  return animate;
}

export function mountOrderJourney(root, motion) {
  const canvas = root.querySelector("canvas");
  const viewport = canvas.parentElement;
  const button = root.querySelector("button");
  const eventLabel = root.querySelector(".journey-event");
  const alerts = [
    { text: "Order received", start: 3.85, jitter: .42, anchor: new Vector3(-6.45, 3.18, -5.68) },
    { text: "Order processed", start: 6.35, jitter: .55, anchor: new Vector3(-.65, 3.75, -1.45) },
    { text: "Shipped", start: 8.55, jitter: .45, anchor: new Vector3(1.75, 1.45, 1.45) },
    { text: "Delivered", start: 16.0, jitter: .35, anchor: new Vector3(8.25, 2.10, .04) },
  ];
  const projected = new Vector3();
  let alertCycle = -1;
  let alertTimes = [];
  let activeStage = -1;
  const renderer = new WebGLRenderer({ canvas, alpha:true, antialias:true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  const scene = new Scene();
  scene.add(new HemisphereLight("#ffe6c9","#65504b",2.35));
  const sun = new DirectionalLight(new Color("#fff1d2"),2.55);
  sun.position.set(-8,14,6);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera,{left:-13,right:13,top:13,bottom:-13,near:.5,far:35});
  sun.shadow.mapSize.set(1536,1536);
  sun.shadow.normalBias = .025;
  scene.add(sun);
  const camera = new OrthographicCamera(-1,1,1,-1,.1,65);
  camera.position.set(12,15,18);
  camera.lookAt(0,.6,-.3);
  const animate = buildMap(scene);
  let paused = motion.matches;
  let visible = false;
  let frame = 0;
  let time = 1.6;
  let last = 0;
  function drawAlert() {
    const loop = Math.floor(time / 18);
    if (loop !== alertCycle) {
      alertCycle = loop;
      alertTimes = alerts.map(({ start, jitter }) => start + Math.random() * jitter);
    }

    const cycle = time % 18;
    const index = alertTimes.findIndex((start) => cycle >= start && cycle < start + 1.6);
    eventLabel.hidden = index < 0;
    if (index < 0) return;

    const alert = alerts[index];
    const age = cycle - alertTimes[index];
    projected.copy(alert.anchor).project(camera);
    const x = (projected.x + 1) * viewport.clientWidth / 2;
    const y = (1 - projected.y) * viewport.clientHeight / 2;
    const opacity = Math.min(1, age / .22, (1.6 - age) / .32);
    eventLabel.textContent = alert.text;
    eventLabel.style.left = `${Math.max(72, Math.min(viewport.clientWidth - 72, x))}px`;
    eventLabel.style.top = `${Math.max(30, y - age * 8)}px`;
    eventLabel.style.opacity = String(opacity);
  }

  function draw() {
    animate(time);
    const cycle = time % 18;
    const stage = cycle < 4 ? 0 : cycle < 8 ? 1 : 2;
    if (stage !== activeStage) {
      activeStage = stage;
      root.dataset.stage = String(stage);
    }
    renderer.render(scene,camera);
    drawAlert();
  }
  function resize() {
    const {clientWidth:width,clientHeight:height} = viewport;
    if (!width || !height) return;
    const aspect = width/height;
    const halfHeight = Math.max(7.8,13.3/aspect);
    Object.assign(camera,{left:-halfHeight*aspect,right:halfHeight*aspect,top:halfHeight,bottom:-halfHeight});
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));
    renderer.setSize(width,height,false);
    draw();
  }
  function tick(now) {
    if (last) time += Math.min(200,now-last)/1000;
    last = now;
    draw();
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    button.textContent = paused ? "Play movement" : "Pause movement";
    if (!paused && visible && !frame) frame = requestAnimationFrame(tick);
    if ((paused || !visible) && frame) {
      cancelAnimationFrame(frame);
      frame = last = 0;
    }
  }
  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  const dimensions = new ResizeObserver(resize);
  button.addEventListener("click",() => { paused = !paused; sync(); });
  motion.addEventListener("change",() => { paused = motion.matches; sync(); });
  canvas.addEventListener("webglcontextlost",() => {
    paused = true;
    sync();
    intersection.disconnect();
    dimensions.disconnect();
    root.removeAttribute("data-ready");
    button.hidden = true;
  },{once:true});
  root.setAttribute("data-ready","");
  resize();
  button.hidden = false;
  dimensions.observe(viewport);
  intersection.observe(viewport);
  sync();
}
