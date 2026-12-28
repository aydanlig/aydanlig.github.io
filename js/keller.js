/* keller.js – punk page: the basement. Scrolling walks you down the stairs (16 rendered pictures); down there the band of stickers plays in the light (js/buehne.js) and the brush pen draws by itself:
   dip into the open ink bottle, draw along a path and drip, colours come in, the sheet goes up on the wall. Scrolling on makes it faster. The bottle stays upright the whole time; only when the last drawing is done it falls over, quickly, and the ink runs onto the calendar (js/tinte.js).
   BLATT = one entry per drawing: size and the way of the brush (0 … 1), made from Aydan's own drawings. The fox ears on the label can be dragged. "Reduce motion" = still picture. */
(function () {
	var BLATT = {"57":{"w":560,"h":851,"p":[[0.658,0.024],[0.599,0.044],[0.593,0.083],[0.647,0.102],[0.668,0.145],[0.584,0.149],[0.505,0.127],[0.489,0.086],[0.492,0.043],[0.418,0.043],[0.424,0.078],[0.308,0.09],[0.259,0.099],[0.229,0.139],[0.313,0.137],[0.398,0.153],[0.42,0.206],[0.509,0.214],[0.587,0.205],[0.673,0.206],[0.664,0.254],[0.585,0.266],[0.511,0.265],[0.406,0.26],[0.323,0.262],[0.217,0.259],[0.161,0.263],[0.154,0.204],[0.222,0.208],[0.073,0.259],[0.046,0.327],[0.139,0.326],[0.225,0.327],[0.328,0.326],[0.408,0.325],[0.506,0.319],[0.598,0.315],[0.698,0.332],[0.741,0.346],[0.763,0.381],[0.749,0.418],[0.685,0.387],[0.6,0.387],[0.486,0.376],[0.415,0.373],[0.31,0.385],[0.242,0.379],[0.148,0.376],[0.067,0.379],[0.042,0.431],[0.12,0.448],[0.122,0.499],[0.074,0.522],[0.069,0.554],[0.118,0.555],[0.226,0.562],[0.318,0.556],[0.318,0.497],[0.241,0.489],[0.255,0.439],[0.31,0.445],[0.388,0.445],[0.4,0.503],[0.492,0.506],[0.593,0.499],[0.584,0.455],[0.522,0.437],[0.674,0.437],[0.684,0.498],[0.671,0.563],[0.608,0.562],[0.499,0.559],[0.413,0.557],[0.527,0.619],[0.608,0.619],[0.661,0.615],[0.744,0.615],[0.788,0.557],[0.665,0.67],[0.612,0.672],[0.495,0.663],[0.412,0.667],[0.326,0.654],[0.294,0.625],[0.221,0.624],[0.223,0.659],[0.132,0.677],[0.049,0.676],[0.06,0.61],[0.133,0.617],[0.205,0.732],[0.252,0.789],[0.315,0.792],[0.335,0.736],[0.414,0.738],[0.503,0.74],[0.5,0.779],[0.415,0.784],[0.582,0.787],[0.593,0.739],[0.682,0.738],[0.677,0.78],[0.771,0.785],[0.773,0.735],[0.757,0.692],[0.862,0.737],[0.855,0.771],[0.946,0.77],[0.95,0.737],[0.742,0.829],[0.665,0.841],[0.606,0.836],[0.51,0.853],[0.402,0.879],[0.409,0.904],[0.329,0.921],[0.328,0.959],[0.382,0.97],[0.499,0.919],[0.526,0.948],[0.583,0.957],[0.587,0.916],[0.676,0.902],[0.769,0.918],[0.773,0.963],[0.861,0.959],[0.867,0.913],[0.951,0.91],[0.949,0.965],[0.221,0.955],[0.22,0.932],[0.17,0.958],[0.125,0.915],[0.039,0.911],[0.063,0.851],[0.042,0.788],[0.039,0.743],[0.148,0.808],[0.234,0.845],[0.042,0.971],[0.945,0.245],[0.958,0.203],[0.947,0.147],[0.972,0.095],[0.885,0.074],[0.857,0.027],[0.768,0.031],[0.949,0.034]]},"44":{"w":560,"h":857,"p":[[0.252,0.016],[0.138,0.048],[0.122,0.07],[0.071,0.079],[0.034,0.018],[0.074,0.128],[0.123,0.152],[0.069,0.198],[0.039,0.27],[0.018,0.331],[0.054,0.373],[0.125,0.395],[0.153,0.421],[0.225,0.437],[0.302,0.45],[0.31,0.388],[0.255,0.376],[0.259,0.337],[0.302,0.314],[0.312,0.262],[0.328,0.205],[0.373,0.192],[0.342,0.151],[0.4,0.149],[0.463,0.143],[0.5,0.091],[0.575,0.074],[0.481,0.031],[0.417,0.037],[0.405,0.091],[0.338,0.102],[0.604,0.155],[0.681,0.151],[0.689,0.201],[0.785,0.206],[0.841,0.197],[0.855,0.152],[0.79,0.159],[0.939,0.153],[0.964,0.042],[0.83,0.246],[0.773,0.261],[0.694,0.263],[0.684,0.321],[0.753,0.324],[0.762,0.386],[0.691,0.383],[0.599,0.385],[0.579,0.314],[0.57,0.267],[0.518,0.271],[0.536,0.208],[0.583,0.2],[0.499,0.321],[0.428,0.325],[0.461,0.379],[0.418,0.382],[0.412,0.438],[0.482,0.459],[0.493,0.498],[0.414,0.502],[0.323,0.5],[0.232,0.502],[0.132,0.491],[0.04,0.502],[0.058,0.535],[0.121,0.543],[0.219,0.57],[0.225,0.609],[0.314,0.617],[0.323,0.564],[0.398,0.556],[0.509,0.559],[0.586,0.561],[0.68,0.568],[0.772,0.573],[0.85,0.56],[0.878,0.523],[0.945,0.523],[0.947,0.535],[0.946,0.421],[0.963,0.394],[0.861,0.427],[0.774,0.439],[0.771,0.479],[0.667,0.44],[0.594,0.442],[0.585,0.495],[0.668,0.501],[0.582,0.631],[0.597,0.671],[0.681,0.658],[0.691,0.64],[0.772,0.63],[0.779,0.667],[0.848,0.669],[0.861,0.628],[0.919,0.63],[0.861,0.746],[0.863,0.781],[0.931,0.781],[0.775,0.785],[0.751,0.735],[0.679,0.796],[0.586,0.79],[0.591,0.734],[0.519,0.752],[0.494,0.785],[0.439,0.809],[0.42,0.738],[0.315,0.742],[0.301,0.791],[0.217,0.789],[0.208,0.733],[0.212,0.702],[0.114,0.673],[0.067,0.683],[0.076,0.73],[0.127,0.745],[0.131,0.793],[0.04,0.791],[0.063,0.873],[0.135,0.909],[0.217,0.911],[0.232,0.87],[0.328,0.861],[0.401,0.859],[0.405,0.909],[0.329,0.909],[0.317,0.958],[0.234,0.952],[0.408,0.957],[0.485,0.951],[0.498,0.912],[0.524,0.866],[0.584,0.854],[0.645,0.845],[0.791,0.839],[0.864,0.861],[0.895,0.906],[0.923,0.907],[0.928,0.965],[0.867,0.965],[0.782,0.929],[0.768,0.975],[0.697,0.99],[0.59,0.911],[0.498,0.67],[0.441,0.652],[0.409,0.627],[0.485,0.621],[0.141,0.627]]},"53":{"w":560,"h":739,"p":[[0.108,0.015],[0.044,0.031],[0.034,0.084],[0.122,0.115],[0.226,0.081],[0.416,0.102],[0.508,0.088],[0.558,0.117],[0.555,0.163],[0.513,0.183],[0.501,0.24],[0.556,0.241],[0.509,0.302],[0.587,0.306],[0.605,0.35],[0.676,0.365],[0.669,0.311],[0.802,0.312],[0.836,0.313],[0.799,0.364],[0.856,0.375],[0.864,0.437],[0.942,0.447],[0.962,0.498],[0.865,0.49],[0.785,0.445],[0.707,0.431],[0.69,0.504],[0.769,0.499],[0.759,0.562],[0.683,0.575],[0.603,0.58],[0.589,0.631],[0.518,0.631],[0.513,0.695],[0.586,0.69],[0.683,0.687],[0.682,0.63],[0.761,0.629],[0.756,0.695],[0.762,0.776],[0.678,0.773],[0.594,0.782],[0.568,0.817],[0.494,0.817],[0.496,0.777],[0.407,0.783],[0.398,0.825],[0.308,0.832],[0.299,0.772],[0.229,0.756],[0.234,0.697],[0.315,0.7],[0.305,0.635],[0.231,0.629],[0.225,0.566],[0.23,0.513],[0.155,0.487],[0.124,0.425],[0.127,0.375],[0.057,0.364],[0.076,0.323],[0.137,0.32],[0.254,0.32],[0.24,0.349],[0.313,0.345],[0.317,0.308],[0.41,0.312],[0.417,0.351],[0.497,0.358],[0.469,0.432],[0.371,0.504],[0.321,0.504],[0.315,0.558],[0.238,0.441],[0.283,0.417],[0.047,0.432],[0.057,0.494],[0.052,0.563],[0.123,0.572],[0.135,0.638],[0.05,0.629],[0.052,0.693],[0.143,0.693],[0.136,0.764],[0.066,0.765],[0.073,0.839],[0.134,0.834],[0.223,0.844],[0.23,0.906],[0.226,0.955],[0.316,0.949],[0.322,0.909],[0.404,0.911],[0.416,0.953],[0.469,0.977],[0.543,0.888],[0.619,0.891],[0.661,0.893],[0.692,0.837],[0.771,0.828],[0.878,0.84],[0.922,0.838],[0.923,0.884],[0.864,0.897],[0.805,0.905],[0.782,0.958],[0.837,0.966],[0.703,0.966],[0.609,0.974],[0.404,0.689],[0.397,0.649],[0.869,0.564],[0.943,0.569],[0.896,0.611],[0.953,0.638],[0.977,0.7],[0.95,0.77],[0.951,0.297],[0.956,0.229],[0.962,0.172],[0.977,0.126],[0.952,0.026],[0.878,0.015],[0.772,0.016],[0.803,0.182],[0.408,0.17],[0.411,0.234],[0.35,0.239],[0.136,0.894],[0.053,0.906],[0.039,0.962],[0.136,0.958]]},"47":{"w":560,"h":665,"p":[[0.866,0.022],[0.953,0.034],[0.967,0.115],[0.87,0.117],[0.771,0.115],[0.712,0.089],[0.683,0.038],[0.769,0.033],[0.589,0.028],[0.533,0.024],[0.381,0.115],[0.323,0.105],[0.311,0.067],[0.217,0.033],[0.127,0.029],[0.048,0.041],[0.044,0.115],[0.039,0.189],[0.029,0.265],[0.018,0.339],[0.012,0.398],[0.015,0.507],[0.261,0.416],[0.311,0.418],[0.312,0.339],[0.231,0.346],[0.216,0.259],[0.171,0.25],[0.231,0.197],[0.313,0.196],[0.377,0.199],[0.326,0.262],[0.392,0.274],[0.406,0.331],[0.497,0.335],[0.493,0.297],[0.6,0.362],[0.592,0.412],[0.66,0.408],[0.685,0.333],[0.7,0.29],[0.777,0.274],[0.853,0.268],[0.853,0.187],[0.782,0.177],[0.975,0.189],[0.963,0.266],[0.983,0.341],[0.979,0.425],[0.855,0.418],[0.847,0.347],[0.78,0.333],[0.866,0.496],[0.979,0.503],[0.971,0.58],[0.867,0.57],[0.955,0.648],[0.925,0.729],[0.925,0.811],[0.897,0.813],[0.936,0.881],[0.887,0.887],[0.922,0.954],[0.877,0.96],[0.739,0.988],[0.686,0.987],[0.489,0.948],[0.417,0.94],[0.426,0.886],[0.479,0.881],[0.491,0.809],[0.437,0.808],[0.425,0.724],[0.492,0.732],[0.566,0.734],[0.512,0.668],[0.579,0.653],[0.575,0.573],[0.479,0.56],[0.488,0.515],[0.408,0.496],[0.406,0.432],[0.52,0.408],[0.584,0.49],[0.404,0.584],[0.334,0.571],[0.313,0.509],[0.312,0.643],[0.391,0.659],[0.286,0.733],[0.322,0.802],[0.308,0.94],[0.224,0.95],[0.135,0.962],[0.069,0.967],[0.231,0.112]]}};
	/* the band in band.webp: at = left edge and width (0 … 1), a = width : height; x = place on computers (0 … 1 of the left side), px = on phones; h = height, y = further back */
	window.BUEHNE_BAND = [{"at": [0.48568, 0.26014], "a": 0.7032, "x": 0.5, "px": 0.47, "h": 0.4, "y": 0.055, "beat": 2, "lean": 0.012, "hop": 0.35}, {"at": [0.26074, 0.21897], "a": 0.5919, "x": 0.165, "px": 0.16, "h": 0.45, "y": 0.0, "beat": 1, "lean": 0.055, "hop": 0.8}, {"at": [0.00716, 0.24761], "a": 0.6694, "x": 0.775, "px": 0.82, "h": 0.46, "y": 0.0, "beat": 1, "lean": -0.05, "hop": 0.7}, {"at": [0.75179, 0.24105], "a": 0.6516, "x": 1.0, "px": 99, "h": 0.44, "y": 0.012, "beat": 1.5, "lean": 0.05, "hop": 1}];
	var sec = document.querySelector('[data-keller]'), root = document.documentElement, shows = document.getElementById('shows'); if (!sec) return;
	if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
	var kl = sec.firstElementChild, $ = function (s) { return sec.querySelector(s); }, text = $('.kl-text'), pinsel = $('.kl-pinsel'), gh = $('.kl-glas--h'), gv = $('.kl-glas--v'), gl = $('.kl-glas--l'), brett = $('.kl-brett');
	var STAIRS = 1.15, SHOW = 2.15, SPILL = .7, SECONDS = 7.5;   // lengths in screens, seconds per drawing
	var things = [].slice.call(sec.querySelectorAll('.kl-tisch, .kl-blaetter, .kl-glas, .kl-pinsel, .kl-brett, .kl-spritzer'));
	sec.classList.add('an');
	function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; } function mix(a, b, t) { return a + (b - a) * t; } function soft(t) { return t * t * (3 - 2 * t); }

	/* ---------- stage, stairs, ink ---------- */
	var stage = null, room = $('.kl-room'), wet = null, run = null;
	function start() {   // after everything above has loaded
		if (start.done) return; start.done = true;
		stage = window.BUEHNE && BUEHNE($('[data-buehne]'), function () { room.classList.add('live'); size(); });
		if (!stage) room.classList.add('steht');
		wet = window.TINTE && TINTE($('[data-lache]')); if (shows && window.TINTE) { var c = shows.querySelector('[data-tropf]'); run = TINTE(c, JSON.parse(c.getAttribute('data-tropf'))); if (run) run.masse(); }
		if (W) measure();
		var i = 0; (function next() { if (i > 15) return; var p = new Image(), n = i++; p.onload = function () { steps[n] = p; if (n === 0) drawn = -1; next(); }; p.onerror = next; p.src = '/img/punk/keller/treppe-' + (n < 10 ? '0' : '') + n + '.webp'; })();
	}
	var steps = [], drawn = -1, tc = $('[data-treppe]'), tx = tc.getContext('2d');
	function stairs(f) {   // f = 0 … 15, neighbours are blended so the walk is smooth
		if (Math.abs(f - drawn) < .004) return; var a = Math.floor(f), b = Math.min(15, a + 1), k = f - a; while (a > 0 && !steps[a]) a--; if (!steps[a]) return; drawn = steps[b] ? f : -1;
		function pic(i, z, al) { var p = steps[i], s = Math.max(tc.width / p.naturalWidth, tc.height / p.naturalHeight) * z, w = p.naturalWidth * s, h = p.naturalHeight * s; tx.globalAlpha = al; tx.drawImage(p, (tc.width - w) / 2, (tc.height - h) * .5, w, h); }
		tx.clearRect(0, 0, tc.width, tc.height); pic(a, 1 + k * .05, 1); if (steps[b] && k > .02 && b > a) pic(b, 1 - (1 - k) * .045, k); tx.globalAlpha = 1;
	}

	/* ---------- sheets: canvas = ink that appears under the brush ---------- */
	var sheets = [].map.call(sec.querySelectorAll('.blatt'), function (el) {
		var c = el.querySelector('canvas'), n = c.getAttribute('data-n'), d = BLATT[n], s = { el: el, img: el.querySelector('img'), c: c, x: c.getContext('2d'), w: d.w, h: d.h, a: d.w / d.h, t: -1, m: document.createElement('canvas'), ink: new Image(), spots: [] };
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

	/* ---------- where things are ---------- */
	var W, H, wide, jar, G, dc = $('.kl-spritzer'), dx = dc.getContext('2d'), DK = 1;
	function size() {
		if (!stage || !W) return; var bh = wide ? Math.max(H, W * .5563) : H * .66; stage.groesse(W, wide ? H : H * .93, bh, wide ? 0 : H * .27, wide);
	}
	function measure() {
		W = kl.clientWidth; H = kl.clientHeight; wide = W > H; var gw = gh.offsetWidth; size();
		DK = Math.min(1.5, window.devicePixelRatio || 1); dc.width = W * DK; dc.height = H * DK; tc.width = Math.min(1500, W * DK); tc.height = tc.width * H / W; drawn = -1; if (wet) wet.masse(); if (run) run.masse();
		jar = { x: gh.offsetLeft + gw * .5, y: gh.offsetTop + gh.offsetHeight * .13, h: gh.offsetHeight, table: H - $('.kl-tisch').offsetHeight * .8, floor: H }; pinsel.h = pinsel.offsetHeight; pinsel.w = pinsel.offsetWidth;
		var SH = wide ? Math.min(H * .66, W * .5) : Math.min(H * .43, W * .84);
		G = { cx: wide ? W * .665 : W * .46, cy: wide ? H * .53 : H * .665, SH: SH };
		sheets.forEach(function (s, i) {
			s.el.style.setProperty('--mass', 1); s.H = Math.min(SH, (wide ? W * .36 : W * .72) / s.a); s.W = s.H * s.a; s.el.style.width = s.W + 'px'; s.el.style.height = s.H + 'px';
			var k = Math.min((wide ? H * .235 : H * .165) / s.H, (wide ? W * .105 : W * .215) / s.W); s.hang = wide ? { x: W * (.075 + .125 * i), y: H * .235 + (i % 2) * H * .02, k: k } : { x: W * (.13 + .245 * i), y: H * .165 + (i % 2) * H * .014, k: k }; s.el.style.setProperty('--mass', k);
		});
		var bh = SH * 1.13, bw = Math.max.apply(0, sheets.map(function (s) { return s.W; })) * 1.13; G.bw = bw; G.bh = bh; brett.style.width = bw + 'px'; brett.style.height = bh + 'px'; brett.style.transform = 'translate(' + (G.cx - bw / 2) + 'px,' + (G.cy - bh / 2 - bh * .012) + 'px) rotate(-1.2deg)';
	}
	function put(s, x, y, r, k) { s.el.style.transform = 'translate(' + (x - s.W / 2) + 'px,' + (y - s.H / 2) + 'px) rotate(' + r + 'deg) scale(' + k + ')'; }
	var tip = [0, 0];
	function brush(x, y, r, over) { tip = [x, y]; pinsel.style.transform = 'translate(' + (x - pinsel.w / 2) + 'px,' + (y - pinsel.h * .987) + 'px) rotate(' + r + 'deg)'; pinsel.style.zIndex = over ? 25 : 21; }

	/* ---------- drops: the brush loses ink while it draws ---------- */
	var fallen = [], spots = [], full = 0, wait = .4;
	function blot(r) { var n = 11, p = []; for (var i = 0; i < n; i++) p.push(r * (.82 + Math.random() * .3)); return { r: r, p: p, run: Math.random() < .45 ? r * (2 + Math.random() * 6) : 0, m: [0, 1, 2, 3].map(function () { var a = Math.random() * 6.28, d = r * (1.4 + Math.random() * 1.8); return [Math.cos(a) * d, Math.sin(a) * d, r * (.08 + Math.random() * .2)]; }) }; }
	function shape(c, b, sx, sy) { var n = b.p.length; c.beginPath(); for (var i = 0; i <= n; i++) { var a = i / n * 6.283, q = (i - .5) / n * 6.283, r = b.p[i % n], z = (b.p[(i - 1 + n) % n] + r) / 2 * 1.03; if (!i) c.moveTo(Math.cos(a) * r * sx, Math.sin(a) * r * sy); else c.quadraticCurveTo(Math.cos(q) * z * 1.05 * sx, Math.sin(q) * z * 1.05 * sy, Math.cos(a) * r * sx, Math.sin(a) * r * sy); } c.fill(); b.m.forEach(function (m) { c.beginPath(); c.ellipse(m[0] * sx, m[1] * sy, m[2] * sx, m[2] * sy, 0, 0, 7); c.fill(); }); }
	function shine(c, r, sx, sy) { c.fillStyle = 'rgba(235,232,255,.72)'; c.beginPath(); c.ellipse(-r * .34 * sx, -r * .36 * sy, r * .2 * sx, r * .1 * sy, -.5, 0, 7); c.fill(); c.fillStyle = 'rgba(255,45,149,.5)'; c.beginPath(); c.ellipse(r * .46 * sx, r * .34 * sy, r * .14 * sx, r * .08 * sy, -.6, 0, 7); c.fill(); c.fillStyle = '#070609'; }
	function drip(dt, drawing) {
		dx.setTransform(DK, 0, 0, DK, 0, 0); dx.clearRect(0, 0, W, H); dx.fillStyle = '#070609'; var B = Math.min(W, H) / 900, i, d;
		if (drawing) { wait -= dt; if (wait < .3) { full = Math.min(1, full + dt * 3.6); } if (wait <= 0) { fallen.push({ x: tip[0], y: tip[1], v: 40, r: (4.5 + Math.random() * 6) * Math.max(.7, B), goal: 0 }); full = 0; wait = .35 + Math.random() * .85; } } else full = 0;
		spots.forEach(function (s) { s.t = Math.min(1, s.t + dt * 7); s.dry += dt; dx.save(); dx.translate(s.x, s.y); dx.globalAlpha = clamp((26 - s.dry) / 4); var k = soft(s.t); if (s.flat) { shape(dx, s.b, 1.55 * k, .36 * k); shine(dx, s.b.r, 1.3, .3); } dx.restore(); });
		if (full > 0) { dx.beginPath(); dx.ellipse(tip[0], tip[1] + 3 * full, 5 * full * Math.max(.7, B), 7 * full * Math.max(.7, B), 0, 0, 7); dx.fill(); }
		for (i = fallen.length - 1; i >= 0; i--) {
			d = fallen[i]; if (!d.goal) { var under = Math.abs(d.x - G.cx) < G.bw / 2 + 8 ? G.cy + G.bh / 2 : jar.table; d.goal = under + (.12 + Math.random() * .6) * Math.max(16, H - under); } d.v += 2300 * dt; d.y += d.v * dt; var len = Math.min(3.4, 1 + d.v / 520);
			dx.beginPath(); dx.moveTo(d.x, d.y - d.r * len * 1.5); dx.quadraticCurveTo(d.x + d.r * .95, d.y - d.r * .3, d.x + d.r * .72, d.y + d.r * .3); dx.arc(d.x, d.y + d.r * .22, d.r * .74, 0, Math.PI); dx.quadraticCurveTo(d.x - d.r * .95, d.y - d.r * .3, d.x, d.y - d.r * len * 1.5); dx.fill(); dx.fillStyle = 'rgba(255,255,255,.7)'; dx.beginPath(); dx.ellipse(d.x - d.r * .25, d.y, d.r * .13, d.r * .3, 0, 0, 7); dx.fill(); dx.fillStyle = '#070609';
			if (d.y >= d.goal) { spots.push({ x: d.x, y: d.goal, t: 0, dry: 0, flat: true, b: blot(d.r * 1.7) }); if (spots.length > 34) spots.shift(); fallen.splice(i, 1); }
		}
	}

	/* ---------- the label: two fox ears that can be pulled, they spring back ---------- */
	var ears = [].map.call(gv.querySelectorAll('[data-ohr]'), function (g, i) {
		var n = g.getAttribute('data-ohr').split(' ').map(Number), e = { g: g, a: [n[0], n[1]], b: [n[2], n[3]], t: [n[4], n[5]], x: 0, y: 0, vx: 0, vy: 0, held: null, p: g.querySelectorAll('path') }, svg = g.ownerSVGElement;
		function pt(ev) { var m = svg.getScreenCTM().inverse(); return [ev.clientX * m.a + ev.clientY * m.c + m.e, ev.clientX * m.b + ev.clientY * m.d + m.f]; }
		g.addEventListener('pointerdown', function (ev) { ev.preventDefault(); var p = pt(ev); e.held = [p[0] - e.x, p[1] - e.y]; g.setPointerCapture(ev.pointerId); });
		g.addEventListener('pointermove', function (ev) { if (!e.held) return; var p = pt(ev), x = p[0] - e.held[0], y = p[1] - e.held[1], l = Math.hypot(x, y), m = 150; if (l > m) { x *= m / l; y *= m / l; } e.x = x; e.y = y; e.vx = e.vy = 0; });
		['pointerup', 'pointercancel'].forEach(function (k) { g.addEventListener(k, function () { e.held = null; }); });
		return e;
	});
	var shove = 0, shoveV = 0;
	function label(dt) {
		var pull = 0; ears.forEach(function (e, i) {
			if (!e.held) { e.vx += (-e.x * 260 - e.vx * 7.5) * dt; e.vy += (-e.y * 260 - e.vy * 7.5) * dt; e.x += e.vx * dt; e.y += e.vy * dt; } pull += e.x * .012;
			if (e.x === e.lx && e.y === e.ly) return; e.lx = e.x; e.ly = e.y;
			var T = [e.t[0] + e.x, e.t[1] + e.y], c = [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2], arc = function (A, B, Z) { return 'M' + A + 'Q' + [mix(A[0], Z[0], .5) + (A[0] - c[0]) * .28, mix(A[1], Z[1], .5)] + ' ' + Z + 'Q' + [mix(B[0], Z[0], .5) + (B[0] - c[0]) * .28, mix(B[1], Z[1], .5)] + ' ' + B; };
			var inn = function (P, k) { return [mix(c[0], P[0], k), mix(c[1], P[1], k)]; }; e.p[0].setAttribute('d', arc(e.a, e.b, T) + 'Z'); e.p[1].setAttribute('d', arc(inn(e.a, .56), inn(e.b, .56), inn(T, .74)) + 'Z');
		});
		shoveV += ((pull - shove) * 190 - shoveV * 11) * dt; shove += shoveV * dt; return clamp(shove / 12 + .5) * 12 - 6;
	}

	var v = 0, tilt = 0, S = 0, near = false, last = 0, N = sheets.length, TURN = [-2.5, 2, -1.5, 2.6], done0 = 0;
	function load(i) { var s = sheets[i]; if (s && !s.ink.src) { s.ink.src = s.src; s.img.loading = 'eager'; } }   // pictures come one drawing ahead
	function draw(t, dt, calm) {
		var k = Math.min(N - 1, Math.floor(v)), q = v - k, done = v >= N; for (var j = 0; j <= k + 1; j++) load(j);
		sheets.forEach(function (s, i) {
			var up = done || i < k ? 1 : i === k ? soft(clamp((q - .86) / .14)) : 0, sway = Math.sin(t / 700 + i * 2) * 1.6, ink = i < k || done ? 1 : i === k ? clamp((q - .16) / .52) : 0, col = i < k || done ? 1 : i === k ? clamp((q - .64) / .2) : 0;
			var show = i <= k + 1 || done; s.el.style.display = show ? '' : 'none'; if (!show) return;
			put(s, mix(G.cx, s.hang.x, up), mix(G.cy, s.hang.y, up) - Math.sin(up * Math.PI) * H * .05, mix(TURN[i], sway * .6 + (i % 2 ? 3 : -3), up), mix(1, s.hang.k, up));
			s.el.style.zIndex = up > 0 && up < 1 ? 16 : i === k && !done ? 13 : i > k ? 12 : 11;
			paint(s, ink); s.img.style.setProperty('--b', col); s.img.style.setProperty('--da', col > 0 ? 1 : 0); s.el.classList.toggle('fertig', up === 1); s.el.classList.toggle('zeigt', col > .4 && up < .5);
		});
		// the brush pen
		var above = [jar.x, jar.y - jar.h * .4], inside = [jar.x + jar.h * .012, jar.y + jar.h * .2], s = sheets[k], r = TURN[k] * Math.PI / 180, to = function (e) { var x = (e[0] / s.w - .5) * s.W, y = (e[1] / s.h - .5) * s.H; return [G.cx + x * Math.cos(r) - y * Math.sin(r), G.cy + x * Math.sin(r) + y * Math.cos(r)]; }, drawing = false;
		if (done || tilt > 0) { var g = soft(clamp(done0 * 1.6)); brush(mix(tip[0], above[0], .1), mix(above[1], -H * .2, g), 10, false); }
		else if (q < .16) {
			var a = soft(clamp(q / .06)), b = soft(clamp((q - .06) / .035)), c = soft(clamp((q - .095) / .065)), st = to(at(s, 0));
			if (q < .06) brush(mix(jar.x - W * .03, above[0], a), mix(jar.y - H * .2, above[1], a), 12, false);
			else if (q < .095) brush(mix(above[0], inside[0], b), mix(above[1], inside[1], b), 7, false);
			else { var hop = Math.sin(c * Math.PI) * H * .1; brush(mix(inside[0], st[0], c), mix(inside[1], st[1], c) - hop - (c < .35 ? soft(c / .35) : 1) * (1 - c) * jar.h * .7, mix(7, 26, c), c > .5); drawing = c > .3; }
		} else if (q < .68) { var e = at(s, (q - .16) / .52), h = to(e); brush(h[0], h[1], 26 + Math.sin(t / 130) * 3 + (e[0] / s.w - .5) * 14, true); drawing = true; }
		else { var z = soft(clamp((q - .68) / .14)), en = to(at(s, 1)); brush(mix(en[0], jar.x - W * .03, z), mix(en[1], jar.y - H * .2, z) - Math.sin(z * Math.PI) * H * .06, mix(26, 12, z), z < .5); }
		brett.style.translate = '0 ' + (soft(clamp((v - N + .1) * 10)) * H * 1.1) + 'px'; drip(dt, drawing && !calm);
		// the end: the bottle falls over (a quarter of a second), the puddle rushes over the table
		var tp = clamp(tilt / .26), hit = tp * tp, lies = tilt > .26, wob = tilt === 0 ? label(dt) : 0, turn = 'rotate(' + (wob * .55 - 88 * hit) + 'deg)'; gh.style.transform = gv.style.transform = turn;
		gh.style.visibility = gv.style.visibility = lies ? 'hidden' : ''; gl.style.visibility = lies ? 'visible' : 'hidden'; if (lies) gl.style.transform = 'rotate(' + Math.sin(clamp((tilt - .26) / .3) * Math.PI * 3) * -2.4 * (1 - clamp((tilt - .26) / .3)) + 'deg)';
		if (wet) wet.male(soft(clamp((tilt - .22) / .78)));
	}
	function frame(t) {
		if (!near) { last = 0; return; } requestAnimationFrame(frame);
		var real = (t - (last || t)) / 1000, dt = Math.min(.05, real); last = t;
		var y = -sec.getBoundingClientRect().top / H, calm = root.classList.contains('calm'), z = clamp((y - STAIRS) / SHOW);
		S += (clamp(y / STAIRS) - S) * Math.min(1, dt * 9); if (Math.abs(clamp(y / STAIRS) - S) < .001) S = clamp(y / STAIRS);
		if (y < -.4) { v = tilt = done0 = 0; spots = []; }
		var pop = document.querySelector('dialog[open]');
		if (y > STAIRS * .85 && y < STAIRS + SHOW + SPILL + 1 && !calm && !pop) { if (v < N) v = Math.min(N, v + dt / SECONDS); else done0 += dt; }
		if (z * N > v) v = Math.min(N, v + Math.min(z * N - v, Math.max(dt * 1.6, (z * N - v) * dt * 3)));
		// not before the last drawing hangs: then after a moment, or as soon as you scroll on
		if (v >= N && (tilt > 0 || done0 > 1.6 || y > STAIRS + SHOW + .06)) tilt = Math.min(1, tilt + dt / 1.05); if (v < N) { tilt = 0; done0 = 0; }
		// walk down
		tc.style.opacity = clamp((1 - S) * 12); tc.style.visibility = S > .995 ? 'hidden' : ''; if (S <= .995) stairs(S * 15);
		var zoom = mix(.5, 1, soft(clamp(S * 1.04)));
		text.style.opacity = clamp(1.5 - S * 3.4); text.style.transform = 'translateY(' + S * H * .5 + 'px)'; text.style.visibility = S > .5 ? 'hidden' : '';
		var desk = clamp((S - .82) * 7); things.forEach(function (n) { n.style.opacity = desk; if (!n.classList.contains('kl-glas')) n.style.visibility = desk ? '' : 'hidden'; });
		if (stage) stage.male(calm ? 4000 : t, zoom, calm, wide ? 0 : soft(clamp((v - N + .08) * 9))); draw(t, dt, calm); if (!desk) gh.style.visibility = gv.style.visibility = 'hidden';
		flow();
	}
	function flow() { if (!shows) return; var m = clamp((H - shows.getBoundingClientRect().top) / (H * .85)); shows.style.setProperty('--ink', m); if (run) run.male(m); }
	new IntersectionObserver(function (e) {
		var was = near; near = e[e.length - 1].isIntersecting; if (!near || was) return;
		if (document.readyState === 'complete') start(); else addEventListener('load', start); load(0); load(1); [].forEach.call(sec.querySelectorAll('img'), function (i) { if (!i.closest('.blatt, .kl-room')) i.loading = 'eager'; });
		measure(); requestAnimationFrame(frame);
	}, { rootMargin: '70% 0px 90% 0px' }).observe(sec);
	addEventListener('resize', function () { if (near) measure(); else if (run) run.masse(); }); if (shows) shows.style.setProperty('--ink', 0);
	addEventListener('scroll', function () { if (!shows || near) return; var m = shows.getBoundingClientRect().top < innerHeight * .2 ? 1 : 0; shows.style.setProperty('--ink', m); if (run) run.male(m); }, { passive: true });
	/* for tests and films: KELLER.at(drawing 0 … 4, tilt 0 … 1) */
	window.KELLER = { at: function (a, b) { v = a; tilt = b || 0; done0 = b ? 2 : 0; } };
})();
