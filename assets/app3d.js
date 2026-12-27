/* ============ 1995 — bottle 3D (Three.js, no external assets) ============ */
(function () {
  var THREE = window.THREE;

  function roundedRectShape(w, h, r) {
    var s = new THREE.Shape();
    var x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y);
    s.lineTo(x + w - r, y);
    s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r);
    s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h);
    s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r);
    s.quadraticCurveTo(x, y, x + r, y);
    return s;
  }

  function canvasTex(c, srgb) {
    var t = new THREE.CanvasTexture(c);
    if (srgb !== false && 'colorSpace' in t) t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  function envTexture() {
    var c = document.createElement('canvas');
    c.width = 1024; c.height = 512;
    var g = c.getContext('2d');
    var grad = g.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, '#33383f');
    grad.addColorStop(0.4, '#17181b');
    grad.addColorStop(0.63, '#0b0b0c');
    grad.addColorStop(1, '#050505');
    g.fillStyle = grad; g.fillRect(0, 0, 1024, 512);

    function blob(x, y, rx, ry, color) {
      var r = Math.max(rx, ry);
      var rg = g.createRadialGradient(x, y, 0, x, y, r);
      rg.addColorStop(0, color);
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      g.save();
      g.translate(x, y); g.scale(rx / r, ry / r); g.translate(-x, -y);
      g.fillStyle = rg; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
      g.restore();
    }
    blob(260, 130, 150, 95, 'rgba(255,255,255,.95)');
    blob(770, 165, 130, 80, 'rgba(255,216,158,.8)');
    blob(520, 30, 400, 55, 'rgba(255,255,255,.4)');
    blob(140, 430, 240, 110, 'rgba(150,110,60,.3)');
    return canvasTex(c);
  }

  function labelTexture(scent, ml) {
    var c = document.createElement('canvas');
    c.width = 900; c.height = 620;
    var g = c.getContext('2d');
    g.fillStyle = '#0b0b0c'; g.fillRect(0, 0, 900, 620);
    g.strokeStyle = 'rgba(198,161,91,.78)'; g.lineWidth = 3;
    g.strokeRect(28, 28, 844, 564);
    g.textAlign = 'center'; g.textBaseline = 'middle';

    g.fillStyle = '#f4efe6';
    try { g.letterSpacing = '4px'; } catch (e) {}
    g.font = "700 152px 'IBM Plex Sans Arabic', sans-serif";
    g.fillText('1995', 452, 196);

    try { g.letterSpacing = '15px'; } catch (e) {}
    g.fillStyle = '#c6a15b';
    g.font = "500 30px 'IBM Plex Sans Arabic', sans-serif";
    g.fillText('PARFUMS', 460, 276);

    g.strokeStyle = 'rgba(198,161,91,.5)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(268, 318); g.lineTo(632, 318); g.stroke();

    try { g.letterSpacing = '0px'; } catch (e) {}
    g.fillStyle = '#f4efe6';
    g.font = "600 82px 'IBM Plex Sans Arabic', sans-serif";
    g.fillText(scent.ar, 450, 402);

    try { g.letterSpacing = '13px'; } catch (e) {}
    g.fillStyle = 'rgba(244,239,230,.92)';
    g.font = "500 25px 'IBM Plex Sans Arabic', sans-serif";
    g.fillText(scent.en, 458, 466);

    try { g.letterSpacing = '7px'; } catch (e) {}
    g.fillStyle = 'rgba(244,239,230,.66)';
    g.font = "500 21px 'IBM Plex Sans Arabic', sans-serif";
    g.fillText('EAU DE PARFUM · ' + ml + ' ML', 454, 545);
    return canvasTex(c);
  }

  function mistTexture() {
    var c = document.createElement('canvas');
    c.width = c.height = 64;
    var g = c.getContext('2d');
    var rg = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    rg.addColorStop(0, 'rgba(255,255,255,.95)');
    rg.addColorStop(0.45, 'rgba(255,248,236,.4)');
    rg.addColorStop(1, 'rgba(255,248,236,0)');
    g.fillStyle = rg; g.fillRect(0, 0, 64, 64);
    return canvasTex(c);
  }

  function softShadowTexture() {
    var c = document.createElement('canvas');
    c.width = c.height = 128;
    var g = c.getContext('2d');
    var rg = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    rg.addColorStop(0, 'rgba(0,0,0,.55)');
    rg.addColorStop(0.55, 'rgba(0,0,0,.28)');
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = rg; g.fillRect(0, 0, 128, 128);
    return canvasTex(c);
  }

  function liquidTexture(hex) {
    var c = document.createElement('canvas');
    c.width = 8; c.height = 256;
    var g = c.getContext('2d');
    var base = new THREE.Color(hex);
    var top = base.clone().offsetHSL(0.01, 0.05, 0.16);
    var bot = base.clone().offsetHSL(-0.01, 0.02, -0.14);
    var grad = g.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, '#' + top.getHexString());
    grad.addColorStop(0.45, '#' + base.getHexString());
    grad.addColorStop(1, '#' + bot.getHexString());
    g.fillStyle = grad; g.fillRect(0, 0, 8, 256);
    return canvasTex(c);
  }

  window.createBottle = function (canvas, opts) {
    opts = opts || {};
    var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    if ('outputColorSpace' in renderer) renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.02;

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60);
    camera.position.set(0, 0.5, 5.25);
    camera.lookAt(0, 0.16, 0);

    var pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromEquirectangular(envTexture()).texture;

    scene.add(new THREE.AmbientLight(0xffffff, 0.3));
    var key = new THREE.DirectionalLight(0xffffff, 2.4); key.position.set(2.4, 4.2, 3.4); scene.add(key);
    var rim = new THREE.DirectionalLight(0xffd6a0, 2.0); rim.position.set(-3.4, 1.2, -2.4); scene.add(rim);
    var fill = new THREE.PointLight(0xffc98a, 0.8, 14); fill.position.set(0, -1.8, 2.8); scene.add(fill);

    var group = new THREE.Group();
    scene.add(group);

    var GOLD = 0xc6a15b;
    var goldMat = new THREE.MeshStandardMaterial({ color: GOLD, metalness: 1, roughness: 0.24, envMapIntensity: 1.5 });

    // ---------- glass body ----------
    var bodyGeo = new THREE.ExtrudeGeometry(roundedRectShape(0.68, 1.46, 0.13), {
      depth: 0.42, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.035, bevelSegments: 5, curveSegments: 16
    });
    bodyGeo.center();
    var glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x1d1109, metalness: 0.05, roughness: 0.08, transparent: true, opacity: 0.72,
      clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 1.45, depthWrite: false
    });
    group.add(new THREE.Mesh(bodyGeo, glassMat));

    // thin glass rim to catch the light
    var rimGeo = new THREE.ExtrudeGeometry(roundedRectShape(0.69, 1.47, 0.13), {
      depth: 0.43, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 3, curveSegments: 16
    });
    rimGeo.center();
    var rimMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff, metalness: 0, roughness: 0.05, transparent: true, opacity: 0.07,
      envMapIntensity: 1.9, side: THREE.BackSide, depthWrite: false
    });
    group.add(new THREE.Mesh(rimGeo, rimMat));

    // ---------- liquid ----------
    var liqGeo = new THREE.ExtrudeGeometry(roundedRectShape(0.64, 1.26, 0.11), {
      depth: 0.35, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 3, curveSegments: 14
    });
    liqGeo.center();
    var liqMat = new THREE.MeshPhysicalMaterial({
      map: liquidTexture(0x6b3a12), metalness: 0.08, roughness: 0.14, transparent: true, opacity: 0.98,
      clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 0.75
    });
    var liquid = new THREE.Mesh(liqGeo, liqMat);
    liquid.position.y = -0.09;
    group.add(liquid);

    // ---------- neck, collar, cap ----------
    var neck = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.115, 0.15, 26), glassMat);
    neck.position.y = 0.795; group.add(neck);

    var collar = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.125, 0.038, 30), goldMat);
    collar.position.y = 0.885; group.add(collar);

    var capGeo = new THREE.ExtrudeGeometry(roundedRectShape(0.3, 0.24, 0.05), {
      depth: 0.26, bevelEnabled: true, bevelThickness: 0.022, bevelSize: 0.022, bevelSegments: 3, curveSegments: 12
    });
    capGeo.center();
    var capMat = new THREE.MeshPhysicalMaterial({
      color: 0x111111, metalness: 0.3, roughness: 0.34, clearcoat: 0.6, clearcoatRoughness: 0.35, envMapIntensity: 1.2
    });
    var cap = new THREE.Mesh(capGeo, capMat);
    cap.position.y = 1.03; group.add(cap);

    var band = new THREE.Mesh(new THREE.BoxGeometry(0.305, 0.018, 0.265), goldMat);
    band.position.y = 0.912; group.add(band);

    var nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.042, 0.05, 18),
      new THREE.MeshStandardMaterial({ color: 0x181818, metalness: 0.45, roughness: 0.38 }));
    nozzle.position.y = 1.17; group.add(nozzle);
    var hole = new THREE.Mesh(new THREE.CircleGeometry(0.013, 14), goldMat);
    hole.position.set(0, 1.196, 0.001);
    hole.rotation.x = -Math.PI / 2;
    group.add(hole);

    // ---------- label (both faces) ----------
    var cur = { ar: 'ليل', en: 'LAYL' }, curMl = 50;
    var labelMat = new THREE.MeshStandardMaterial({ map: labelTexture(cur, curMl), roughness: 0.62, metalness: 0.05, envMapIntensity: 0.45 });
    var labelGeo = new THREE.PlaneGeometry(0.56, 0.386);
    var front = new THREE.Mesh(labelGeo, labelMat);
    front.position.set(0, -0.07, 0.252); group.add(front);
    var back = new THREE.Mesh(labelGeo, labelMat);
    back.position.set(0, -0.07, -0.252); back.rotation.y = Math.PI; group.add(back);

    // ---------- glass streaks ----------
    function streak(x, y, sx, sy, op, color) {
      var sp = new THREE.Sprite(new THREE.SpriteMaterial({
        map: mistTexture(), color: color || 0xffffff, transparent: true, opacity: op,
        depthWrite: false, blending: THREE.AdditiveBlending
      }));
      sp.scale.set(sx, sy, 1);
      sp.position.set(x, y, 0.255);
      group.add(sp);
    }
    streak(-0.235, 0.18, 0.13, 1.15, 0.34);
    streak(0.245, 0.02, 0.1, 0.85, 0.2, 0xffd9a0);

    // ---------- glow + shadow ----------
    var glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: mistTexture(), color: GOLD, transparent: true, opacity: 0.28, depthWrite: false }));
    glow.scale.set(2.6, 2.6, 1); glow.position.set(0, 0.25, -1.8);
    scene.add(glow);

    var shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.1),
      new THREE.MeshBasicMaterial({ map: softShadowTexture(), transparent: true, depthWrite: false, opacity: 0.85 }));
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.set(0, -0.85, 0.05);
    scene.add(shadow);

    // ---------- mist ----------
    var N = 320;
    var pos = new Float32Array(N * 3);
    var vel = new Float32Array(N * 3);
    var life = new Float32Array(N);
    var age = new Float32Array(N);
    var pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    var pMat = new THREE.PointsMaterial({
      map: mistTexture(), size: 0.1, transparent: true, opacity: 0, depthWrite: false,
      color: 0xfff6e6, sizeAttenuation: true, blending: THREE.AdditiveBlending
    });
    var points = new THREE.Points(pGeo, pMat);
    points.frustumCulled = false;
    points.visible = false;
    scene.add(points);
    var sprayT = -1;
    var origin = new THREE.Vector3(0, 1.21, 0);

    function doSpray() {
      for (var i = 0; i < N; i++) {
        var k = i * 3;
        pos[k] = (Math.random() - 0.5) * 0.03;
        pos[k + 1] = origin.y + (Math.random() - 0.5) * 0.02;
        pos[k + 2] = (Math.random() - 0.5) * 0.03;
        vel[k] = (Math.random() - 0.5) * 1.45;
        vel[k + 1] = 0.22 + Math.random() * 0.95;
        vel[k + 2] = (Math.random() - 0.5) * 1.45;
        life[i] = 1.1 + Math.random() * 0.9;
        age[i] = 0;
      }
      pGeo.attributes.position.needsUpdate = true;
      points.visible = true;
      pMat.opacity = 0.34;
      pMat.size = 0.1;
      sprayT = 0;
      kick();
    }

    function updateMist(dt) {
      if (sprayT < 0) return;
      sprayT += dt;
      var alive = 0;
      for (var i = 0; i < N; i++) {
        var k = i * 3;
        if (age[i] >= life[i]) continue;
        age[i] += dt; alive++;
        pos[k] += vel[k] * dt;
        pos[k + 1] += vel[k + 1] * dt;
        pos[k + 2] += vel[k + 2] * dt;
        vel[k] *= 0.985; vel[k + 2] *= 0.985;
        vel[k + 1] -= 0.45 * dt;
      }
      pGeo.attributes.position.needsUpdate = true;
      pMat.opacity = Math.max(0, 0.34 * (1 - sprayT / 1.8));
      pMat.size = 0.1 + sprayT * 0.2;
      if (sprayT > 1.9 || alive === 0) { sprayT = -1; points.visible = false; pMat.opacity = 0; }
    }

    // ---------- interaction ----------
    var rotY = -0.34, rotX = 0.02, velY = 0, drag = false, lastX = 0, lastY = 0, moved = 0, downAt = 0;
    var auto = true, lastMove = Date.now();

    canvas.addEventListener('pointerdown', function (e) {
      drag = true; moved = 0; downAt = Date.now(); lastX = e.clientX; lastY = e.clientY;
      try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
      auto = false; kick();
    });
    canvas.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var dx = e.clientX - lastX, dy = e.clientY - lastY;
      lastX = e.clientX; lastY = e.clientY;
      moved += Math.abs(dx) + Math.abs(dy);
      rotY += dx * 0.012;
      rotX = Math.max(-0.3, Math.min(0.3, rotX + dy * 0.004));
      velY = dx * 0.012;
      lastMove = Date.now();
      kick();
    });
    function up() {
      if (!drag) return;
      drag = false;
      if (moved < 10 && Date.now() - downAt < 500 && opts.onTap) opts.onTap();
      lastMove = Date.now();
    }
    canvas.addEventListener('pointerup', up);
    canvas.addEventListener('pointercancel', up);
    canvas.addEventListener('pointerleave', up);

    var running = false, last = 0, visible = true;

    function frame(t) {
      if (!running) return;
      var dt = Math.min(0.05, (t - (last || t)) / 1000);
      last = t;

      if (!drag) {
        rotY += velY;
        velY *= 0.94;
        if (Math.abs(velY) < 0.0006) velY = 0;
        if (auto) rotY += dt * 0.32;
      }
      group.rotation.y = rotY;
      group.rotation.x = rotX;
      updateMist(dt);
      renderer.render(scene, camera);

      var idle = Date.now() - lastMove;
      var busy = drag || Math.abs(velY) > 0.001 || sprayT >= 0 || (auto && idle > 2200);
      if (!busy) { running = false; return; }
      requestAnimationFrame(frame);
    }

    function kick() {
      if (!visible || running) return;
      running = true; last = 0;
      requestAnimationFrame(frame);
    }

    setInterval(function () {
      if (!visible || drag) return;
      if (Date.now() - lastMove > 2400) { auto = true; kick(); }
    }, 1200);

    function resize() {
      var w = canvas.clientWidth || 320;
      var h = canvas.clientHeight || 360;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
    }
    if (window.ResizeObserver) new ResizeObserver(resize).observe(canvas);
    window.addEventListener('resize', resize);

    if (window.IntersectionObserver) {
      new IntersectionObserver(function (en) {
        visible = en[0].isIntersecting;
        if (visible) kick();
      }, { threshold: 0.05 }).observe(canvas);
    }

    (document.fonts ? document.fonts.ready : Promise.resolve()).then(function () {
      labelMat.map = labelTexture(cur, curMl);
      labelMat.map.needsUpdate = true;
      resize(); kick();
    });
    resize(); kick();

    return {
      spray: doSpray,
      setLabel: function (sc) {
        if (sc.ar) cur.ar = sc.ar;
        if (sc.en) cur.en = sc.en;
        if (sc.ml) curMl = sc.ml;
        labelMat.map = labelTexture(cur, curMl);
        labelMat.map.needsUpdate = true;
        kick();
      },
      setLiquid: function (hex) {
        liqMat.map = liquidTexture(hex);
        liqMat.map.needsUpdate = true;
        kick();
      },
      kick: kick
    };
  };
})();
