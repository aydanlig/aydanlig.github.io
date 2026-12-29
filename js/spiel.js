/* spiel.js – punk page, "Game Dev": Aydan's comic character (purple hair, fox ears) as a 3D model. She sits at the computer and models her own head.
   Everything is built here from simple shapes and drawn with WebGL, no 3D library, no video. Drag = turn. No WebGL = picture (img/punk/spiel-figur.webp).
   World: y is up, 1 is about one metre, she looks along +x, the camera stands at +z. */
(function () {
	var cv = document.querySelector('[data-3d]'); if (!cv) return; var view = cv.parentNode, root = document.documentElement;
	var gl = cv.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: false, preserveDrawingBuffer: /[?&]foto/.test(location.search) }); if (!gl) { view.classList.add('no3d'); return; }
	var EN = root.lang === 'en', reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
	function still() { return reduce || root.classList.contains('calm'); } function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; } function ease(t) { return t * t * (3 - 2 * t); }

	/* ---------- numbers ---------- */
	function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; } function add(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; } function mul(a, k) { return [a[0] * k, a[1] * k, a[2] * k]; }
	function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; } function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; } function norm(a) { var l = Math.sqrt(dot(a, a)) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
	function M(a, b) { var o = new Float32Array(16); for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; }
	function T(x, y, z) { return new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]); } function Sc(x, y, z) { return new Float32Array([x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1]); }
	function RY(a) { var c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]); } function RZ(a) { var c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); } function RX(a) { var c = Math.cos(a), s = Math.sin(a); return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]); }
	function chain() { var m = arguments[0]; for (var i = 1; i < arguments.length; i++) m = M(m, arguments[i]); return m; } var ID = T(0, 0, 0);
	function between(a, b, r) { var y = sub(b, a), l = Math.sqrt(dot(y, y)), v = norm(y), x = norm(cross(v, Math.abs(v[1]) > .9 ? [0, 0, 1] : [0, 1, 0])), z = cross(x, v); return new Float32Array([x[0] * r, x[1] * r, x[2] * r, 0, v[0] * l, v[1] * l, v[2] * l, 0, z[0] * r, z[1] * r, z[2] * r, 0, a[0], a[1], a[2], 1]); }

	/* ---------- shapes: {p: points, f: faces, c: colour} ---------- */
	function hex(h) { return [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255]; }
	var LILA = hex('#A020FF'), LILA2 = hex('#6A0FC0'), HAUT = hex('#FFF4EC'), K = hex('#17131F'), HOSE = hex('#3B2A66'), TURM = hex('#2C3152'), O = hex('#FF6B1A'), P = hex('#FF2D95'), L = hex('#B8FF1F'), GRAU = hex('#4A4F6E'), HELL = hex('#C9CDE6'), HOLZ = hex('#E9E3D2');
	function box(x, y, z, w, h, d, c, t) { t = t || 1; var a = w / 2, b = h / 2, e = d / 2; return { c: c, p: [[-a, -b, -e], [a, -b, -e], [a, -b, e], [-a, -b, e], [-a * t, b, -e * t], [a * t, b, -e * t], [a * t, b, e * t], [-a * t, b, e * t]].map(function (q) { return [q[0] + x, q[1] + y, q[2] + z]; }), f: [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]] }; }
	function turnShape(prof, n, c, x, y, z, sx, sz) { var p = [], f = []; prof.forEach(function (q) { for (var i = 0; i < n; i++) { var a = 2 * Math.PI * i / n; p.push([x + Math.cos(a) * q[0] * (sx || 1), y + q[1], z + Math.sin(a) * q[0] * (sz || 1)]); } }); for (var r = 0; r < prof.length - 1; r++) for (var i = 0; i < n; i++) { var j = (i + 1) % n; f.push([r * n + i, r * n + j, (r + 1) * n + j, (r + 1) * n + i]); } var cap = function (r) { var q = []; for (var i = 0; i < n; i++) q.push(r * n + i); return q; }; if (prof[0][0] > .001) f.push(cap(0)); if (prof[prof.length - 1][0] > .001) f.push(cap(prof.length - 1)); return { p: p, f: f, c: c }; }
	function ball(x, y, z, rx, ry, rz, c, n, m) { n = n || 10; m = m || 7; var pr = []; for (var i = 0; i <= m; i++) { var a = Math.PI * i / m; pr.push([Math.sin(a), -Math.cos(a) * ry]); } return turnShape(pr, n, c, x, y, z, rx, rz); }
	function lock(a, b, w, t, c, bend) { var d = norm(sub(b, a)), s = norm(cross(d, Math.abs(d[1]) > .95 ? [1, 0, 0] : [0, 1, 0])), u = cross(s, d), p = [], f = [], W = [.75, 1.08, .78, .02]; [0, .32, .7, 1].forEach(function (k, i) { var q = add(add(a, mul(sub(b, a), k)), mul(bend || [0, 0, 0], Math.sin(k * Math.PI))); [[1, 0], [0, 1], [-1, 0], [0, -1]].forEach(function (e) { p.push(add(q, add(mul(s, e[0] * w * W[i]), mul(u, e[1] * t * W[i])))); }); }); for (var r = 0; r < 3; r++) for (var i = 0; i < 4; i++) f.push([r * 4 + i, r * 4 + (i + 1) % 4, r * 4 + 4 + (i + 1) % 4, r * 4 + 4 + i]); f.push([0, 1, 2, 3]); return { p: p, f: f, c: c }; }

	/* parts -> triangles: position, flat normal, round normal (for the outline), colour */
	function bake(parts) {
		var out = [], edges = [], fills = [];
		parts.forEach(function (o) {
			var mid = o.p.reduce(add, [0, 0, 0]); mid = mul(mid, 1 / o.p.length); var rn = o.p.map(function () { return [0, 0, 0]; }), fs = o.f.map(function (f) {
				var n = [0, 0, 0], q = [0, 0, 0]; f.forEach(function (i, k) { var a = o.p[i], b = o.p[f[(k + 1) % f.length]]; n = add(n, cross(a, b)); q = add(q, a); }); n = norm(n); q = mul(q, 1 / f.length);
				if (dot(n, sub(q, mid)) < 0) { f = f.slice().reverse(); n = mul(n, -1); } f.forEach(function (i) { rn[i] = add(rn[i], n); }); return { f: f, n: n, q: q };
			}); rn = rn.map(norm);
			fs.forEach(function (x) { for (var k = 1; k < x.f.length - 1; k++) { var tri = []; [x.f[0], x.f[k], x.f[k + 1]].forEach(function (i) { tri.push.apply(tri, o.p[i].concat(x.n, rn[i], o.c)); }); fills.push([x.q[1], tri]); } x.f.forEach(function (i, k) { edges.push([x.q[1], o.p[i], o.p[x.f[(k + 1) % x.f.length]], x.q]); }); });
		});
		fills.forEach(function (t) { out.push.apply(out, t[1]); }); return { d: new Float32Array(out), fills: fills, edges: edges, n: out.length / 12 };
	}

	/* ---------- her ---------- */
	function kopf() {
		var h = [ball(0, 0, 0, .335, .36, .335, HAUT, 14, 9), ball(-.055, .075, 0, .395, .385, .405, LILA, 12, 8)];
		h[1].p = h[1].p.map(function (q) { var f = q[0] > .1 && q[1] < .24 ? 1 : 0; return f ? [.1 + (q[0] - .1) * .12, q[1], q[2] * 1.02] : q; });   // open at the face
		[1, -1].forEach(function (s) {
			h.push(lock([-.02, .3, .2 * s], [-.06, .74, .375 * s], .15, .11, LILA, [0, 0, .02 * s])); h.push(lock([.035, .36, .23 * s], [-.005, .63, .345 * s], .075, .05, P));                       // ears
			h.push(lock([.1, .12, .345 * s], [.05, -.6, .54 * s], .12, .075, LILA, [.05, 0, .06 * s])); h.push(lock([-.08, .02, .36 * s], [-.2, -.66, .62 * s], .16, .09, LILA2, [0, 0, .07 * s]));   // sides, turned out at the tips
			h.push(lock([-.24, .04, .24 * s], [-.46, -.68, .34 * s], .17, .1, LILA, [-.07, 0, .03 * s]));
		});
		h.push(lock([-.32, .06, 0], [-.52, -.62, 0], .19, .11, LILA2, [-.08, 0, 0]));
		h.push(lock([.06, .42, .02], [.33, .075, .27], .15, .06, LILA, [.12, .06, .02])); h.push(lock([.06, .42, 0], [.375, .12, .08], .13, .055, LILA2, [.13, .06, 0])); h.push(lock([.06, .42, -.02], [.31, .02, -.28], .16, .06, LILA, [.13, .07, -.03]));   // fringe
		return h;
	}
	var KOPF = kopf(), parts = {}, B = {};
	parts.kopf = KOPF.concat([ball(.325, -.115, 0, .02, .011, .035, K, 6, 4)]);
	parts.augen = [ball(.312, 0, .115, .028, .056, .027, K, 8, 6), ball(.312, 0, -.115, .028, .056, .027, K, 8, 6)];
	parts.leib = [turnShape([[.17, .57], [.25, .62], [.262, .74], [.215, .95], [.185, 1.1], [.09, 1.19]], 12, O, 0, 0, 0, .88, 1.12), turnShape([[.07, 1.15], [.066, 1.32]], 8, HAUT, 0, 0, 0), turnShape([[.082, 1.215], [.082, 1.262]], 10, K, 0, 0, 0),
		lock([.205, .83, .13], [.2, .95, .065], .028, .02, L), lock([.2, .95, .065], [.21, .86, 0], .028, .02, L), lock([.21, .86, 0], [.2, .95, -.065], .028, .02, L), lock([.2, .95, -.065], [.205, .83, -.13], .028, .02, L)];
	[1, -1].forEach(function (s) { parts.leib.push(lock([.02, .665, .12 * s], [.5, .655, .15 * s], .1, .1, HOSE)); parts.leib.push(turnShape([[.065, .1], [.082, .62]], 8, HOSE, .44, 0, .15 * s)); parts.leib.push(box(.485, .055, .15 * s, .25, .11, .14, P, .86)); });
	parts.glied = [turnShape([[.8, 0], [1, .15], [.86, 1]], 8, O, 0, 0, 0)]; parts.unter = [turnShape([[1, 0], [.72, 1]], 8, HAUT, 0, 0, 0)]; parts.hand = [ball(0, 0, 0, .068, .05, .056, HAUT, 8, 6)];
	parts.zimmer = [turnShape([[.27, .47], [.29, .5], [.29, .55], [.25, .565]], 14, P, 0, 0, 0), turnShape([[.03, .08], [.03, .48]], 8, GRAU, 0, 0, 0), turnShape([[.26, .0], [.25, .05], [.05, .1]], 5, GRAU, 0, 0, 0),
		box(1.03, .84, 0, 1.12, .06, 1.75, HOLZ), box(.56, .41, -.8, .06, .82, .06, GRAU), box(1.5, .41, -.8, .06, .82, .06, GRAU), box(.56, .41, .8, .06, .82, .06, GRAU), box(1.5, .41, .8, .06, .82, .06, GRAU),
		turnShape([[.06, .87], [.062, .985]], 10, O, 1.12, 0, .7), box(1.12, .93, .785, .035, .07, .03, O), box(1.28, .32, .42, .5, .62, .24, TURM), box(1.025, .5, .42, .02, .03, .16, L), box(1.025, .42, .42, .02, .03, .16, P)];
	for (var kx = 0; kx < 4; kx++) for (var kz = 0; kz < 9; kz++) parts.zimmer.push(box(.6 + kx * .058, .897, -.27 + kz * .058, .046, .022, .046, (kx + kz * 3) % 11 === 0 ? P : (kx * 2 + kz) % 9 === 4 ? L : HELL, .82)); parts.zimmer.push(box(.687, .877, -.038, .27, .016, .56, K));
	parts.schirm = [box(.16, .3, 0, .3, .5, .52, HELL, 1), box(.34, .3, 0, .12, .36, .38, HELL, 1), box(.16, .02, 0, .3, .05, .34, GRAU), turnShape([[.06, 0], [.06, .08]], 8, GRAU, .16, 0, 0), box(.004, .315, 0, .014, .4, .46, K), box(-.006, .085, .19, .012, .02, .03, P)];
	parts.maus = [ball(0, 0, 0, .06, .032, .042, HELL, 8, 6)];
	// the model that is being built: her own head
	var modell = bake(KOPF); modell.edges.sort(function (a, b) { return a[0] - b[0]; }); modell.fills.sort(function (a, b) { return a[0] - b[0]; });
	var seen = {}, ED = modell.edges.filter(function (e) { var k = [e[1], e[2]].map(function (q) { return q.map(function (v) { return v.toFixed(3); }).join(); }).sort().join('|'); return seen[k] ? false : (seen[k] = 1); });

	/* ---------- WebGL ---------- */
	function prog(vs, fs) { var p = gl.createProgram(); [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(function (s) { var x = gl.createShader(s[0]); gl.shaderSource(x, s[1]); gl.compileShader(x); gl.attachShader(p, x); }); gl.linkProgram(p); var o = { p: p }; ['M', 'V', 'o', 'c', 'glow', 'al'].forEach(function (n) { o[n] = gl.getUniformLocation(p, n); }); return o; }
	var A = prog('attribute vec3 p,n,s,k;uniform mat4 M,V;uniform mediump float o;varying vec3 vn,vp,vk;void main(){vec4 w=M*vec4(p,1.);vec3 r=normalize((M*vec4(s,0.)).xyz);w.xyz+=r*o;vp=w.xyz;vn=(M*vec4(n,0.)).xyz;vk=k;gl_Position=V*w;}',
		'precision mediump float;uniform float o,al;uniform vec4 c;uniform vec3 glow;varying vec3 vn,vp,vk;void main(){if(o>0.){gl_FragColor=c;return;}vec3 N=normalize(vn);float d=dot(N,normalize(vec3(-.1,.75,.62)));float t=d>.5?1.:d>.05?.8:.56;vec3 q=glow-vp;float g=max(dot(N,normalize(q)),0.)/(1.+3.2*dot(q,q));vec3 k=vk*t+vec3(.55,1.,.15)*smoothstep(.12,.16,g)*.2;float rim=max(dot(N,normalize(vec3(-.8,.2,-.7))),0.);k+=vec3(1.,.18,.58)*step(.55,rim)*.35;gl_FragColor=vec4(k,al);}');
	var LN = prog('attribute vec3 p;uniform mat4 M,V;varying vec2 f;void main(){vec4 w=M*vec4(p,1.);f=w.xz-vec2(.5,0.);gl_Position=V*w;gl_PointSize=5.;}', 'precision mediump float;uniform vec4 c;uniform float o;varying vec2 f;void main(){gl_FragColor=vec4(c.rgb,c.a*(o>0.?clamp(1.25-length(f)/o,0.,1.):1.));}');
	var TX = prog('attribute vec3 p,n;uniform mat4 M,V;varying vec2 u;void main(){u=n.xy;gl_Position=V*M*vec4(p,1.);}', 'precision mediump float;uniform sampler2D c;varying vec2 u;void main(){gl_FragColor=texture2D(c,u);}');
	function buf(d) { var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); return b; }
	Object.keys(parts).forEach(function (k) { var m = bake(parts[k]); B[k] = { b: buf(m.d), n: m.n }; });
	var fd = []; modell.fills.forEach(function (t) { fd.push.apply(fd, t[1]); }); B.modell = { b: buf(new Float32Array(fd)), n: fd.length / 12 };
	var ld = []; ED.forEach(function (e) { ld.push.apply(ld, e[1].concat(e[2])); }); var LB = { b: buf(new Float32Array(ld)), n: ld.length / 3 };
	var gd = []; for (var i = -14; i <= 14; i++) gd.push(i * .4, 0, -5.6, i * .4, 0, 5.6, -5.6, 0, i * .4, 5.6, 0, i * .4); var GB = { b: buf(new Float32Array(gd)), n: gd.length / 3 };
	var QB = buf(new Float32Array([-.0045, .135, -.205, 0, 1, 0, -.0045, .135, .205, 1, 1, 0, -.0045, .495, -.205, 0, 0, 0, -.0045, .495, .205, 1, 0, 0]));
	function attr(p, n, size, stride, off) { var l = gl.getAttribLocation(p.p, n); if (l < 0) return; gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, gl.FLOAT, false, stride * 4, off * 4); }
	var scr = document.createElement('canvas'); scr.width = 256; scr.height = 224; var sx = scr.getContext('2d'), tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]].forEach(function (q) { gl.texParameteri(gl.TEXTURE_2D, q[0], q[1]); });

	var VP, SOLID = [];
	function solid(k, m, line, al, upto) { SOLID.push([k, m, line == null ? .012 : line, al || 1, upto]); }
	function flush() {
		gl.useProgram(A.p); gl.uniformMatrix4fv(A.V, false, VP); gl.uniform3f(A.glow, .95, 1.25, .1); gl.enable(gl.CULL_FACE);
		SOLID.forEach(function (s) {
			var b = B[s[0]], n = s[4] == null ? b.n : Math.floor(b.n * s[4] / 3) * 3; if (!n) return; gl.bindBuffer(gl.ARRAY_BUFFER, b.b); attr(A, 'p', 3, 12, 0); attr(A, 'n', 3, 12, 3); attr(A, 's', 3, 12, 6); attr(A, 'k', 3, 12, 9); gl.uniformMatrix4fv(A.M, false, s[1]); gl.uniform1f(A.al, s[3]);
			if (s[2] > 0) { gl.cullFace(gl.FRONT); gl.uniform1f(A.o, s[2]); gl.uniform4f(A.c, .03, .02, .06, 1); gl.drawArrays(gl.TRIANGLES, 0, n); } gl.cullFace(gl.BACK); gl.uniform1f(A.o, 0); gl.drawArrays(gl.TRIANGLES, 0, n);
		}); SOLID = [];
	}
	function lines(b, m, col, n, fog, mode) { gl.useProgram(LN.p); gl.uniformMatrix4fv(LN.V, false, VP); gl.uniformMatrix4fv(LN.M, false, m); gl.uniform4fv(LN.c, col); gl.uniform1f(LN.o, fog || 0); gl.bindBuffer(gl.ARRAY_BUFFER, b.b); attr(LN, 'p', 3, 3, 0); gl.drawArrays(mode || gl.LINES, 0, n == null ? b.n : n); }

	/* ---------- one picture ---------- */
	var turn = 0, spin = 0, stat = document.querySelector('[data-stat]'), W = 0, H = 0, LOOP = 15;
	function arm(S, hand, s) { var d = sub(hand, S), l = Math.min(.62, Math.sqrt(dot(d, d))), a = .33, b = .33, x = (a * a - b * b + l * l) / (2 * l), h = Math.sqrt(Math.max(.0004, a * a - x * x)), v = norm(d), down = norm(sub([-.25, -1, .55 * s], mul(v, dot([-.25, -1, .55 * s], v)))), e = add(add(S, mul(v, x)), mul(down, h)); solid('glied', between(S, e, .078)); solid('unter', between(e, hand, .055)); solid('hand', T(hand[0], hand[1], hand[2])); }
	function picture(t) {
		var q = (t % LOOP) / LOOP, build = clamp(q / .5), fill = clamp((q - .5) / .16), away = clamp((q - .94) / .06), asp = W / H;
		// camera: slow swing + what the visitor drags. Narrow windows: further away
		var az = turn + (still() ? .24 : Math.sin(t * .27) * .3 + .2), el = .2 + Math.sin(t * .19) * .03, dist = Math.max(6, 6 * .84 / Math.min(asp, .84)), C = [.5, 1.33, 0], e = [C[0] + Math.sin(az) * Math.cos(el) * dist, C[1] + Math.sin(el) * dist, C[2] + Math.cos(az) * Math.cos(el) * dist];
		var f = norm(sub(C, e)), r = norm(cross(f, [0, 1, 0])), u = cross(r, f), F = 1 / Math.tan(.27), n = .1, fr = 40; VP = M(new Float32Array([F / asp, 0, 0, 0, 0, F, 0, 0, 0, 0, (fr + n) / (n - fr), -1, 0, 0, 2 * fr * n / (n - fr), 0]), new Float32Array([r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -dot(r, e), -dot(u, e), dot(f, e), 1]));
		gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
		gl.depthMask(false); lines(GB, ID, [1, .18, .58, .6], null, 5.2); gl.depthMask(true);
		// room
		solid('zimmer', ID); var sm = chain(T(1.02, .87, -.42), RY(.92)); solid('schirm', sm);
		// she works: mouse right, keys left, nods to the music
		var work = build < 1 ? 1 : .25, mx = Math.sin(t * 2.3) * .05 * work + Math.sin(t * 5.1) * .014 * work, mz = Math.cos(t * 1.7) * .06 * work, maus = [.7 + mx, .9, .5 + mz]; solid('maus', T(maus[0], maus[1], maus[2]));
		var nod = Math.sin(t * 4.2), breath = Math.sin(t * 1.4) * .008; solid('leib', T(0, breath, 0));
		var tap = Math.max(0, Math.sin(t * 13)) * .035 * (Math.sin(t * .9) > -.3 ? work : 0);
		arm([.02, 1.07 + breath, .2], [maus[0] - .03, maus[1] + .045, maus[2]], 1); arm([.02, 1.07 + breath, -.2], [.66 + Math.sin(t * 3.1) * .03 * work, .945 + tap, -.1 + Math.sin(t * 1.3) * .08 * work], -1);
		var look = ease(clamp((Math.sin(t * .55) - .2) * 3)), up = ease(clamp((q - .52) * 9)) * (1 - away), hy = -.42 + look * .3 - up * .28, hm = chain(T(.015, 1.6 + breath + nod * .012, 0), RY(hy), RZ(.02 + up * .2 + nod * .028 - .05 * (1 - up)), RX(Math.sin(t * .8) * .05)); solid('kopf', hm);
		var bl = (t % 3.4) > 3.26 ? .12 : 1; solid('augen', M(hm, Sc(1, bl, 1)), 0);
		// the model over the desk
		spin = t * .75; var pop = ease(away), hs = .92 * (1 - pop) * (1 + Math.sin(clamp((q - .6) / .08) * Math.PI) * .1), mm = chain(T(1.02, 2.02 + Math.sin(t * 1.1) * .03, .12), RY(spin), Sc(hs, hs, hs)); if (fill > 0 && hs > .02) solid('modell', mm, .012 * clamp(fill * 3), 1, fill);
		flush();
		gl.disable(gl.CULL_FACE); gl.useProgram(TX.p); gl.uniformMatrix4fv(TX.V, false, VP); gl.uniformMatrix4fv(TX.M, false, sm); gl.bindBuffer(gl.ARRAY_BUFFER, QB); attr(TX, 'p', 3, 6, 0); attr(TX, 'n', 3, 6, 3); gl.bindTexture(gl.TEXTURE_2D, tex); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
		var cnt = Math.floor(ED.length * build); if (hs > .02) { lines(LB, mm, [.72, 1, .12, fill >= 1 ? .16 : .95], cnt * 2); if (fill < .5) { gl.depthMask(false); lines(LB, mm, [.72, 1, .12, .9], cnt * 2, 0, gl.POINTS); gl.depthMask(true); } if (build < 1 && cnt > 4) { gl.disable(gl.DEPTH_TEST); gl.useProgram(LN.p); gl.uniform4f(LN.c, 1, .42, .1, 1); gl.lineWidth(1); gl.drawArrays(gl.LINES, cnt * 2 - 8, 8); gl.enable(gl.DEPTH_TEST); } }
		return { q: q, build: build, fill: fill, cnt: cnt };
	}
	function screen(i, t) {   // what is on her monitor
		sx.fillStyle = '#0B0E1B'; sx.fillRect(0, 0, 256, 224); sx.fillStyle = '#FF2D95'; sx.fillRect(0, 0, 256, 16); sx.fillStyle = '#171C36'; sx.fillRect(196, 16, 60, 208); sx.fillStyle = '#B8FF1F'; for (var k = 0; k < 7; k++) sx.fillRect(203, 26 + k * 15, 22 + (k * 37) % 26, 6);
		sx.strokeStyle = i.fill > .6 ? '#C04DFF' : '#B8FF1F'; sx.lineWidth = 1.3; sx.beginPath(); var c = Math.cos(t * .75), s = Math.sin(t * .75); for (k = 0; k < i.cnt; k += 1) { var a = ED[k][1], b = ED[k][2]; sx.moveTo(98 + (a[2] * c + a[0] * s) * 118, 118 - a[1] * 118); sx.lineTo(98 + (b[2] * c + b[0] * s) * 118, 118 - b[1] * 118); } sx.stroke(); if (i.build < 1 && i.cnt) { a = ED[i.cnt - 1][2]; sx.fillStyle = '#FF6B1A'; sx.fillRect(94 + (a[2] * c + a[0] * s) * 118, 114 - a[1] * 118, 8, 8); }
		gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, scr);
	}
	function size() { var d = Math.min(1.6, devicePixelRatio || 1); W = view.clientWidth; H = view.clientHeight; if (cv.width !== Math.round(W * d) || cv.height !== Math.round(H * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); } }

	/* ---------- run only while it is on the screen ---------- */
	var on = false, clock = 0, last = 0, n = 0, info = { cnt: 0, build: 0, fill: 0 };
	function show() { size(); if (n % 3 === 0 || still()) screen(info, clock); n++; info = picture(clock); if (stat && n % 4 === 1) stat.textContent = (EN ? 'Edges   ' : 'Kanten  ') + String(info.cnt).padStart(4) + ' / ' + ED.length + '\n' + (EN ? 'Model   ' : 'Modell  ') + (info.fill > 0 ? (EN ? 'done' : 'fertig') : (EN ? 'building' : 'im Bau')); }
	function frame(t) { if (!on) { last = 0; return; } requestAnimationFrame(frame); if (still()) { if (last !== -1) { clock = LOOP * .72; info = picture(clock); show(); last = -1; } return; } if (last < 0) last = 0; clock += Math.min(.05, (t - (last || t)) / 1000); last = t; show(); }
	new IntersectionObserver(function (e) { var w = on; on = e[e.length - 1].isIntersecting; if (on && !w) { size(); requestAnimationFrame(frame); } }, { rootMargin: '10% 0px' }).observe(view);
	var g = null; cv.addEventListener('pointerdown', function (e) { g = { x: e.clientX, a: turn }; cv.setPointerCapture(e.pointerId); }); cv.addEventListener('pointermove', function (e) { if (!g) return; turn = g.a - (e.clientX - g.x) * .008; if (still()) { last = 0; } }); ['pointerup', 'pointercancel'].forEach(function (k) { cv.addEventListener(k, function () { g = null; }); });
	addEventListener('ruhe', function () { last = 0; }); addEventListener('resize', function () { if (still()) last = 0; });
	cv.addEventListener('webglcontextlost', function () { on = false; view.classList.add('no3d'); });
	window.SPIEL = { at: function (t) { clock = t; n = 0; info = picture(t); show(); } };   // used to take the still picture
})();
