/* gang.js – punk page: the walk through K19, drawn live as a flat comic on a 2D canvas: into the bar, to the front left corner, down the open wooden stairs along the wall, on the landing to the right, into the basement.
   Everything is flat colour with thick, slightly shaky ink lines. The people are paper cut-outs (img/punk/keller/gast-1 …, wirt). At the bottom the picture has a hole, behind it plays the live stage (js/buehne.js).
   GANG(canvas) gives { bereit, masse(w, h), male(t 0 … 1, tick) }. Measures in metres: x = right, y = up, z = into the room, floor of the bar = 0. */
window.GANG = function (cv) {
	var c = cv.getContext('2d'), P = '/img/punk/', W = 1, H = 1, F = 1, I = {}, K = '#0B0B0B', PINK = '#FF2D95', LIME = '#B8FF1F', ORANGE = '#FF6B1A', WHITE = '#FBF8F0', NEAR = .06;
	var BX = 7.2, BZ = 10, CH = 3.1, SX = 1.45, SZ = 5.6, LZ = 8.55, HX = 2.7, OX = 4.6, D = 1.8, UG = -3.6, N = 8;   // right wall, far wall, ceiling, stairs (width, start, landing), end of the hole, opening, one flight, basement
	/* the way: t, place, turn (0 = straight on, 90 = right), nod */
	var WAY = [[0, 3.0, 1.62, -.7, 12, -7], [.2, 2.85, 1.62, 1.5, 3, -7], [.38, 2.15, 1.6, 3.3, -23, -9], [.5, 1.02, 1.6, 4.6, -7, -20], [.6, .74, 1.42, 5.8, 0, -27], [.72, .72, .28, 7.6, 10, -24], [.81, .84, -.16, 8.95, 58, -21], [.89, 1.7, -.55, 9.27, 90, -18], [1, 4.3, -1.95, 9.28, 90, -3]];
	function way(t) { var i = 0, r = []; while (i < WAY.length - 2 && t > WAY[i + 1][0]) i++; var a = WAY[i], b = WAY[i + 1], z = WAY[i - 1] || a, e = WAY[i + 2] || b, d = b[0] - a[0], u = (t - a[0]) / d, h = u * u * u, q = u * u; for (var k = 1; k < 6; k++) { var m = a === z ? (b[k] - a[k]) / d : (b[k] - z[k]) / (b[0] - z[0]), n = b === e ? (b[k] - a[k]) / d : (e[k] - a[k]) / (e[0] - a[0]); r.push((2 * h - 3 * q + 1) * a[k] + (h - 2 * q + u) * d * m + (3 * q - 2 * h) * b[k] + (h - q) * d * n); } return r; }

	/* ---------- camera and pen ---------- */
	var ex, ey, ez, sy, cy, sp, cp, tick = 0, no = 0;
	function cam(p) { var x = p[0] - ex, y = p[1] - ey, z = p[2] - ez, a = x * cy - z * sy, b = x * sy + z * cy; return [a, y * cp - b * sp, y * sp + b * cp]; }
	function flat(q) { return [W / 2 + q[0] / q[2] * F, H / 2 - q[1] / q[2] * F, q[2]]; }
	function hash(n) { var s = Math.sin(n * 127.1 + tick * 311.7) * 43758.5453; return s - Math.floor(s) - .5; }
	function clip(pts) { var r = [], n = pts.length, i, a, b, u; for (i = 0; i < n; i++) { a = pts[i]; b = pts[(i + 1) % n]; if (a[2] >= NEAR) r.push(a); if ((a[2] >= NEAR) !== (b[2] >= NEAR)) { u = (NEAR - a[2]) / (b[2] - a[2]); r.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, NEAR]); } } return r; }
	function thick(z) { return Math.max(H * .0027, Math.min(H * .011, F * .02 / z)); }
	/* a flat shape in the room. look: line = false → no ink, dots = pattern of printed dots, a = see-through */
	function poly(pts, fill, look) {
		look = look || {}; var q = clip(pts.map(cam)); if (q.length < 3) return; q = q.map(flat); var i, n = q.length; c.beginPath(); for (i = 0; i < n; i++) c[i ? 'lineTo' : 'moveTo'](q[i][0], q[i][1]); c.closePath();
		if (look.a) c.globalAlpha = look.a; if (fill) { c.fillStyle = fill; c.fill(); } if (look.dots && DOTS[look.dots]) { c.globalAlpha = look.da || .4; c.fillStyle = DOTS[look.dots]; c.fill(); } c.globalAlpha = 1;
		if (look.line !== false) for (i = 0; i < n; i++) { var a = q[i], b = q[(i + 1) % n]; if (a[2] <= NEAR + 1e-6 && b[2] <= NEAR + 1e-6) continue; ink(a, b, look.line); }
	}
	function ink(a, b, wide, col) {
		no++; var L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 2 || L > 4e4) return; var w = Math.min(4, L * .012); c.strokeStyle = col || K; c.lineWidth = thick(Math.min(a[2], b[2]) * .5 + Math.max(a[2], b[2]) * .5) * (wide || 1); c.beginPath(); c.moveTo(a[0] + hash(no) * w * .5, a[1] + hash(no + .3) * w * .5); c.quadraticCurveTo((a[0] + b[0]) / 2 + hash(no + .6) * w * 2, (a[1] + b[1]) / 2 + hash(no + .9) * w * 2, b[0], b[1]); c.stroke();
	}
	function line(a, b, wide, col) { var p = cam(a), q = cam(b), u; if (p[2] < NEAR && q[2] < NEAR) return; if (p[2] < NEAR) { u = (NEAR - p[2]) / (q[2] - p[2]); p = [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, NEAR]; } else if (q[2] < NEAR) { u = (NEAR - q[2]) / (p[2] - q[2]); q = [q[0] + (p[0] - q[0]) * u, q[1] + (p[1] - q[1]) * u, NEAR]; } ink(flat(p), flat(q), wide, col); }
	/* a round stick from a to b, w = thickness in metres */
	function stick(a, b, w, col, hell) {
		var q = clip([cam(a), cam(b)]); if (q.length < 2) return; a = flat(q[0]); b = flat(q[1]); var x = b[1] - a[1], y = a[0] - b[0], l = Math.hypot(x, y) || 1; x /= l; y /= l; var r = Math.min(F * w / a[2] / 2, W * .2), s = Math.min(F * w / b[2] / 2, W * .2), t = thick((a[2] + b[2]) / 2) * .8;
		[[t, K], [0, col]].forEach(function (z) { c.fillStyle = z[1]; c.beginPath(); c.moveTo(a[0] + x * (r + z[0]), a[1] + y * (r + z[0])); c.lineTo(b[0] + x * (s + z[0]), b[1] + y * (s + z[0])); c.lineTo(b[0] - x * (s + z[0]), b[1] - y * (s + z[0])); c.lineTo(a[0] - x * (r + z[0]), a[1] - y * (r + z[0])); c.closePath(); c.fill(); });
		if (hell) { c.fillStyle = hell; c.beginPath(); c.moveTo(a[0] + x * r * .6, a[1] + y * r * .6); c.lineTo(b[0] + x * s * .6, b[1] + y * s * .6); c.lineTo(b[0] + x * s * .15, b[1] + y * s * .15); c.lineTo(a[0] + x * r * .15, a[1] + y * r * .15); c.closePath(); c.fill(); }
	}
	/* a picture on a wall: tl = upper left corner, u = to the right, v = down (metres), in small pieces so the perspective is right */
	function bild(name, tl, u, v) {
		var im = I[name]; if (!im || !im.naturalWidth) return; var iw = im.naturalWidth, ih = im.naturalHeight, i, j, n = 3, m = 2, lap = 1.2;
		function at(a, b) { return cam([tl[0] + u[0] * a + v[0] * b, tl[1] + u[1] * a + v[1] * b, tl[2] + u[2] * a + v[2] * b]); }
		var e = [at(0, 0), at(1, 0), at(0, 1), at(1, 1)]; if (e.every(function (q) { return q[2] < .3 || Math.abs(q[0]) > q[2] * W / F * 1.1 + 2.5; })) return;
		if (e.some(function (q) { return q[2] < .6; })) { n = 12; m = 10; lap = 4; } else { var g = e.map(flat), sw = Math.max(Math.abs(g[1][0] - g[0][0]), Math.abs(g[3][0] - g[2][0])), sh = Math.max(Math.abs(g[2][1] - g[0][1]), Math.abs(g[3][1] - g[1][1])); n = Math.max(3, Math.min(im === I.regal ? 40 : 12, Math.ceil(sw / 46))); m = Math.max(1, Math.min(12, Math.ceil(sh / (v[1] ? 70 : 24)))); }
		var w = iw / n, h = ih / m;
		for (j = 0; j < m; j++) for (i = 0; i < n; i++) {
			var p = at(i / n, j / m), q = at((i + 1) / n, j / m), r = at(i / n, (j + 1) / m); var lo = Math.min(p[2], q[2], r[2]); if (lo < .3 || Math.max(p[2], q[2], r[2]) / lo > 1.45) continue;
			p = flat(p); q = flat(q); r = flat(r); if (Math.max(p[0], q[0], r[0]) < -20 || Math.min(p[0], q[0], r[0]) > W + 20 || Math.max(p[1], q[1], r[1]) < -20 || Math.min(p[1], q[1], r[1]) > H + 20) continue;
			var ow = i < n - 1 ? w + w * lap / Math.max(1, Math.hypot(q[0] - p[0], q[1] - p[1])) : w, oh = j < m - 1 ? h + h * lap / Math.max(1, Math.hypot(r[0] - p[0], r[1] - p[1])) : h;
			c.setTransform((q[0] - p[0]) / w, (q[1] - p[1]) / w, (r[0] - p[0]) / h, (r[1] - p[1]) / h, p[0], p[1]); c.drawImage(im, i * w, j * h, Math.min(ow, iw - i * w), Math.min(oh, ih - j * h), 0, 0, Math.min(ow, iw - i * w), Math.min(oh, ih - j * h));
		} c.setTransform(1, 0, 0, 1, 0, 0);
	}
	/* a cut-out that always looks at us: foot, height */
	function figur(name, x, y, z, h, wipp) { var im = I[name]; if (!im || !im.naturalWidth) return; var a = cam([x, y, z]); if (a[2] < .35 || Math.abs(a[0]) - h * im.naturalWidth / im.naturalHeight / 2 > a[2] * W / F * .55) return; var b = flat(cam([x, y + h, z])); a = flat(a); var hh = Math.hypot(a[0] - b[0], a[1] - b[1]), ww = hh * im.naturalWidth / im.naturalHeight, g = Math.min(1, (a[2] - .35) * 3); if (a[0] + ww < 0 || a[0] - ww > W) return; c.save(); c.globalAlpha = g; c.translate(a[0], a[1]); c.rotate(Math.atan2(b[0] - a[0], a[1] - b[1]) + (wipp || 0)); c.drawImage(im, -ww / 2, -hh, ww, hh); c.restore(); }

	/* printed dots */
	var DOTS = {}; function dots() { var s = Math.max(6, Math.round(H / 95)); [['k', K], ['p', PINK], ['l', LIME], ['o', ORANGE]].forEach(function (e) { var d = document.createElement('canvas'); d.width = d.height = s * 2; var x = d.getContext('2d'); x.fillStyle = e[1]; [[.5, .5], [1.5, 1.5]].forEach(function (q) { x.beginPath(); x.arc(q[0] * s, q[1] * s, s * .36, 0, 7); x.fill(); }); DOTS[e[0]] = c.createPattern(d, 'repeat'); }); }

	/* ---------- the room ---------- */
	/* some bricks on a wall: o = corner, u, v = directions, w x h metres */
	function bricks(o, u, w, y0, y1, fill, seed) { for (var i = 0, s = seed; i < Math.round(w * (y1 - y0) * .95); i++) { s = (s * 16807) % 2147483647; var r = Math.floor((s % 1000) / 1000 * (y1 - y0) / .2), q = Math.floor(((s >> 10) % 1000) / 1000 * w / .46), a = Math.min(w - .5, q * .46 + (r % 2) * .23), y = y0 + r * .2, n = 1 + (s >> 5) % 2; poly([[o[0] + u[0] * a, y, o[2] + u[2] * a], [o[0] + u[0] * Math.min(w, a + .44 * n), y, o[2] + u[2] * Math.min(w, a + .44 * n)], [o[0] + u[0] * Math.min(w, a + .44 * n), y + .19, o[2] + u[2] * Math.min(w, a + .44 * n)], [o[0] + u[0] * a, y + .19, o[2] + u[2] * a]], fill, { line: .55 }); } }
	var OBEN = '#3B1550', LINKS = '#4A1747', ECKE = '#2C5A14', GRUBE = '#A8400F', TIEF = '#98175C';
	function walls() {
		poly([[0, CH, -3], [BX, CH, -3], [BX, CH, BZ], [0, CH, BZ]], '#1D0F28', { dots: 'k', da: .5 }); [1.2, 4, 6.8].forEach(function (z) { poly([[0, CH - .02, z], [BX, CH - .02, z], [BX, CH - .02, z + .35], [0, CH - .02, z + .35]], '#4A2A5E', {}); });
		poly([[BX, 0, -3], [BX, CH, -3], [BX, CH, BZ], [BX, 0, BZ]], '#5B1240'); 
		poly([[0, 0, -3], [0, CH, -3], [0, CH, 4.7], [0, 0, 4.7]], LINKS); poly([[0, UG, 4.7], [0, CH, 4.7], [0, CH, BZ], [0, UG, BZ]], ECKE); bricks([0, 0, -1], [0, 0, 1], 5.6, 0, CH, '#5E2059', 77); bricks([0, 0, 4.7], [0, 0, 1], 5.3, 0, CH, '#3B751B', 41);
		poly([[0, 0, BZ], [0, CH, BZ], [BX, CH, BZ], [BX, 0, BZ]], OBEN); bricks([0, 0, BZ], [1, 0, 0], BX, 0, CH, '#502070', 19);
		poly([[0, UG, SZ - .4], [0, -.02, SZ - .4], [0, -.02, BZ], [0, UG, BZ]], GRUBE, { dots: 'k', da: .22 }); bricks([0, 0, SZ], [0, 0, 1], 4.4, -2.4, -.05, '#C9581C', 23);
		poly([[0, UG, BZ], [0, -.02, BZ], [OX, -.02, BZ], [OX, UG, BZ]], TIEF, { dots: 'k', da: .2 }); bricks([0, 0, BZ], [1, 0, 0], OX, -3.5, -.05, '#BE2676', 31);
		/* pictures: left wall, far wall */
		bild('x44', [.01, 2.35, .6], [0, 0, 1.0], [0, -1.44, 0]); bild('x29', [.01, 2.5, 2.0], [0, 0, .95], [0, -1.3, 0]); bild('st-laut', [.01, 1.2, 1.75], [0, 0, .5], [0, -.42, 0]); bild('st-smiley', [.01, 1.55, 3.3], [0, 0, .55], [0, -.6, 0]); bild('s-keller', [.01, 2.75, 3.9], [0, 0, 1.7], [0, -.98, 0]);
		bild('x20', [.01, 1.5, 4.95], [0, 0, .85], [0, -.85, 0]); bild('st-loud', [.01, .55, 4.2], [0, 0, .52], [0, -.45, 0]); bild('x62', [.01, 1.55, 6.3], [0, 0, .82], [0, -1.15, 0]); bild('st-blitz', [.01, .7, 7.6], [0, 0, .42], [0, -.62, 0]); bild('x39', [.01, .4, 8.6], [0, 0, .82], [0, -1.16, 0]); bild('st-fuchs', [.01, 2.5, 8.3], [0, 0, .7], [0, -.76, 0]); bild('bombe-1', [.01, 2.85, 6.0], [0, 0, 1.75], [0, -1.35, 0]);
		bild('bombe-2', [5.75, 2.9, BZ - .01], [1.3, 0, 0], [0, -1.5, 0]); bild('schild', [3.05, 2.75, BZ - .01], [1.7, 0, 0], [0, -.76, 0]); bild('x41', [2.9, 1.85, BZ - .01], [.78, 0, 0], [0, -1.31, 0]); bild('st-stempel', [3.95, 1.6, BZ - .01], [.62, 0, 0], [0, -.62, 0]); bild('x16', [4.75, 1.9, BZ - .01], [.9, 0, 0], [0, -1.2, 0]); bild('s-krone', [.2, 2.7, BZ - .01], [1.3, 0, 0], [0, -.86, 0]); bild('st-kassette', [1.75, 1.5, BZ - .01], [.6, 0, 0], [0, -.54, 0]);
		bild('s-runter', [.12, -.02, BZ - .01], [1.5, 0, 0], [0, -.62, 0]); bild('x53', [1.95, -.55, BZ - .01], [.78, 0, 0], [0, -1.14, 0]); bild('st-loud', [3.0, -1.15, BZ - .01], [.62, 0, 0], [0, -.54, 0]); bild('x43', [3.75, -1.35, BZ - .01], [.7, 0, 0], [0, -.99, 0]);
		/* cables along the wall, down the stairs */
		[[0, '#8E74A0'], [.09, ORANGE], [.17, K]].forEach(function (e) { var d = e[0]; stick([.05, 2.95 - d, -2], [.05, 2.95 - d, 5.6], .045, e[1]); stick([.05, 2.95 - d, 5.6], [.05, .95 - d, 9.96], .045, e[1]); stick([.05, .95 - d, 9.96], [OX, -.95 - d, 9.96], .045, e[1]); });
	}
	var HOLZ = ['#FF7A2A', '#E8611A', '#F56D20'], KANTE = [LIME, PINK, WHITE];
	function step(i, zwei) {   // i = 0 … N-1; one plank with a coloured edge, open underneath
		var r = (zwei ? OX - .2 - SX : LZ - SZ) / N, y = (zwei ? -D : 0) - (i + 1) * D / N, a = (zwei ? SX : SZ) + i * r, b = a + r * 1.08, w = zwei ? [LZ + .02, BZ] : [0, SX - .02];
		function p(l, q, h) { return zwei ? [l, h, w[q]] : [w[q], h, l]; }
		poly([p(a, 0, y), p(b, 0, y), p(b, 1, y), p(a, 1, y)], HOLZ[i % 3]); poly([p(b - .07, 0, y), p(b, 0, y), p(b, 1, y), p(b - .07, 1, y)], KANTE[i % 3], { line: .6 });
		line(p(a + r * .5, 0, y), p(a + r * .5, 1, y), .45, '#9A3A08'); var m = w[0] + (w[1] - w[0]) * (.3 + .17 * (i % 3)); line(zwei ? [a, y, m] : [m, y, a], zwei ? [b - .07, y, m - .05] : [m - .05, y, b - .07], .35, '#9A3A08');
		poly([p(b, 0, y), p(b, 1, y), p(b, 1, y - .07), p(b, 0, y - .07)], '#7A2A08', { line: .6 });
	}
	function flight1() { poly([[0, -2.0, SZ], [SX, -2.0, SZ], [SX, -2.6, LZ], [0, -2.6, LZ]], K, { line: false }); for (var i = N - 1; i >= 0; i--) step(i, false); }
	function flight2() { poly([[SX, UG - .01, LZ], [OX, UG - .01, LZ], [OX, UG - .01, BZ], [SX, UG - .01, BZ]], '#2A1426', { line: false }); for (var i = N - 1; i >= 0; i--) step(i, true); }
	function landing() { poly([[0, -D, LZ], [SX + .02, -D, LZ], [SX + .02, -D, BZ], [0, -D, BZ]], '#E8611A'); for (var i = 1; i < 5; i++) line([0, -D, LZ + i * .29], [SX, -D, LZ + i * .29], .6); poly([[SX - .05, -D, LZ], [SX + .02, -D, LZ], [SX + .02, -D, BZ], [SX - .05, -D, BZ]], LIME, { line: .6 }); bild('st-tinte', [.3, -D + .01, 9.75], [.7, 0, 0], [0, 0, -.62]); }
	/* the little wooden railing: around the opening in the floor, and one going down with the steps */
	var GEL = '#FF9A4D', GELD = '#C95312';
	function railTop() { var i; for (i = 0; i <= 10; i++) stick([SX, 0, SZ + (LZ - SZ) * i / 10], [SX, .92, SZ + (LZ - SZ) * i / 10], i % 5 ? .035 : .085, GELD); for (i = 1; i <= 4; i++) stick([SX + (HX - SX) * i / 4, 0, LZ], [SX + (HX - SX) * i / 4, .92, LZ], i % 4 ? .035 : .085, GELD); for (i = 1; i <= 5; i++) stick([HX, 0, LZ + (BZ - LZ) * i / 5], [HX, .92, LZ + (BZ - LZ) * i / 5], .035, GELD); stick([HX, .95, BZ], [HX, .95, LZ - .04], .1, GEL, '#FFC08F'); stick([HX + .04, .95, LZ], [SX, .95, LZ], .1, GEL, '#FFC08F'); stick([SX, .95, LZ + .04], [SX, .95, SZ - .1], .1, GEL, '#FFC08F'); }
	function railDown1() { for (var i = 0; i < 5; i++) { var z = SZ + .25 + i * .68, y = -(z - SZ) / (LZ - SZ) * D - .1; stick([SX - .07, y, z], [SX - .07, y + .86, z], .04, GELD); } stick([SX - .07, -D + .78, LZ], [SX - .07, .82, SZ + .02], .085, GEL, '#FFC08F'); }
	function railDown2() { for (var i = 4; i >= 0; i--) { var x = SX + .3 + i * .66, y = -D - (x - SX) / (OX - .2 - SX) * D - .1; stick([x, y, LZ + .09], [x, y + .86, LZ + .09], .04, GELD); } stick([OX - .1, UG + .82, LZ + .09], [SX - .05, -D + .84, LZ + .09], .085, GEL, '#FFC08F'); }
	function pitWalls() { poly([[SX, UG, SZ], [SX, 0, SZ], [SX, 0, LZ], [SX, UG, LZ]], '#8A3208', { dots: 'k', da: .3 }); bild('st-dose', [SX - .01, -.3, 6.9], [0, 0, -.4], [0, -.55, 0]); poly([[SX, UG, LZ], [SX, 0, LZ], [OX, 0, LZ], [OX, UG, LZ]], '#7C1149', { dots: 'k', da: .3 }); bricks([SX, 0, LZ], [1, 0, 0], OX - SX, -3.4, -.3, '#A01C62', 57); bild('x34', [2.75, -.75, LZ + .01], [-.72, 0, 0], [0, -1.14, 0]); bild('st-smiley', [3.75, -1.35, LZ + .01], [-.6, 0, 0], [0, -.65, 0]); }
	function slab() { poly([[HX, -.26, LZ], [OX, -.26, LZ], [OX, -.26, BZ], [HX, -.26, BZ]], '#2A1034'); for (var i = 0; i < 3; i++) stick([HX + .3 + i * .6, -.3, LZ], [HX + .3 + i * .6, -.3, BZ], .09, '#8E3414'); poly([[HX, -.26, LZ], [HX, 0, LZ], [HX, 0, BZ], [HX, -.26, BZ]], LIME); for (i = 0; i < 6; i++) poly([[HX - .01, -.24, LZ + i * .25], [HX - .01, -.02, LZ + i * .25 + .12], [HX - .01, -.02, LZ + i * .25 + .24], [HX - .01, -.24, LZ + i * .25 + .12]], K, { line: false }); }
	/* the hole at the bottom: there the live stage shows. Steel beam above, no door */
	function hole() { var q = clip([[OX, UG, LZ], [OX, -.98, LZ], [OX, -.98, BZ], [OX, UG, BZ]].map(cam)); if (q.length > 2) { q = q.map(flat); c.globalCompositeOperation = 'destination-out'; c.beginPath(); q.forEach(function (p, i) { c[i ? 'lineTo' : 'moveTo'](p[0], p[1]); }); c.fill(); c.globalCompositeOperation = 'source-over'; } poly([[OX, -.98, LZ], [OX, -.24, LZ], [OX, -.24, BZ], [OX, -.98, BZ]], '#3B1550'); bild('neon', [OX - .01, -.28, LZ + 1.12], [0, 0, -.8], [0, -.54, 0]); stick([OX, -.98, LZ - .1], [OX, -.98, BZ + .1], .13, '#B5461A', '#E2682E'); }
	function floor() {
		[[[0, -3], [BX, SZ]], [[SX, SZ], [BX, LZ]], [[HX, LZ], [BX, BZ]]].forEach(function (r) { poly([[r[0][0], 0, r[0][1]], [r[1][0], 0, r[0][1]], [r[1][0], 0, r[1][1]], [r[0][0], 0, r[1][1]]], '#2A1733', { line: false }); });
		for (var i = 0; i < 9; i++) for (var j = -3; j < 12; j++) if ((i + j) % 2 === 0) { var x0 = i * .8, z0 = j * .8 + .4, x1 = Math.min(BX, x0 + .8), z1 = Math.min(BZ, z0 + .8); if (x0 < SX && z1 > SZ) { if (x1 <= SX + .01) { z1 = Math.min(z1, SZ); if (z0 >= SZ) continue; } else x0 = z0 < SZ - .01 ? x0 : SX; } if (x0 < HX && z1 > LZ) { if (x1 <= HX) { if (z0 >= LZ) continue; z1 = LZ; } else x0 = Math.max(x0, HX); } poly([[x0, 0, z0], [x1, 0, z0], [x1, 0, z1], [x0, 0, z1]], '#4B2A57', { line: false }); }
		pool(3.4, 3.2, 1.5, PINK); pool(2.6, 6.6, 1.0, LIME); pool(3.9, 7.4, .9, ORANGE);
		line([SX, 0, SZ], [SX, 0, LZ], 1.5); line([SX, 0, LZ], [HX, 0, LZ], 1.5); line([HX, 0, LZ], [HX, 0, BZ], 1.5); poly([[0, 0, SZ - .14], [SX, 0, SZ - .14], [SX, 0, SZ], [0, 0, SZ]], LIME, {}); line([0, 0, -3], [0, 0, SZ], 1.4); line([HX, 0, BZ], [BX, 0, BZ], 1.4);
		bild('st-monat', [2.0, .01, 4.9], [.8, 0, 0], [0, 0, -.65]); [[1.9, 2.2, PINK], [3.2, 5.4, WHITE], [2.5, 1.1, LIME], [3.7, 6.2, ORANGE], [.7, 3.4, WHITE]].forEach(function (e, i) { var a = i * 1.7, x = Math.cos(a) * .12, z = Math.sin(a) * .12; poly([[e[0] - x, 0, e[1] - z], [e[0] + z, 0, e[1] - x], [e[0] + x, 0, e[1] + z], [e[0] - z, 0, e[1] + x]], e[2], { line: .6 }); });
	}
	function pool(x, z, r, col) { var p = []; for (var i = 0; i < 22; i++) { var a = i / 22 * 6.283, q = r * (1 + .06 * Math.sin(i * 2.4)); p.push([x + Math.cos(a) * q, 0, z + Math.sin(a) * q]); } poly(p, null, { line: false, dots: col === PINK ? 'p' : col === LIME ? 'l' : 'o', da: .8 }); }
	function lamp(x, z, col, s) {
		var y = 2.15, a = cam([x, y, z]); if (a[2] < .4) return; line([x, CH, z], [x, y + .28, z], .8); var q = flat(a), r = F / a[2]; c.fillStyle = col; c.globalAlpha = .17; c.beginPath(); c.moveTo(q[0] - .24 * r, q[1]); c.lineTo(q[0] + .24 * r, q[1]); c.lineTo(q[0] + .95 * r, q[1] + 1.9 * r); c.lineTo(q[0] - .95 * r, q[1] + 1.9 * r); c.fill(); c.globalAlpha = 1;
		c.fillStyle = col; c.strokeStyle = K; c.lineWidth = thick(a[2]); c.beginPath(); c.moveTo(q[0] - .27 * r, q[1]); c.quadraticCurveTo(q[0] - .22 * r, q[1] - .26 * r, q[0] - .05 * r, q[1] - .3 * r); c.lineTo(q[0] + .05 * r, q[1] - .3 * r); c.quadraticCurveTo(q[0] + .22 * r, q[1] - .26 * r, q[0] + .27 * r, q[1]); c.closePath(); c.fill(); c.stroke(); c.fillStyle = WHITE; c.beginPath(); c.arc(q[0], q[1] + .02 * r, .09 * r, 0, 7); c.fill(); c.stroke();
	}
	function bar(s) {
		bild('regal', [BX - .02, 2.45, 8.7], [0, 0, -7.6], [0, -1.45, 0]); bild('neon', [BX - .03, 3.08, 5.7], [0, 0, -1.9], [0, -.62, 0]);
		figur('wirt', 6.1, .72, 4.9, 1.42, Math.sin(s * 2.1) * .02);
		var x = 4.75, y = 1.1, z0 = 1.4, z1 = 8.1; poly([[x, 0, z0], [x, y, z0], [x, y, z1], [x, 0, z1]], '#8E2A5A'); for (var i = 1; i < 9; i++) line([x, 0, z0 + (z1 - z0) * i / 9], [x, y - .1, z0 + (z1 - z0) * i / 9], .8); poly([[x, 0, z0], [x + .75, 0, z0], [x + .75, y, z0], [x, y, z0]], '#5B1240', { dots: 'k', da: .4 });
		['st-laut', 'st-fuchs', 'x47', 'st-kassette', 'st-stempel', 'x66', 'st-blitz', 'st-smiley'].forEach(function (n, k) { var im = I[n]; if (!im || !im.naturalWidth) return; var h = [.5, .55, .7, .5, .55, .5, .6, .55][k], w = h * im.naturalWidth / im.naturalHeight, z = 8.0 - k * .82; bild(n, [x - .01, .32 + h * .95 + (k % 3) * .06, z], [0, 0, -w], [0, -h, 0]); });
		poly([[x - .14, y, z0 - .1], [x - .14, y, z1], [x + .8, y, z1], [x + .8, y, z0 - .1]], ORANGE); poly([[x - .14, y, z0 - .1], [x - .14, y, z1], [x - .14, y - .1, z1], [x - .14, y - .1, z0 - .1]], '#C94A0C'); poly([[x - .14, y, z0 - .1], [x + .8, y, z0 - .1], [x + .8, y - .1, z0 - .1], [x - .14, y - .1, z0 - .1]], '#C94A0C');
		[[2.2, LIME], [3.5, PINK], [5.6, WHITE], [6.9, LIME], [7.5, ORANGE]].forEach(function (e, i) { stick([x + .25, y, e[0]], [x + .25, y + .2, e[0]], .085, e[1]); });
		[[5, 7.2, LIME], [5, 4.9, ORANGE], [5, 2.6, PINK]].forEach(function (e) { lamp(e[0], e[1], e[2]); });
		[['gast-4', 4.1, 7.5, 1.72], ['gast-3', 4.15, 6.1, 1.75], ['gast-2', 4.12, 3.95, 1.72], ['gast-1', 4.12, 2.75, 1.95]].forEach(function (g, i) { figur(g[0], g[1], 0, g[2], g[3], Math.sin(s * 2.6 + i * 1.7) * .018); });
		for (i = 0; i < 26; i++) { var u = i / 25, b = cam([.4 + 6.4 * u, 2.95 - .5 * Math.sin((u * 3 % 1) * Math.PI), 8.6 - Math.sin(u * 3.14) * .8]); if (b[2] < .3) continue; b = flat(b); c.fillStyle = [LIME, PINK, ORANGE, WHITE][i % 4]; c.strokeStyle = K; c.lineWidth = Math.max(1.2, thick(b[2]) * .6); c.beginPath(); c.arc(b[0], b[1], F * .055 / b[2], 0, 7); c.fill(); c.stroke(); }
	}
	/* a bulb over the stairs */
	function birne() { var a = cam([.75, .62, 9.3]); if (a[2] < .4) return; line([.75, CH, 9.3], [.75, .75, 9.3], .8); a = flat(a); var r = F / a[2]; c.fillStyle = '#FFE9A8'; c.strokeStyle = K; c.lineWidth = thick(a[2]); for (var i = 0; i < 10; i++) { var w = i / 10 * 6.283 + (tick % 2) * .16; c.beginPath(); c.moveTo(a[0] + Math.cos(w) * .19 * r, a[1] + Math.sin(w) * .19 * r); c.lineTo(a[0] + Math.cos(w) * .29 * r, a[1] + Math.sin(w) * .29 * r); c.strokeStyle = '#FFE9A8'; c.stroke(); } c.strokeStyle = K; c.beginPath(); c.arc(a[0], a[1], .12 * r, 0, 7); c.fill(); c.stroke(); }

	var me = { bereit: false }, wait = 0, EN = (document.documentElement.lang || '').indexOf('en') === 0;
	['x44', 'x29', 'x20', 'x62', 'x39', 'x41', 'x16', 'x53', 'x43', 'x34', 'wc/bombe-1', 'wc/bombe-2', 'x47', 'x66', 'st-laut', 'st-loud', 'st-smiley', 'st-blitz', 'st-fuchs', 'st-stempel', 'st-kassette', 'st-tinte', 'st-dose', 'st-monat', 'keller/s-keller', 'keller/s-runter', 'keller/s-krone', 'keller/schild', 'keller/neon', 'keller/regal', 'keller/wirt', 'keller/gast-1', 'keller/gast-2', 'keller/gast-3', 'keller/gast-4'].forEach(function (n) { var i = I[n.replace(/^(keller|wc)\//, '')] = new Image(); if (EN && /s-(keller|runter)$/.test(n)) n += '-en'; wait++; i.onload = i.onerror = function () { me.neu = true; if (!--wait) me.bereit = true; }; i.src = P + n + '.webp'; });
	me.masse = function (w, h) { W = cv.width = Math.round(w); H = cv.height = Math.round(h); F = Math.max(W * .5, H * .55); dots(); };
	me.male = function (t, tk, s) {
		var v = way(t), i; tick = tk % 4; no = 0; me.neu = false; ex = v[0]; ey = v[1] + (t < .98 ? Math.sin(t * 74) * .018 : 0); ez = v[2]; var a = v[3] * Math.PI / 180, b = v[4] * Math.PI / 180; sy = Math.sin(a); cy = Math.cos(a); sp = Math.sin(b); cp = Math.cos(b);
		c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.lineCap = c.lineJoin = 'round'; c.fillStyle = '#1D0F28'; c.fillRect(0, 0, W, H); walls();
		if (ey > .02) { pitWalls(); flight2(); landing(); flight1(); railDown1(); floor(); bar(s); birne(); railTop(); }
		else { bar(s); railTop(); birne(); slab(); pitWalls(); hole(); flight2(); landing(); railDown2(); }
	};
	return me;
};
