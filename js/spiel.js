/* spiel.js – punk page, "Game Dev": Aydan's comic character (purple hair, fox ears) as a 3D model. She sits at the computer and models her own head.
   Everything is built here from simple shapes and drawn with WebGL, no 3D library, no video. No WebGL = picture (img/punk/spiel-figur.webp).
   To play with: she looks at the mouse · poke her, she answers · pull the ears, they spring back · click the monitor or the cup · your keys type on her screen ·
   buttons [data-tu]: pogo, guitar (keys 1–8 or a click on the strings, sound only then), throw the desk, blow her up, render styles (comic, wire, PS1, ink, heat, VHS). Drag the empty space = turn.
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
	var OHR = [[KOPF[2], KOPF[3]], [KOPF[7], KOPF[8]]], WURZEL = [[-.02, .3, .2], [-.02, .3, -.2]], SPITZE = [[-.06, .74, .375], [-.06, .74, -.375]];
	parts.ohr0 = OHR[0]; parts.ohr1 = OHR[1]; parts.kopf = KOPF.filter(function (k, i) { return i !== 2 && i !== 3 && i !== 7 && i !== 8; }).concat([ball(.325, -.115, 0, .02, .011, .035, K, 6, 4)]);
	parts.augen = [ball(.312, 0, .115, .028, .056, .027, K, 8, 6), ball(.312, 0, -.115, .028, .056, .027, K, 8, 6)];
	parts.leib = [turnShape([[.17, .57], [.25, .62], [.262, .74], [.215, .95], [.185, 1.1], [.09, 1.19]], 12, O, 0, 0, 0, .88, 1.12), turnShape([[.07, 1.15], [.066, 1.32]], 8, HAUT, 0, 0, 0), turnShape([[.082, 1.215], [.082, 1.262]], 10, K, 0, 0, 0),
		lock([.205, .83, .13], [.2, .95, .065], .028, .02, L), lock([.2, .95, .065], [.21, .86, 0], .028, .02, L), lock([.21, .86, 0], [.2, .95, -.065], .028, .02, L), lock([.2, .95, -.065], [.205, .83, -.13], .028, .02, L)];
	[1, -1].forEach(function (s) { parts.leib.push(lock([.02, .665, .12 * s], [.5, .655, .15 * s], .1, .1, HOSE)); parts.leib.push(turnShape([[.065, .1], [.082, .62]], 8, HOSE, .44, 0, .15 * s)); parts.leib.push(box(.485, .055, .15 * s, .25, .11, .14, P, .86)); });
	parts.glied = [turnShape([[.8, 0], [1, .15], [.86, 1]], 8, O, 0, 0, 0)]; parts.unter = [turnShape([[1, 0], [.72, 1]], 8, HAUT, 0, 0, 0)]; parts.hand = [ball(0, 0, 0, .068, .05, .056, HAUT, 8, 6)];
	parts.stuhl = [turnShape([[.27, .47], [.29, .5], [.29, .55], [.25, .565]], 14, P, 0, 0, 0), turnShape([[.03, .08], [.03, .48]], 8, GRAU, 0, 0, 0), turnShape([[.26, .0], [.25, .05], [.05, .1]], 5, GRAU, 0, 0, 0)];
	parts.zimmer = [box(1.03, .84, 0, 1.12, .06, 1.75, HOLZ), box(.56, .41, -.8, .06, .82, .06, GRAU), box(1.5, .41, -.8, .06, .82, .06, GRAU), box(.56, .41, .8, .06, .82, .06, GRAU), box(1.5, .41, .8, .06, .82, .06, GRAU),
		box(1.28, .32, .42, .5, .62, .24, TURM), box(1.025, .5, .42, .02, .03, .16, L), box(1.025, .42, .42, .02, .03, .16, P)];
	for (var kx = 0; kx < 4; kx++) for (var kz = 0; kz < 9; kz++) parts.zimmer.push(box(.6 + kx * .058, .897, -.27 + kz * .058, .046, .022, .046, (kx + kz * 3) % 11 === 0 ? P : (kx * 2 + kz) % 9 === 4 ? L : HELL, .82)); parts.zimmer.push(box(.687, .877, -.038, .27, .016, .56, K));
	parts.tasse = [turnShape([[.06, 0], [.062, .115]], 10, O, 0, 0, 0), box(0, .06, .085, .035, .07, .03, O), turnShape([[.05, .1], [.05, .117]], 10, K, 0, 0, 0)];
	// the guitar: star body, neck along +z
	parts.gitarre = [0, 1, 2, 3, 4].map(function (i) { var a = i * 1.2566 + .35; return lock([0, 0, 0], [0, Math.sin(a) * .27, Math.cos(a) * .27], .12, .045, i % 2 ? P : hex('#FF5FAF')); }).concat([box(.0, .035, .42, .03, .05, .56, HOLZ), box(.0, .037, .73, .035, .09, .12, K), box(.035, .02, .1, .02, .03, .13, K), box(.038, .01, -.06, .02, .05, .03, L), box(.024, .035, .3, .004, .006, .8, L), box(.024, .048, .3, .004, .006, .8, HELL), box(.024, .022, .3, .004, .006, .8, HELL)]);
	parts.schirm = [box(.16, .3, 0, .3, .5, .52, HELL, 1), box(.34, .3, 0, .12, .36, .38, HELL, 1), box(.16, .02, 0, .3, .05, .34, GRAU), turnShape([[.06, 0], [.06, .08]], 8, GRAU, .16, 0, 0), box(.004, .315, 0, .014, .4, .46, K), box(-.006, .085, .19, .012, .02, .03, P)];
	parts.maus = [ball(0, 0, 0, .06, .032, .042, HELL, 8, 6)];
	// the model that is being built: her own head
	var modell = bake(KOPF); modell.edges.sort(function (a, b) { return a[0] - b[0]; }); modell.fills.sort(function (a, b) { return a[0] - b[0]; });
	var seen = {}, ED = modell.edges.filter(function (e) { var k = [e[1], e[2]].map(function (q) { return q.map(function (v) { return v.toFixed(3); }).join(); }).sort().join('|'); return seen[k] ? false : (seen[k] = 1); });

	/* ---------- WebGL ---------- */
	function prog(vs, fs) { var p = gl.createProgram(); [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(function (s) { var x = gl.createShader(s[0]); gl.shaderSource(x, s[1]); gl.compileShader(x); gl.attachShader(p, x); }); gl.linkProgram(p); var o = { p: p }; ['M', 'V', 'o', 'c', 'glow', 'al', 'boom', 'snap', 'm', 'R', 't'].forEach(function (n) { o[n] = gl.getUniformLocation(p, n); }); return o; }
	var A = prog('attribute vec3 p,n,s,k;uniform mat4 M,V;uniform mediump float o;uniform float boom,snap;varying vec3 vn,vp,vk;void main(){vec4 w=M*vec4(p,1.);vec3 r=normalize((M*vec4(s,0.)).xyz);w.xyz+=r*o;vn=(M*vec4(n,0.)).xyz;if(boom>0.){float h=fract(sin(dot(floor(n*9.),vec3(12.9,78.2,37.7)))*4375.5);w.xyz+=normalize(vn+vec3(0.,.35,0.))*boom*(.5+1.5*h);w.y=max(.02,w.y-boom*boom*.35*(1.-h));}vp=w.xyz;vk=k;gl_Position=V*w;if(snap>0.){gl_Position.xy=floor(gl_Position.xy/gl_Position.w*snap+.5)/snap*gl_Position.w;}}',
		'precision mediump float;uniform float o,al;uniform vec4 c;uniform vec3 glow;varying vec3 vn,vp,vk;void main(){if(o>0.){gl_FragColor=c;return;}vec3 N=normalize(vn);float d=dot(N,normalize(vec3(-.1,.75,.62)));float t=d>.5?1.:d>.05?.8:.56;vec3 q=glow-vp;float g=max(dot(N,normalize(q)),0.)/(1.+3.2*dot(q,q));vec3 k=vk*t+vec3(.55,1.,.15)*smoothstep(.12,.16,g)*.2;float rim=max(dot(N,normalize(vec3(-.8,.2,-.7))),0.);k+=vec3(1.,.18,.58)*step(.55,rim)*.35;gl_FragColor=vec4(k,al);}');
	var LN = prog('attribute vec3 p;uniform mat4 M,V;varying vec2 f;void main(){vec4 w=M*vec4(p,1.);f=w.xz-vec2(.5,0.);gl_Position=V*w;gl_PointSize=5.;}', 'precision mediump float;uniform vec4 c;uniform float o;varying vec2 f;void main(){gl_FragColor=vec4(c.rgb,c.a*(o>0.?clamp(1.25-length(f)/o,0.,1.):1.));}');
	var TX = prog('attribute vec3 p,n;uniform mat4 M,V;varying vec2 u;void main(){u=n.xy;gl_Position=V*M*vec4(p,1.);}', 'precision mediump float;uniform sampler2D c;varying vec2 u;void main(){gl_FragColor=texture2D(c,u);}');
	/* render styles: the scene goes into a picture first, then this shader changes it. 2 PS1, 3 ink, 4 heat camera, 5 VHS */
	var PP = prog('attribute vec2 p;varying vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0.,1.);}', 'precision highp float;uniform sampler2D c;uniform float m,t;uniform vec2 R;varying vec2 u;float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.54);}float L(vec2 q){vec4 a=texture2D(c,q);return mix(.10,dot(a.rgb,vec3(.3,.55,.15)),a.a);}' +
		'void main(){vec2 q=u;if(m<2.5){vec4 a=texture2D(c,q);vec2 g=mod(floor(u*R),4.);float d=mod(g.x*2.+g.y*3.+g.x*g.y,4.)/4.-.375;gl_FragColor=vec4(floor(a.rgb*9.+.5+d)/9.,a.a);return;}' +
		'if(m<3.5){vec2 e=1.4/R;float l=0.;vec4 a=texture2D(c,u);l=dot(a.rgb,vec3(.3,.55,.15));l=mix(1.,l*1.25,a.a);float x=abs(L(u+vec2(e.x,0.))-L(u-vec2(e.x,0.)))+abs(L(u+vec2(0.,e.y))-L(u-vec2(0.,e.y)));vec2 f=u*R/R.y*150.+vec2(h(floor(u*R/6.)),0.)*.5;float w=sin(f.x*1.7+f.y*1.7+sin(f.y*.35)*1.3)*.5+.5,v=sin(f.x*1.9-f.y*1.5)*.5+.5;float k=smoothstep(.05,.0,l-.62*w-.02)*step(l,.66);k=max(k,smoothstep(.05,0.,l-.34*v)*step(l,.36));k=max(k,smoothstep(.10,.26,x));k*=.82+.18*h(floor(u*R/2.));vec3 pa=vec3(.94,.92,.86)-.05*h(floor(u*R/3.));gl_FragColor=vec4(mix(pa,vec3(.05,.045,.07),k),1.);return;}' +
		'if(m<4.5){float l=L(u+(vec2(h(vec2(t,u.y)),0.)-.5)*.002);vec4 a=texture2D(c,u);l=clamp(l*1.15+a.a*.12,0.,1.);vec3 k=l<.25?mix(vec3(.02,0.,.16),vec3(.36,0.,.62),l*4.):l<.5?mix(vec3(.36,0.,.62),vec3(.95,.12,.32),l*4.-1.):l<.75?mix(vec3(.95,.12,.32),vec3(1.,.66,.05),l*4.-2.):mix(vec3(1.,.66,.05),vec3(1.,1.,.86),l*4.-3.);gl_FragColor=vec4(k,1.);return;}' +
		'float b=smoothstep(.06,0.,abs(fract(u.y-t*.13)-.5)),j=(h(vec2(floor(u.y*R.y/3.),floor(t*14.)))-.5)*(.003+b*.05);q.x+=j+sin(u.y*9.+t*2.)*.0016;vec4 a=texture2D(c,q),e=texture2D(c,q+vec2(.007,0.)),i=texture2D(c,q-vec2(.007,0.));vec3 k=vec3(e.r*e.a,a.g*a.a,i.b*i.a);k=mix(vec3(dot(k,vec3(.3,.6,.1))),k,1.45);k+=(h(u*R+t)-.5)*(.13+b*.5);k*=.86+.14*sin(u.y*R.y*1.6);gl_FragColor=vec4(k+vec3(.03,.02,.07),1.);}');
	var FB = null; function target(w, h) { if (FB && FB.w === w && FB.h === h) return FB; if (!FB) FB = { f: gl.createFramebuffer(), t: gl.createTexture(), d: gl.createRenderbuffer() }; FB.w = w; FB.h = h; gl.bindTexture(gl.TEXTURE_2D, FB.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, h < 300 ? gl.NEAREST : gl.LINEAR]].forEach(function (q) { gl.texParameteri(gl.TEXTURE_2D, q[0], q[1]); }); gl.bindFramebuffer(gl.FRAMEBUFFER, FB.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, FB.t, 0); gl.bindRenderbuffer(gl.RENDERBUFFER, FB.d); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, FB.d); return FB; }
	function buf(d) { var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); return b; }
	Object.keys(parts).forEach(function (k) { var m = bake(parts[k]); var e = []; m.edges.forEach(function (x) { e.push.apply(e, x[1].concat(x[2])); }); B[k] = { b: buf(m.d), n: m.n, e: buf(new Float32Array(e)), en: e.length / 3 }; });
	var fd = []; modell.fills.forEach(function (t) { fd.push.apply(fd, t[1]); }); B.modell = { b: buf(new Float32Array(fd)), n: fd.length / 12 };
	var ld = []; ED.forEach(function (e) { ld.push.apply(ld, e[1].concat(e[2])); }); var LB = { b: buf(new Float32Array(ld)), n: ld.length / 3 };
	var gd = []; for (var i = -14; i <= 14; i++) gd.push(i * .4, 0, -5.6, i * .4, 0, 5.6, -5.6, 0, i * .4, 5.6, 0, i * .4); var GB = { b: buf(new Float32Array(gd)), n: gd.length / 3 };
	var FS = buf(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]));
	var QB = buf(new Float32Array([-.0045, .135, -.205, 0, 1, 0, -.0045, .135, .205, 1, 1, 0, -.0045, .495, -.205, 0, 0, 0, -.0045, .495, .205, 1, 0, 0]));
	function attr(p, n, size, stride, off) { var l = gl.getAttribLocation(p.p, n); if (l < 0) return; gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, gl.FLOAT, false, stride * 4, off * 4); }
	var scr = document.createElement('canvas'); scr.width = 256; scr.height = 224; var sx = scr.getContext('2d'), tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]].forEach(function (q) { gl.texParameteri(gl.TEXTURE_2D, q[0], q[1]); });

	var VP, SOLID = [];
	function solid(k, m, line, al, upto) { SOLID.push([k, m, line == null ? .012 : line, al || 1, upto]); }
	function flush() {
		if (style === 1) { SOLID.forEach(function (s, i) { if (s[0] !== 'modell') { gl.useProgram(LN.p); gl.uniformMatrix4fv(LN.V, false, VP); gl.uniformMatrix4fv(LN.M, false, s[1]); var c = /kopf|ohr/.test(s[0]) ? [.78, .35, 1, .9] : /leib|glied|gitarre|unter|hand/.test(s[0]) ? [1, .45, .15, .9] : /augen/.test(s[0]) ? [1, 1, 1, 1] : [.45, .60, 1, .7]; gl.uniform4fv(LN.c, c); gl.uniform1f(LN.o, 0); gl.bindBuffer(gl.ARRAY_BUFFER, B[s[0]].e); attr(LN, 'p', 3, 3, 0); gl.drawArrays(gl.LINES, 0, B[s[0]].en); } }); SOLID = []; return; }
		gl.useProgram(A.p); gl.uniformMatrix4fv(A.V, false, VP); gl.uniform3f(A.glow, .95, 1.25, .1); gl.uniform1f(A.snap, style === 2 ? 110 : 0); gl.enable(gl.CULL_FACE);
		SOLID.forEach(function (s) {
			var b = B[s[0]], n = s[4] == null ? b.n : Math.floor(b.n * s[4] / 3) * 3; if (!n) return; gl.bindBuffer(gl.ARRAY_BUFFER, b.b); attr(A, 'p', 3, 12, 0); attr(A, 'n', 3, 12, 3); attr(A, 's', 3, 12, 6); attr(A, 'k', 3, 12, 9); gl.uniformMatrix4fv(A.M, false, s[1]); gl.uniform1f(A.al, s[3]); gl.uniform1f(A.boom, /kopf|ohr|augen|leib|glied|unter|hand|gitarre/.test(s[0]) ? boom : 0);
			if (s[2] > 0) { gl.cullFace(gl.FRONT); gl.uniform1f(A.o, s[2]); gl.uniform4f(A.c, .03, .02, .06, 1); gl.drawArrays(gl.TRIANGLES, 0, n); } gl.cullFace(gl.BACK); gl.uniform1f(A.o, 0); gl.drawArrays(gl.TRIANGLES, 0, n);
		}); SOLID = [];
	}
	function lines(b, m, col, n, fog, mode) { gl.useProgram(LN.p); gl.uniformMatrix4fv(LN.V, false, VP); gl.uniformMatrix4fv(LN.M, false, m); gl.uniform4fv(LN.c, col); gl.uniform1f(LN.o, fog || 0); gl.bindBuffer(gl.ARRAY_BUFFER, b.b); attr(LN, 'p', 3, 3, 0); gl.drawArrays(mode || gl.LINES, 0, n == null ? b.n : n); }

	/* ---------- playing with her ---------- */
	var style = 0, boom = 0, acts = {}, mouse = { x: 0, y: 0, da: 0 }, att = 0, POS = {}, ears = [0, 1].map(function () { return { d: [0, 0, 0], v: [0, 0, 0], held: null }; }), HM = ID, GR = 0, strum = 0, keys = '', keyT = -9, crashT = -99, tasseT = -99, squash = 0, squashV = 0, CAM = null;
	function since(k) { return acts[k] == null ? 99 : clock - acts[k]; }
	function pull(i) { var a = WURZEL[i], b = SPITZE[i], v = sub(b, a), d = ears[i].d, l = dot(v, v), m = new Float32Array(16); for (var c = 0; c < 3; c++) for (var r = 0; r < 3; r++) m[c * 4 + r] = (c === r ? 1 : 0) + d[r] * v[c] / l; m[15] = 1; return chain(T(a[0], a[1], a[2]), m, T(-a[0], -a[1], -a[2])); }   // the root stays, the tip goes with the finger
	function where(m, p) { var q = [0, 0, 0, 0], w = [0, 0, 0, 0]; for (var r = 0; r < 4; r++) q[r] = m[r] * p[0] + m[4 + r] * p[1] + m[8 + r] * p[2] + m[12 + r]; for (r = 0; r < 4; r++) w[r] = VP[r] * q[0] + VP[4 + r] * q[1] + VP[8 + r] * q[2] + VP[12 + r]; return [(w[0] / w[3] * .5 + .5) * W, (.5 - w[1] / w[3] * .5) * H, H / w[3] / Math.tan(.27) * .5]; }   // place in the window, pixels per metre
	function physics(dt) {
		ears.forEach(function (e) { if (e.held) return; for (var i = 0; i < 3; i++) { e.v[i] += (-e.d[i] * 330 - e.v[i] * 6.5) * dt; e.d[i] += e.v[i] * dt; } });
		squashV += (-squash * 420 - squashV * 9) * dt; squash += squashV * dt; att += ((mouse.da > 0 ? 1 : 0) - att) * Math.min(1, dt * 4); mouse.da -= dt; GR += ((acts.gitarre != null ? 1 : 0) - GR) * Math.min(1, dt * 7); strum = Math.max(0, strum - dt * 3.4);
		var b = since('puff'); boom = b < 3.4 ? (b < .5 ? ease(b / .5) * .9 : b < 2.1 ? .9 + (b - .5) * .06 : (1 - ease(clamp((b - 2.1) / 1.2))) * 1) : 0;
	}

	/* ---------- one picture ---------- */
	var turn = 0, spin = 0, stat = document.querySelector('[data-stat]'), W = 0, H = 0, LOOP = 15;
	function arm(S, hand, s, G) { var d = sub(hand, S), l = Math.min(.62, Math.sqrt(dot(d, d))), a = .33, b = .33, x = (a * a - b * b + l * l) / (2 * l), h = Math.sqrt(Math.max(.0004, a * a - x * x)), v = norm(d), down = norm(sub([-.25, -1, .55 * s], mul(v, dot([-.25, -1, .55 * s], v)))), e = add(add(S, mul(v, x)), mul(down, h)); solid('glied', M(G, between(S, e, .078))); solid('unter', M(G, between(e, hand, .055))); solid('hand', M(G, T(hand[0], hand[1], hand[2]))); }
	function picture(t) {
		var q = (t % LOOP) / LOOP, build = clamp(q / .5), fill = clamp((q - .5) / .16), away = clamp((q - .94) / .06), asp = W / H;
		// camera: slow swing + what the visitor drags. Narrow windows: further away
		var az = turn + (still() ? .24 : Math.sin(t * .27) * .3 + .2), el = .2 + Math.sin(t * .19) * .03, dist = Math.max(6, 6 * .84 / Math.min(asp, .84)), C = [.5, 1.33, 0], e = [C[0] + Math.sin(az) * Math.cos(el) * dist, C[1] + Math.sin(el) * dist, C[2] + Math.cos(az) * Math.cos(el) * dist];
		var f = norm(sub(C, e)), r = norm(cross(f, [0, 1, 0])), u = cross(r, f), F = 1 / Math.tan(.27), n = .1, fr = 40; VP = M(new Float32Array([F / asp, 0, 0, 0, 0, F, 0, 0, 0, 0, (fr + n) / (n - fr), -1, 0, 0, 2 * fr * n / (n - fr), 0]), new Float32Array([r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -dot(r, e), -dot(u, e), dot(f, e), 1]));
		CAM = { r: r, u: u }; var post = style > 1, FBO = post ? target(style === 2 ? Math.round(cv.width * 210 / cv.height) : cv.width, style === 2 ? 210 : cv.height) : null; gl.bindFramebuffer(gl.FRAMEBUFFER, post ? FBO.f : null);
		gl.viewport(0, 0, post ? FBO.w : cv.width, post ? FBO.h : cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
		gl.depthMask(false); lines(GB, ID, [1, .18, .58, .6], null, 5.2); gl.depthMask(true);
		// desk: stands, or flies away and comes back
		var fl = since('tisch'), fly = fl < 3.2 ? (fl < 1.1 ? fl / 1.1 : fl < 2 ? 1 : 1 - ease(clamp((fl - 2) / 1.2))) : 0, fa = fl < 2 ? ease(clamp(fl / 1.1)) : fly, DM = fly > 0 ? chain(T(1.55 + fa * .9, Math.sin(Math.min(1, fly) * Math.PI * (fl < 1.1 ? 1 : .0)) * 1.0 + (fl < 2 ? 0 : 0), fa * -.5), RZ(-fa * 3.05 * (fl < 2 ? 1 : fly)), T(-1.55, fa * -.86, 0)) : ID;
		solid('zimmer', DM); var sm = chain(DM, T(1.02, .87, -.42), RY(.92)); solid('schirm', sm); POS.schirm = where(sm, [.1, .3, 0]);
		var ta = clamp((clock - tasseT) / .7), tm = chain(DM, T(1.12, .87 + Math.sin(ta * Math.PI) * .55, .7), RZ(ta < 1 ? ta * 6.283 : 0)); solid('tasse', tm); POS.tasse = where(tm, [0, .06, 0]);
		// she works: mouse right, keys left, nods to the music
		var typing = clock - keyT < .5, busy = GR > .5 || fly > 0, work = busy ? 0 : build < 1 ? 1 : .25, mx = Math.sin(t * 2.3) * .05 * work + Math.sin(t * 5.1) * .014 * work, mz = Math.cos(t * 1.7) * .06 * work, maus = [.7 + mx, .9, .5 + mz]; solid('maus', M(DM, T(maus[0], maus[1], maus[2])));
		// pogo: she and the chair jump
		var po = since('pogo'), PO = po < 6 ? clamp(po * 3) * clamp((6 - po) * 2) : 0, hop = Math.abs(Math.sin(po * 7.2)) * .42 * PO, wild = Math.max(PO, GR * .8), beat = Math.sin(po < 6 ? po * 7.2 : t * 7.4);
		var nod = Math.sin(t * 4.2), breath = Math.sin(t * 1.4) * .008, G = chain(T(0, hop, 0), RY(-.95 * GR), RZ(-.05 * wild * beat), Sc(1 + squash * .25, 1 - squash * .5, 1 + squash * .25)); solid('stuhl', chain(T(0, hop, 0), RY(-.95 * GR))); solid('leib', M(G, T(0, breath, 0))); POS.leib = where(G, [.1, .9, 0]);
		var tap = Math.max(0, Math.sin(t * 13)) * .035 * (Math.sin(t * .9) > -.3 ? work : 0); if (typing) tap = Math.max(0, Math.sin((clock - keyT) * 12)) * .07; var pz = PO * (.5 + .1 * beat), up3 = function (a, b, k) { return add(a, mul(sub(b, a), k)); };
		var h1 = [maus[0] - .03, maus[1] + .045, maus[2]], h2 = [.66 + Math.sin(t * 3.1) * .03 * work, .945 + tap, -.1 + Math.sin(t * 1.3) * .08 * work]; if (typing) h1 = [.68, .945 + Math.max(0, -Math.sin((clock - keyT) * 12)) * .07, .08];
		var gm = [.33, .84, -.1], st = Math.sin(strum * 14) * .09 * strum; h1 = up3(h1, [.37, 1.07 + Math.sin(t * 1.9) * .02, .42 + Math.sin(t * 1.9) * .05], GR); h2 = up3(h2, [.40, .86 + st, -.10], GR); h1 = up3(h1, [.12, 1.62, .42], PO); h2 = up3(h2, [.12, 1.62, -.42], PO); if (fly > 0 && fl < 1.4) { var th = Math.sin(clamp(fl / .8) * Math.PI); h1 = up3(h1, [.42, 1.5, .3], th); h2 = up3(h2, [.42, 1.5, -.3], th); }
		arm([.02, 1.07 + breath, .2], h1, 1, G); arm([.02, 1.07 + breath, -.2], h2, -1, G);
		if (GR > .03) { var gk = GR * 1.18, gg = chain(G, T(gm[0], gm[1], gm[2]), RX(-.38), Sc(gk, gk, gk)); solid('gitarre', gg, .009); POS.gitarre = where(gg, [0, 0, 0]); } else POS.gitarre = null;
		// head: at the screen, or at you
		var look = ease(clamp((Math.sin(t * .55) - .2) * 3)), up = ease(clamp((q - .52) * 9)) * (1 - away), hy = -.42 + look * .3 - up * .28, A1 = att * (1 - .6 * PO), hz = .02 + up * .2 + nod * .028 - .05 * (1 - up); hy += (-1.12 + az * .75 + GR * .95 + mouse.x * .75 - hy) * A1; hz += (.02 - mouse.y * .42 - hz) * A1; hz -= wild * (beat * .32 + .08);
		var hm = HM = chain(G, T(.015, 1.6 + breath + nod * .012 - squash * .1, 0), RY(hy), RZ(hz), RX(Math.sin(t * .8) * .05 + ears[0].d[2] * .25 + ears[1].d[2] * .25), Sc(1 + squash * .35, 1 - squash * .45, 1 + squash * .35)); solid('kopf', hm); solid('ohr0', M(hm, pull(0))); solid('ohr1', M(hm, pull(1))); POS.kopf = where(hm, [0, 0, 0]);
		[0, 1].forEach(function (i) { POS['ohr' + i] = where(hm, add(SPITZE[i], ears[i].d)); POS['mitte' + i] = where(hm, add(mul(add(SPITZE[i], WURZEL[i]), .5), mul(ears[i].d, .5))); });
		var bl = (t % 3.4) > 3.26 || squash > .12 ? .12 : 1; solid('augen', chain(hm, T(0, mouse.y * -.03 * A1, mouse.x * -.03 * A1), Sc(1, bl, 1)), 0);
		// the model over the desk
		spin = t * .75; var pop = ease(away), hs = .92 * (1 - pop) * (1 + Math.sin(clamp((q - .6) / .08) * Math.PI) * .1) * (1 - Math.min(1, fly * 2)), mm = chain(T(1.02, 2.02 + Math.sin(t * 1.1) * .03, .12), RY(spin), Sc(hs, hs, hs)); if (fill > 0 && hs > .02) solid('modell', mm, .012 * clamp(fill * 3), 1, fill);
		flush();
		gl.disable(gl.CULL_FACE); gl.useProgram(TX.p); gl.uniformMatrix4fv(TX.V, false, VP); gl.uniformMatrix4fv(TX.M, false, sm); gl.bindBuffer(gl.ARRAY_BUFFER, QB); attr(TX, 'p', 3, 6, 0); attr(TX, 'n', 3, 6, 3); gl.bindTexture(gl.TEXTURE_2D, tex); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
		var cnt = Math.floor(ED.length * build); if (hs > .02) { lines(LB, mm, [.72, 1, .12, fill >= 1 ? .16 : .95], cnt * 2); if (fill < .5) { gl.depthMask(false); lines(LB, mm, [.72, 1, .12, .9], cnt * 2, 0, gl.POINTS); gl.depthMask(true); } if (build < 1 && cnt > 4) { gl.disable(gl.DEPTH_TEST); gl.useProgram(LN.p); gl.uniform4f(LN.c, 1, .42, .1, 1); gl.lineWidth(1); gl.drawArrays(gl.LINES, cnt * 2 - 8, 8); gl.enable(gl.DEPTH_TEST); } }
		if (post) { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.clear(gl.COLOR_BUFFER_BIT); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.useProgram(PP.p); gl.uniform1f(PP.m, style); gl.uniform1f(PP.t, t); gl.uniform2f(PP.R, FBO.w, FBO.h); gl.bindTexture(gl.TEXTURE_2D, FBO.t); gl.bindBuffer(gl.ARRAY_BUFFER, FS); attr(PP, 'p', 2, 2, 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
		return { q: q, build: build, fill: fill, cnt: cnt };
	}
	function screen(i, t) {   // what is on her monitor
		var cr = clock - crashT; if (cr < 3.2) { sx.fillStyle = cr < .25 ? '#fff' : '#1B2BD8'; sx.fillRect(0, 0, 256, 224); if (cr > .25) { sx.fillStyle = '#fff'; sx.font = '64px monospace'; sx.fillText(':(', 22, 80); sx.font = '19px monospace'; sx.fillText(EN ? 'Not saved.' : 'Nicht gespeichert.', 22, 122); sx.fillText('^^ ' + Math.min(100, Math.floor(cr * 36)) + ' %', 22, 152); } gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, scr); return; }
		if (keys && clock - keyT < 5) { sx.fillStyle = '#0B0E1B'; sx.fillRect(0, 0, 256, 224); sx.fillStyle = '#FF2D95'; sx.fillRect(0, 0, 256, 16); sx.fillStyle = '#B8FF1F'; sx.font = '26px monospace'; for (var z = 0, l = keys.match(/.{1,14}/g).slice(-6); z < l.length; z++) sx.fillText(l[z] + (z === l.length - 1 && Math.floor(t * 3) % 2 ? '_' : ''), 14, 50 + z * 32); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, scr); return; }
		sx.fillStyle = '#0B0E1B'; sx.fillRect(0, 0, 256, 224); sx.fillStyle = '#FF2D95'; sx.fillRect(0, 0, 256, 16); sx.fillStyle = '#171C36'; sx.fillRect(196, 16, 60, 208); sx.fillStyle = '#B8FF1F'; for (var k = 0; k < 7; k++) sx.fillRect(203, 26 + k * 15, 22 + (k * 37) % 26, 6);
		sx.strokeStyle = i.fill > .6 ? '#C04DFF' : '#B8FF1F'; sx.lineWidth = 1.3; sx.beginPath(); var c = Math.cos(t * .75), s = Math.sin(t * .75); for (k = 0; k < i.cnt; k += 1) { var a = ED[k][1], b = ED[k][2]; sx.moveTo(98 + (a[2] * c + a[0] * s) * 118, 118 - a[1] * 118); sx.lineTo(98 + (b[2] * c + b[0] * s) * 118, 118 - b[1] * 118); } sx.stroke(); if (i.build < 1 && i.cnt) { a = ED[i.cnt - 1][2]; sx.fillStyle = '#FF6B1A'; sx.fillRect(94 + (a[2] * c + a[0] * s) * 118, 114 - a[1] * 118, 8, 8); }
		gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, scr);
	}
	function size() { var d = Math.min(1.6, devicePixelRatio || 1); W = view.clientWidth; H = view.clientHeight; if (cv.width !== Math.round(W * d) || cv.height !== Math.round(H * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); } }

	/* ---------- run only while it is on the screen ---------- */
	var on = false, clock = 0, last = 0, n = 0, info = { cnt: 0, build: 0, fill: 0 };
	function show() { size(); if (n % 3 === 0 || still()) screen(info, clock); n++; info = picture(clock); if (stat && n % 4 === 1) stat.textContent = (EN ? 'Edges   ' : 'Kanten  ') + String(info.cnt).padStart(4) + ' / ' + ED.length + '\n' + (EN ? 'Model   ' : 'Modell  ') + (info.fill > 0 ? (EN ? 'done' : 'fertig') : (EN ? 'building' : 'im Bau')); }
	function frame(t) { if (!on) { last = 0; return; } requestAnimationFrame(frame); if (still()) { if (last !== -1) { clock = LOOP * .72; info = picture(clock); show(); last = -1; } return; } if (last < 0) last = 0; var dt = Math.min(.05, (t - (last || t)) / 1000); clock += dt; last = t; for (var k = 0; k < 2; k++) physics(dt / 2); show(); talk(); }
	new IntersectionObserver(function (e) { var w = on; on = e[e.length - 1].isIntersecting; if (on && !w) { size(); requestAnimationFrame(frame); } }, { rootMargin: '10% 0px' }).observe(view);

	/* ---------- what she says ---------- */
	var bubble = view.querySelector('[data-blase]'), until = 0, SAY = EN ? {
		kopf: ['Boop.', 'Hey! I’m modelling.', 'Once more and I render you.', 'Ouch. My polygons.'], leib: ['That tickles.', 'Careful, only 300 triangles.'], ohr: ['Boing.', 'They are real. Almost.', 'Longer than in the reference.'], schirm: ['That wasn’t saved!', 'No! My viewport!'], tasse: ['My coffee!', 'Still full.'], tisch: ['RAAAAH!', 'I hate retopology!'], zurueck: ['All good. Autosave.'], pogo: ['Louder!', 'One, two, three, four!'], gitarre: ['Keys 1 to 8. Go!'], puff: ['Where is my left ear?', 'Boom. Exported.'], heil: ['Everything back on.'], tippen: ['You type, I press.'] } : {
		kopf: ['Boop.', 'Hey! Ich modelliere gerade.', 'Noch mal und ich rendere dich.', 'Autsch. Meine Polygone.'], leib: ['Das kitzelt.', 'Vorsicht, nur 300 Dreiecke.'], ohr: ['Boing.', 'Die sind echt. Fast.', 'Länger als in der Vorlage.'], schirm: ['Das war nicht gespeichert!', 'Nein! Mein Viewport!'], tasse: ['Mein Kaffee!', 'Noch voll.'], tisch: ['RAAAAH!', 'Ich hasse Retopologie!'], zurueck: ['Alles gut. Autosave.'], pogo: ['Lauter!', 'Eins, zwei, drei, vier!'], gitarre: ['Tasten 1 bis 8. Los!'], puff: ['Wo ist mein linkes Ohr?', 'Bumm. Exportiert.'], heil: ['Alles wieder dran.'], tippen: ['Du tippst, ich drücke.'] }, cntS = {};
	function say(k, sec) { if (!bubble) return; cntS[k] = (cntS[k] || 0) + 1; bubble.textContent = k === 'gitarre' && matchMedia('(hover: none)').matches ? (EN ? 'Tap the guitar!' : 'Tipp auf die Gitarre!') : SAY[k][(cntS[k] - 1) % SAY[k].length]; bubble.hidden = false; until = clock + (sec || 2.2); }
	function talk() { if (!bubble || bubble.hidden) return; if (clock > until) { bubble.hidden = true; return; } var k = POS.kopf; if (!k) return; bubble.style.transform = 'translate(' + Math.max(8, Math.min(W - bubble.offsetWidth - 8, k[0] - bubble.offsetWidth * .2)) + 'px,' + Math.max(8, k[1] - k[2] * .86 - bubble.offsetHeight) + 'px)'; }

	/* ---------- sound: only after a click on the guitar or its keys ---------- */
	var ac = null, dist = null;
	function chord(n) {
		strum = 1; if (!ac) { var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; ac = new AC(); dist = ac.createWaveShaper(); var c = new Float32Array(1024); for (var i = 0; i < 1024; i++) { var x = i / 512 - 1; c[i] = Math.tanh(x * 7); } dist.curve = c; var lp = ac.createBiquadFilter(), out = ac.createGain(); lp.type = 'lowpass'; lp.frequency.value = 2900; out.gain.value = .11; dist.connect(lp); lp.connect(out); out.connect(ac.destination); }
		var t = ac.currentTime, f = 82.41 * Math.pow(2, [0, 3, 5, 7, 8, 10, 12, 15][n] / 12); [1, 1.5, 2].forEach(function (k, i) { var o = ac.createOscillator(), g = ac.createGain(); o.type = 'sawtooth'; o.frequency.value = f * k * (1 + (i - 1) * .0016); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.34, t + .006); g.gain.exponentialRampToValueAtTime(.001, t + 1.25); o.connect(g); g.connect(dist); o.start(t); o.stop(t + 1.3); });
	}
	function boing() { if (!ac) return; var o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.frequency.setValueAtTime(190, t); o.frequency.exponentialRampToValueAtTime(420, t + .09); o.frequency.exponentialRampToValueAtTime(160, t + .3); g.gain.setValueAtTime(.09, t); g.gain.exponentialRampToValueAtTime(.001, t + .34); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + .35); }

	/* ---------- buttons, mouse, keys ---------- */
	var NAMES = (view.getAttribute('data-stile') || '').split('|');
	function act(k, b) {
		if (still() && k !== 'render') return;
		if (k === 'render') { style = (style + 1) % 6; b.textContent = NAMES[style]; view.setAttribute('data-stil', style); if (still()) { last = 0; } return; }
		if (k === 'gitarre') { if (acts.gitarre != null) { acts.gitarre = null; b.setAttribute('aria-pressed', 'false'); return; } acts.gitarre = clock; b.setAttribute('aria-pressed', 'true'); say(k, 3); [0, 0, 1, 2].forEach(function (n, i) { setTimeout(function () { if (acts.gitarre != null) chord(n); }, 260 + i * 330); }); return; }
		if (since(k) < 3.3) return; acts[k] = clock; say(k, k === 'pogo' ? 2 : 1.7); if (k === 'tisch') setTimeout(function () { say('zurueck'); }, 2700); if (k === 'puff') setTimeout(function () { say('heil'); }, 3000);
	}
	[].forEach.call(document.querySelectorAll('[data-tu]'), function (b) { b.addEventListener('click', function () { act(b.getAttribute('data-tu'), b); }); });
	function hit(e) {   // what lies under the finger
		var b = cv.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; function near(p, r) { return p && Math.hypot(p[0] - x, p[1] - y) < Math.max(r * p[2], 22); }
		if (POS.gitarre && near(POS.gitarre, .24)) return 'gitarre'; if (near(POS.ohr0, .12) || near(POS.mitte0, .11)) return 'ohr0'; if (near(POS.ohr1, .12) || near(POS.mitte1, .11)) return 'ohr1'; if (near(POS.kopf, .40)) return 'kopf'; if (near(POS.tasse, .10)) return 'tasse'; if (near(POS.schirm, .28)) return 'schirm'; if (near(POS.leib, .27)) return 'leib'; return '';
	}
	var g = null; cv.addEventListener('pointerdown', function (e) {
		var h = still() ? '' : hit(e); g = { x: e.clientX, y: e.clientY, a: turn, h: h, moved: 0 }; cv.setPointerCapture(e.pointerId); if (/^ohr/.test(h)) { ears[+h[3]].held = 1; cv.style.touchAction = 'none'; } if (h === 'gitarre') chord(Math.floor(Math.random() * 4));
	});
	cv.addEventListener('pointermove', function (e) {
		var b = cv.getBoundingClientRect(); mouse.x = Math.max(-1, Math.min(1, (e.clientX - b.left - (POS.kopf ? POS.kopf[0] : W / 2)) / (W * .45))); mouse.y = Math.max(-1, Math.min(1, (e.clientY - b.top - (POS.kopf ? POS.kopf[1] : H / 2)) / (H * .5))); mouse.da = 2.6;
		if (!g) { cv.style.cursor = still() ? '' : hit(e) ? 'pointer' : ''; return; } var dx = e.clientX - g.x, dy = e.clientY - g.y; g.moved = Math.max(g.moved, Math.hypot(dx, dy));
		if (/^ohr/.test(g.h)) {   // finger way -> way of the ear tip, in the head's own directions
			var k = 1 / POS.kopf[2], v = add(mul(CAM.r, dx * k), mul(CAM.u, -dy * k)), l = Math.sqrt(dot(v, v)), m = .85; if (l > m) v = mul(v, m / l); ears[+g.h[3]].d = [0, 1, 2].map(function (c) { return v[0] * HM[c * 4] + v[1] * HM[c * 4 + 1] + v[2] * HM[c * 4 + 2]; }); return;
		}
		if (g.h && g.h !== 'gitarre' && g.moved < 8) return; if (g.h !== 'gitarre') turn = g.a - dx * .008; if (still()) { last = 0; }
	});
	['pointerup', 'pointercancel'].forEach(function (k) { cv.addEventListener(k, function () {
		if (!g) return; var h = g.h; if (/^ohr/.test(h)) { var e = ears[+h[3]]; e.held = null; if (g.moved > 26) { say('ohr'); boing(); } else { squashV += 7; say('kopf'); } cv.style.touchAction = ''; }
		else if (g.moved < 8 && k === 'pointerup') { if (h === 'kopf') { squashV += 9; say('kopf'); } if (h === 'leib') { squashV += 5; say('leib'); } if (h === 'schirm') { crashT = clock; say('schirm'); } if (h === 'tasse') { tasseT = clock; say('tasse'); } } g = null;
	}); });
	addEventListener('keydown', function (e) {   // your keys: guitar or her keyboard
		if (!on || still() || e.metaKey || e.ctrlKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName) || document.querySelector('dialog[open]')) return;
		if (acts.gitarre != null && /^[1-8]$/.test(e.key)) { if (!e.repeat) chord(+e.key - 1); return; }
		if (e.key.length === 1 && e.key !== ' ' || e.key === 'Backspace') { if (!keys) say('tippen'); keys = e.key === 'Backspace' ? keys.slice(0, -1) : (keys + e.key).slice(-84); keyT = clock; }
	});
	addEventListener('ruhe', function () { last = 0; }); addEventListener('resize', function () { if (still()) last = 0; });
	cv.addEventListener('webglcontextlost', function () { on = false; view.classList.add('no3d'); });
	window.SPIEL = { at: function (t) { clock = t; n = 0; info = picture(t); show(); }, tu: function (o) { for (var k in o) { if (k === 'stil') style = o[k]; else if (k === 'maus') { mouse.x = o[k][0]; mouse.y = o[k][1]; mouse.da = 9; att = 1; } else if (k === 'ohr') { ears[0].d = o[k]; ears[0].held = 1; } else if (k === 'GR') { GR = o[k]; acts.gitarre = 0; } else acts[k] = clock - o[k]; } physics(0); }, sag: say };   // used to take the still picture
})();
