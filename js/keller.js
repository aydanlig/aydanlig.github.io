/* keller.js – punk page: the basement of K19. Scrolling walks you into the bar, to the corner and down the open wooden stairs, on the landing to the right (js/gang.js, a live picture with a hole at the end, behind it stands the basement); down there the concert runs and the brush draws by itself
   (dip into the ink, draw along a path, colours come in, the sheet goes up on the line). Scrolling on makes it faster. At the end the jar tips over and the ink runs onto the calendar.
   BLATT = one entry per drawing: size and the way of the brush (0 … 1), made from Aydan's own drawings. "Reduce motion" = still picture. */
(function () {
	var BLATT = {"57":{"w":560,"h":851,"p":[[0.658,0.024],[0.599,0.044],[0.593,0.083],[0.647,0.102],[0.668,0.145],[0.584,0.149],[0.505,0.127],[0.489,0.086],[0.492,0.043],[0.418,0.043],[0.424,0.078],[0.308,0.09],[0.259,0.099],[0.229,0.139],[0.313,0.137],[0.398,0.153],[0.42,0.206],[0.509,0.214],[0.587,0.205],[0.673,0.206],[0.664,0.254],[0.585,0.266],[0.511,0.265],[0.406,0.26],[0.323,0.262],[0.217,0.259],[0.161,0.263],[0.154,0.204],[0.222,0.208],[0.073,0.259],[0.046,0.327],[0.139,0.326],[0.225,0.327],[0.328,0.326],[0.408,0.325],[0.506,0.319],[0.598,0.315],[0.698,0.332],[0.741,0.346],[0.763,0.381],[0.749,0.418],[0.685,0.387],[0.6,0.387],[0.486,0.376],[0.415,0.373],[0.31,0.385],[0.242,0.379],[0.148,0.376],[0.067,0.379],[0.042,0.431],[0.12,0.448],[0.122,0.499],[0.074,0.522],[0.069,0.554],[0.118,0.555],[0.226,0.562],[0.318,0.556],[0.318,0.497],[0.241,0.489],[0.255,0.439],[0.31,0.445],[0.388,0.445],[0.4,0.503],[0.492,0.506],[0.593,0.499],[0.584,0.455],[0.522,0.437],[0.674,0.437],[0.684,0.498],[0.671,0.563],[0.608,0.562],[0.499,0.559],[0.413,0.557],[0.527,0.619],[0.608,0.619],[0.661,0.615],[0.744,0.615],[0.788,0.557],[0.665,0.67],[0.612,0.672],[0.495,0.663],[0.412,0.667],[0.326,0.654],[0.294,0.625],[0.221,0.624],[0.223,0.659],[0.132,0.677],[0.049,0.676],[0.06,0.61],[0.133,0.617],[0.205,0.732],[0.252,0.789],[0.315,0.792],[0.335,0.736],[0.414,0.738],[0.503,0.74],[0.5,0.779],[0.415,0.784],[0.582,0.787],[0.593,0.739],[0.682,0.738],[0.677,0.78],[0.771,0.785],[0.773,0.735],[0.757,0.692],[0.862,0.737],[0.855,0.771],[0.946,0.77],[0.95,0.737],[0.742,0.829],[0.665,0.841],[0.606,0.836],[0.51,0.853],[0.402,0.879],[0.409,0.904],[0.329,0.921],[0.328,0.959],[0.382,0.97],[0.499,0.919],[0.526,0.948],[0.583,0.957],[0.587,0.916],[0.676,0.902],[0.769,0.918],[0.773,0.963],[0.861,0.959],[0.867,0.913],[0.951,0.91],[0.949,0.965],[0.221,0.955],[0.22,0.932],[0.17,0.958],[0.125,0.915],[0.039,0.911],[0.063,0.851],[0.042,0.788],[0.039,0.743],[0.148,0.808],[0.234,0.845],[0.042,0.971],[0.945,0.245],[0.958,0.203],[0.947,0.147],[0.972,0.095],[0.885,0.074],[0.857,0.027],[0.768,0.031],[0.949,0.034]]},"44":{"w":560,"h":857,"p":[[0.252,0.016],[0.138,0.048],[0.122,0.07],[0.071,0.079],[0.034,0.018],[0.074,0.128],[0.123,0.152],[0.069,0.198],[0.039,0.27],[0.018,0.331],[0.054,0.373],[0.125,0.395],[0.153,0.421],[0.225,0.437],[0.302,0.45],[0.31,0.388],[0.255,0.376],[0.259,0.337],[0.302,0.314],[0.312,0.262],[0.328,0.205],[0.373,0.192],[0.342,0.151],[0.4,0.149],[0.463,0.143],[0.5,0.091],[0.575,0.074],[0.481,0.031],[0.417,0.037],[0.405,0.091],[0.338,0.102],[0.604,0.155],[0.681,0.151],[0.689,0.201],[0.785,0.206],[0.841,0.197],[0.855,0.152],[0.79,0.159],[0.939,0.153],[0.964,0.042],[0.83,0.246],[0.773,0.261],[0.694,0.263],[0.684,0.321],[0.753,0.324],[0.762,0.386],[0.691,0.383],[0.599,0.385],[0.579,0.314],[0.57,0.267],[0.518,0.271],[0.536,0.208],[0.583,0.2],[0.499,0.321],[0.428,0.325],[0.461,0.379],[0.418,0.382],[0.412,0.438],[0.482,0.459],[0.493,0.498],[0.414,0.502],[0.323,0.5],[0.232,0.502],[0.132,0.491],[0.04,0.502],[0.058,0.535],[0.121,0.543],[0.219,0.57],[0.225,0.609],[0.314,0.617],[0.323,0.564],[0.398,0.556],[0.509,0.559],[0.586,0.561],[0.68,0.568],[0.772,0.573],[0.85,0.56],[0.878,0.523],[0.945,0.523],[0.947,0.535],[0.946,0.421],[0.963,0.394],[0.861,0.427],[0.774,0.439],[0.771,0.479],[0.667,0.44],[0.594,0.442],[0.585,0.495],[0.668,0.501],[0.582,0.631],[0.597,0.671],[0.681,0.658],[0.691,0.64],[0.772,0.63],[0.779,0.667],[0.848,0.669],[0.861,0.628],[0.919,0.63],[0.861,0.746],[0.863,0.781],[0.931,0.781],[0.775,0.785],[0.751,0.735],[0.679,0.796],[0.586,0.79],[0.591,0.734],[0.519,0.752],[0.494,0.785],[0.439,0.809],[0.42,0.738],[0.315,0.742],[0.301,0.791],[0.217,0.789],[0.208,0.733],[0.212,0.702],[0.114,0.673],[0.067,0.683],[0.076,0.73],[0.127,0.745],[0.131,0.793],[0.04,0.791],[0.063,0.873],[0.135,0.909],[0.217,0.911],[0.232,0.87],[0.328,0.861],[0.401,0.859],[0.405,0.909],[0.329,0.909],[0.317,0.958],[0.234,0.952],[0.408,0.957],[0.485,0.951],[0.498,0.912],[0.524,0.866],[0.584,0.854],[0.645,0.845],[0.791,0.839],[0.864,0.861],[0.895,0.906],[0.923,0.907],[0.928,0.965],[0.867,0.965],[0.782,0.929],[0.768,0.975],[0.697,0.99],[0.59,0.911],[0.498,0.67],[0.441,0.652],[0.409,0.627],[0.485,0.621],[0.141,0.627]]},"53":{"w":560,"h":739,"p":[[0.108,0.015],[0.044,0.031],[0.034,0.084],[0.122,0.115],[0.226,0.081],[0.416,0.102],[0.508,0.088],[0.558,0.117],[0.555,0.163],[0.513,0.183],[0.501,0.24],[0.556,0.241],[0.509,0.302],[0.587,0.306],[0.605,0.35],[0.676,0.365],[0.669,0.311],[0.802,0.312],[0.836,0.313],[0.799,0.364],[0.856,0.375],[0.864,0.437],[0.942,0.447],[0.962,0.498],[0.865,0.49],[0.785,0.445],[0.707,0.431],[0.69,0.504],[0.769,0.499],[0.759,0.562],[0.683,0.575],[0.603,0.58],[0.589,0.631],[0.518,0.631],[0.513,0.695],[0.586,0.69],[0.683,0.687],[0.682,0.63],[0.761,0.629],[0.756,0.695],[0.762,0.776],[0.678,0.773],[0.594,0.782],[0.568,0.817],[0.494,0.817],[0.496,0.777],[0.407,0.783],[0.398,0.825],[0.308,0.832],[0.299,0.772],[0.229,0.756],[0.234,0.697],[0.315,0.7],[0.305,0.635],[0.231,0.629],[0.225,0.566],[0.23,0.513],[0.155,0.487],[0.124,0.425],[0.127,0.375],[0.057,0.364],[0.076,0.323],[0.137,0.32],[0.254,0.32],[0.24,0.349],[0.313,0.345],[0.317,0.308],[0.41,0.312],[0.417,0.351],[0.497,0.358],[0.469,0.432],[0.371,0.504],[0.321,0.504],[0.315,0.558],[0.238,0.441],[0.283,0.417],[0.047,0.432],[0.057,0.494],[0.052,0.563],[0.123,0.572],[0.135,0.638],[0.05,0.629],[0.052,0.693],[0.143,0.693],[0.136,0.764],[0.066,0.765],[0.073,0.839],[0.134,0.834],[0.223,0.844],[0.23,0.906],[0.226,0.955],[0.316,0.949],[0.322,0.909],[0.404,0.911],[0.416,0.953],[0.469,0.977],[0.543,0.888],[0.619,0.891],[0.661,0.893],[0.692,0.837],[0.771,0.828],[0.878,0.84],[0.922,0.838],[0.923,0.884],[0.864,0.897],[0.805,0.905],[0.782,0.958],[0.837,0.966],[0.703,0.966],[0.609,0.974],[0.404,0.689],[0.397,0.649],[0.869,0.564],[0.943,0.569],[0.896,0.611],[0.953,0.638],[0.977,0.7],[0.95,0.77],[0.951,0.297],[0.956,0.229],[0.962,0.172],[0.977,0.126],[0.952,0.026],[0.878,0.015],[0.772,0.016],[0.803,0.182],[0.408,0.17],[0.411,0.234],[0.35,0.239],[0.136,0.894],[0.053,0.906],[0.039,0.962],[0.136,0.958]]},"47":{"w":560,"h":665,"p":[[0.866,0.022],[0.953,0.034],[0.967,0.115],[0.87,0.117],[0.771,0.115],[0.712,0.089],[0.683,0.038],[0.769,0.033],[0.589,0.028],[0.533,0.024],[0.381,0.115],[0.323,0.105],[0.311,0.067],[0.217,0.033],[0.127,0.029],[0.048,0.041],[0.044,0.115],[0.039,0.189],[0.029,0.265],[0.018,0.339],[0.012,0.398],[0.015,0.507],[0.261,0.416],[0.311,0.418],[0.312,0.339],[0.231,0.346],[0.216,0.259],[0.171,0.25],[0.231,0.197],[0.313,0.196],[0.377,0.199],[0.326,0.262],[0.392,0.274],[0.406,0.331],[0.497,0.335],[0.493,0.297],[0.6,0.362],[0.592,0.412],[0.66,0.408],[0.685,0.333],[0.7,0.29],[0.777,0.274],[0.853,0.268],[0.853,0.187],[0.782,0.177],[0.975,0.189],[0.963,0.266],[0.983,0.341],[0.979,0.425],[0.855,0.418],[0.847,0.347],[0.78,0.333],[0.866,0.496],[0.979,0.503],[0.971,0.58],[0.867,0.57],[0.955,0.648],[0.925,0.729],[0.925,0.811],[0.897,0.813],[0.936,0.881],[0.887,0.887],[0.922,0.954],[0.877,0.96],[0.739,0.988],[0.686,0.987],[0.489,0.948],[0.417,0.94],[0.426,0.886],[0.479,0.881],[0.491,0.809],[0.437,0.808],[0.425,0.724],[0.492,0.732],[0.566,0.734],[0.512,0.668],[0.579,0.653],[0.575,0.573],[0.479,0.56],[0.488,0.515],[0.408,0.496],[0.406,0.432],[0.52,0.408],[0.584,0.49],[0.404,0.584],[0.334,0.571],[0.313,0.509],[0.312,0.643],[0.391,0.659],[0.286,0.733],[0.322,0.802],[0.308,0.94],[0.224,0.95],[0.135,0.962],[0.069,0.967],[0.231,0.112]]}};
	var sec = document.querySelector('[data-keller]'), root = document.documentElement, shows = document.getElementById('shows'); if (!sec) return;
	if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
	var kl = sec.firstElementChild, $ = function (s) { return sec.querySelector(s); }, wand = $('.kl-room'), leute = $('.kl-crowd'), band = $('.kl-band'), tc = $('.kl-treppe'), text = $('.kl-text'), pinsel = $('.kl-pinsel'), gh = $('.kl-glas--h'), gv = $('.kl-glas--v'), lache = $('.kl-lache');
	var STAIRS = 3, SHOW = 2.15, SPILL = .7, SECONDS = 7;   // lengths in screens, seconds per drawing
	var things = [].slice.call(sec.querySelectorAll('.kl-tisch, .kl-blaetter, .kl-glas, .kl-pinsel'));
	sec.classList.add('an');
	function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; } function mix(a, b, t) { return a + (b - a) * t; } function soft(t) { return t * t * (3 - 2 * t); }

	/* top edge of a part as you see it, also when the page stands on its head (js/kopf.js) */
	var oben = window.OBEN;

	/* the walk. S = 0 … 1. The lines shake about six times a second, also when nobody scrolls */
	var walk = null, was = -1, wasTick = -1, slow = 16, before = 0, fine = 1;   // fine: slow phones get the walk in fewer pixels
	function start() { if (walk || !window.GANG) return; walk = GANG(tc); if (W) measure(); }
	function stairs(S, t, calm) { if (!walk) return; var tick = calm || fine < .7 ? 0 : Math.floor(t / 170); if (Math.abs(S - was) < .0004 && tick === wasTick && !walk.neu) return; was = S; wasTick = tick; walk.male(S, tick, calm ? 1 : t / 1000); var d = t - before; before = t; if (d < 400) slow += (d - slow) * .15; if (slow > 42 && fine > .5) { fine *= .7; slow = 16; measure(); } }

	/* sheets: canvas = ink that appears under the brush */
	var sheets = [].map.call(sec.querySelectorAll('.blatt'), function (el) {
		var c = el.querySelector('canvas'), n = c.getAttribute('data-n'), d = BLATT[n], s = { el: el, img: el.querySelector('img'), c: c, x: c.getContext('2d'), w: d.w, h: d.h, a: d.w / d.h, t: -1, m: document.createElement('canvas'), ink: new Image() };
		s.m.width = d.w; s.m.height = d.h; s.mx = s.m.getContext('2d'); s.src = '/img/punk/keller/tusche-' + n + '.webp'; s.ink.onload = function () { s.t = -1; };
		// smooth the way, note the length up to every point
		s.p = []; for (var i = 0; i < d.p.length - 1; i++) { var a = d.p[i], b = d.p[i + 1], z = d.p[Math.max(0, i - 1)], e = d.p[Math.min(d.p.length - 1, i + 2)]; for (var j = 0; j < 5; j++) { var t = j / 5, u = t * t, v = u * t, f = function (k) { return .5 * (2 * a[k] + (b[k] - z[k]) * t + (2 * z[k] - 5 * a[k] + 4 * b[k] - e[k]) * u + (3 * a[k] - z[k] - 3 * b[k] + e[k]) * v); }; s.p.push([f(0) * d.w, f(1) * d.h]); } }
		s.p.push([d.p[d.p.length - 1][0] * d.w, d.p[d.p.length - 1][1] * d.h]);
		s.l = [0]; for (i = 1; i < s.p.length; i++) s.l.push(s.l[i - 1] + Math.hypot(s.p[i][0] - s.p[i - 1][0], s.p[i][1] - s.p[i - 1][1])); s.len = s.l[s.l.length - 1];
		return s;
	});
	function at(s, t) { var L = t * s.len, i = 1; while (i < s.l.length - 1 && s.l[i] < L) i++; var f = (L - s.l[i - 1]) / (s.l[i] - s.l[i - 1] || 1); return [mix(s.p[i - 1][0], s.p[i][0], f), mix(s.p[i - 1][1], s.p[i][1], f), i]; }
	function paint(s, t) {   // t = how much is drawn
		if (t === s.t || !s.ink.complete || !s.ink.naturalWidth) return; var m = s.mx, x = s.x, e = at(s, clamp(t));
		m.globalCompositeOperation = 'source-over'; m.clearRect(0, 0, s.w, s.h);
		if (t >= 1) m.fillRect(0, 0, s.w, s.h); else if (t > 0) { m.lineWidth = s.w * .19; m.lineCap = m.lineJoin = 'round'; m.beginPath(); m.moveTo(s.p[0][0], s.p[0][1]); for (var i = 1; i < e[2]; i++) m.lineTo(s.p[i][0], s.p[i][1]); m.lineTo(e[0], e[1]); m.stroke(); }
		m.globalCompositeOperation = 'source-in'; m.drawImage(s.ink, 0, 0, s.w, s.h); x.clearRect(0, 0, s.w, s.h); x.drawImage(s.m, 0, 0); s.t = t;
	}

	/* where things are */
	var W, H, wide, jar, G;
	function measure() {
		W = kl.clientWidth; H = kl.clientHeight; wide = W > H; var gw = gh.offsetWidth; if (walk) { var d = Math.min(1.5, devicePixelRatio || 1), g = Math.min(1, 1700 / (W * d)) * d * fine; walk.masse(W * g, H * g); was = -1; }
		jar = { x: gh.offsetLeft + gw * .5, y: gh.offsetTop + gh.offsetHeight * .26, h: gh.offsetHeight }; pinsel.h = pinsel.offsetHeight; pinsel.w = pinsel.offsetWidth;
		var SH = wide ? Math.min(H * .62, W * .42) : Math.min(H * .44, W * .84);
		G = { cx: wide ? W * .755 : W * .46, cy: wide ? H * .55 : H * .665, SH: SH };
		sheets.forEach(function (s, i) {
			s.el.style.setProperty('--mass', 1); s.H = Math.min(SH, (wide ? W * .3 : W * .74) / s.a); s.W = s.H * s.a; s.el.style.width = s.W + 'px'; s.el.style.height = s.H + 'px';
			var k = Math.min((wide ? H * .235 : H * .165) / s.H, (wide ? W * .105 : W * .215) / s.W); s.hang = wide ? { x: W * (.075 + .125 * i), y: H * .215 + (i % 2) * H * .02, k: k } : { x: W * (.13 + .245 * i), y: H * .185 + (i % 2) * H * .014, k: k }; s.el.style.setProperty('--mass', k);
		});
	}
	function put(s, x, y, r, k) { s.el.style.transform = 'translate(' + (x - s.W / 2) + 'px,' + (y - s.H / 2) + 'px) rotate(' + r + 'deg) scale(' + k + ')'; }
	function brush(x, y, r, over) { pinsel.style.transform = 'translate(' + (x - pinsel.w / 2) + 'px,' + (y - pinsel.h * .987) + 'px) rotate(' + r + 'deg)'; pinsel.style.zIndex = over ? 25 : 21; }

	var v = 0, tilt = 0, S = 0, fall = 0, near = false, last = 0, N = sheets.length, TURN = [-2.5, 2, -1.5, 2.6];
	function load(i) { var s = sheets[i]; if (s && !s.ink.src) { s.ink.src = s.src; s.img.loading = 'eager'; } }   // pictures come one drawing ahead
	function draw(t) {
		var k = Math.min(N - 1, Math.floor(v)), q = v - k, done = v >= N; for (var j = 0; j <= k + 1; j++) load(j);
		sheets.forEach(function (s, i) {
			var up = done || i < k ? 1 : i === k ? soft(clamp((q - .86) / .14)) : 0, sway = Math.sin(t / 700 + i * 2) * 1.6, ink = i < k || done ? 1 : i === k ? clamp((q - .16) / .52) : 0, col = i < k || done ? 1 : i === k ? clamp((q - .64) / .2) : 0;
			var show = i <= k + 1 || done; s.el.style.display = show ? '' : 'none'; if (!show) return;
			put(s, mix(G.cx, s.hang.x, up), mix(G.cy, s.hang.y, up) - Math.sin(up * Math.PI) * H * .05, mix(TURN[i], sway * 2 + (i % 2 ? 3 : -3), up), mix(1, s.hang.k, up));
			s.el.style.zIndex = up > 0 && up < 1 ? 16 : i === k && !done ? 13 : i > k ? 12 : 11;
			paint(s, ink); s.img.style.setProperty('--b', col); s.img.style.setProperty('--da', col > 0 ? 1 : 0); s.el.classList.toggle('fertig', up === 1); s.el.classList.toggle('zeigt', col > .4 && up < .5);
		});
		// the brush
		var above = [jar.x, jar.y - jar.h * .55], inside = [jar.x + jar.h * .02, jar.y + jar.h * .24], s = sheets[k], r = TURN[k] * Math.PI / 180, to = function (e) { var x = (e[0] / s.w - .5) * s.W, y = (e[1] / s.h - .5) * s.H; return [G.cx + x * Math.cos(r) - y * Math.sin(r), G.cy + x * Math.sin(r) + y * Math.cos(r)]; };
		if (done || tilt > 0) { var g = soft(clamp(tilt * 3)); brush(above[0], above[1] - g * (H + 200), 10, false); }
		else if (q < .16) {
			var a = soft(clamp(q / .06)), b = soft(clamp((q - .06) / .035)), c = soft(clamp((q - .095) / .065)), st = to(at(s, 0));
			if (q < .06) brush(mix(jar.x - W * .03, above[0], a), mix(jar.y - H * .2, above[1], a), 12, false);
			else if (q < .095) brush(mix(above[0], inside[0], b), mix(above[1], inside[1], b), 9, false);
			else { var hop = Math.sin(c * Math.PI) * H * .1 + (1 - c) * 0; brush(mix(inside[0], st[0], c), mix(inside[1], st[1], c) - hop - (c < .35 ? soft(c / .35) : 1) * (1 - c) * jar.h * .7, mix(9, 24, c), c > .5); }
		} else if (q < .68) { var e = at(s, (q - .16) / .52), h = to(e); brush(h[0], h[1], 24 + Math.sin(t / 130) * 3 + (e[0] / s.w - .5) * 12, true); }
		else { var z = soft(clamp((q - .68) / .14)), en = to(at(s, 1)); brush(mix(en[0], jar.x - W * .03, z), mix(en[1], jar.y - H * .2, z) - Math.sin(z * Math.PI) * H * .06, mix(24, 12, z), z < .5); }
		// the jar tips over, the puddle comes
		var tp = clamp(tilt / .45), hit = tp < 1 ? tp * tp : 1 - Math.sin(clamp((tilt - .45) / .2) * Math.PI) * .06; gh.style.transform = gv.style.transform = 'rotate(' + -93 * hit + 'deg)';
		var pd = soft(clamp((tilt - .3) / .7)); lache.style.transform = 'translate(' + mix(wide ? 74 : 56, -9, pd) + '%,' + mix(34, 0, pd) + '%)'; lache.style.visibility = tilt > .3 ? 'visible' : 'hidden';
	}
	function frame(t) {
		if (!near) { last = 0; return; } requestAnimationFrame(frame);
		var dt = Math.min(.05, (t - (last || t)) / 1000); last = t;
		var y = -oben(sec) / H, calm = root.classList.contains('calm'), z = clamp((y - STAIRS) / SHOW);
		S += (clamp(y / STAIRS) - S) * Math.min(1, dt * 9); if (Math.abs(clamp(y / STAIRS) - S) < .001) S = clamp(y / STAIRS);
		if (y < -.4) { v = tilt = 0; }
		var pop = document.querySelector('dialog[open]');
		if (y > STAIRS * .9 && y < STAIRS + SHOW + SPILL + 1 && !calm && !pop) { if (v < N) v = Math.min(N, v + dt / SECONDS); else tilt = Math.min(1, tilt + dt / 2.6); }
		if (z * N > v) v = Math.min(N, v + Math.min(z * N - v, Math.max(dt * 1.6, (z * N - v) * dt * 3)));
		var sp = clamp((y - STAIRS - SHOW) / (SPILL * .9)); if (sp > tilt) tilt += (sp - tilt) * Math.min(1, dt * 7);
		// walk down: in front the bar and the stairs, through the hole at the end you see the basement come closer
		tc.style.opacity = clamp((1 - S) * 34); tc.style.visibility = S > .995 ? 'hidden' : ''; if (S <= .995) stairs(S, t, calm);
		var zoom = mix(.42, 1, soft(clamp((S - .7) / .3))); [wand, band].forEach(function (e) { e.style.setProperty('--zoom', zoom); e.style.visibility = S < .6 ? 'hidden' : ''; });
		leute.style.transform = 'translateX(-50%)' + (wide || S > .999 ? '' : ' scale(' + mix(2.1, 1, soft(clamp((S - .7) / .3))) + ')');   // narrow windows: the crowd fills the doorway
		text.style.opacity = clamp(1.5 - S * 9); text.style.transform = 'translateY(' + S * H * 1.2 + 'px)'; text.style.visibility = S > .2 ? 'hidden' : '';
		var desk = clamp((S - .972) * 40); things.forEach(function (n) { n.style.opacity = desk; n.style.visibility = desk ? '' : 'hidden'; });
		draw(t);
		if (shows) shows.style.setProperty('--ink', clamp((H - oben(shows)) / (H * .85)));
	}
	new IntersectionObserver(function (e) {
		var was = near; near = e[e.length - 1].isIntersecting; if (!near || was) return;
		start(); load(0); load(1); [].forEach.call(sec.querySelectorAll('img'), function (i) { if (!i.closest('.blatt')) i.loading = 'eager'; });
		measure(); requestAnimationFrame(frame);
	}, { rootMargin: '70% 0px 90% 0px' }).observe(sec);
	addEventListener('resize', function () { if (near) measure(); }); if (shows) shows.style.setProperty('--ink', 0);
	addEventListener('scroll', function () { if (shows && !near) shows.style.setProperty('--ink', oben(shows) < innerHeight * .2 ? 1 : 0); }, { passive: true });
})();
