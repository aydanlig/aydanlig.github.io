/* buehne.js – punk page: the stage in the basement, a flat picture in layers on a 2D canvas.
   Back to front: the room (img/punk/keller/raum.webp, raum-h.webp for phones: brick wall, amps, mics, loose cables, two steel beams), flat beams of light, Aydan's drawings as the band (band.webp, bright cut-outs with a flat shadow), light over them, the crowd as black silhouettes with a coloured edge.
   BUEHNE(canvas, ready) gives { bereit, groesse(w, h, bh, unten, quer), male(t, zoom, ruhe, nah) }. bh = height of the room picture, unten = space below it, quer = wide window. */
window.BUEHNE = function (cv, ready) {
	var c = cv.getContext('2d', { alpha: false }); if (!c) return null;
	var P = '/img/punk/keller/', T = {}, open = 7, me = { bereit: false }, W = 1, H = 1, BH = 1, UNTEN = 0, QUER = true, K = 1, schatten = null, BAND = window.BUEHNE_BAND || [];
	['raum', 'raum-h', 'band', 'leute-1', 'leute-2', 'leute-3', 'leute-4'].forEach(function (n) { var i = T[n] = new Image(); i.onload = function () { if (n === 'band') { schatten = document.createElement('canvas'); schatten.width = i.naturalWidth; schatten.height = i.naturalHeight; var x = schatten.getContext('2d'); x.drawImage(i, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#0B0B0B'; x.fillRect(0, 0, schatten.width, schatten.height); } if (!--open) { me.bereit = true; if (ready) ready(); } }; i.src = P + n + '.webp'; });
	var FARBE = ['255,45,149', '184,255,31', '255,107,26', '255,45,149', '122,108,255', '184,255,31'];
	me.groesse = function (w, h, bh, unten, quer) { W = w; H = h; BH = bh; UNTEN = unten; QUER = quer; K = Math.min(1.5, window.devicePixelRatio || 1, 1900 / w); cv.width = Math.round(w * K); cv.height = Math.round(h * K); };
	me.male = function (t, zoom, ruhe, nah) {   // nah 0 … 1: phones, at the end the stage comes closer
		if (!me.bereit) return; zoom *= 1 + .3 * (nah || 0);
		var s = t / 1000, w = cv.width, h = cv.height, bh = BH * K * zoom, bw = bh * (QUER ? 1.8 : .935), cx = w * .5, cy = UNTEN * K * (1 - (nah || 0)) + BH * K * (.4 - (QUER ? .20 : .06) * Math.max(0, 1 - zoom)), x0 = cx - bw / 2, base = h - (cy - bh * .4), floor = base - bh * .118, half = QUER ? Math.min(w * .40, bw * .29) : w * .40, i;   // base = lower edge of the room, from the top
		c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.fillStyle = '#0E0810'; c.fillRect(0, 0, w, h);
		c.drawImage(T[QUER ? 'raum' : 'raum-h'], x0, base - bh, bw, bh);
		c.fillStyle = 'rgba(8,3,14,.34)'; c.fillRect(0, 0, w, h);   // the room stays dark, the band does not
		/* four lamps: colour changes slowly, they swing */
		var L = [0, 1, 2, 3].map(function (i) { var u = [-1, -.36, .36, 1][i], sw = Math.sin(s * (.52 + i * .07) + i * 1.9), on = .72 + .28 * Math.sin(s * 1.31 + i * 1.57); return { x: cx + u * half, y: base - bh * .9, z: cx + (u * .62 + sw * .34) * half, b: bh * (i % 3 ? .15 : .12), c: FARBE[(i + Math.floor(s / 5.5 + i * .25)) % 6], a: on }; });
		function beam(l, a, g) { c.fillStyle = 'rgba(' + l.c + ',' + (a * l.a).toFixed(3) + ')'; c.beginPath(); c.moveTo(l.x - bh * .010, l.y); c.lineTo(l.x + bh * .010, l.y); c.lineTo(l.z + l.b * g, floor + bh * .06); c.lineTo(l.z - l.b * g, floor + bh * .06); c.closePath(); c.fill(); }
		c.globalCompositeOperation = 'screen'; L.forEach(function (l) { beam(l, .34, 1); beam(l, .26, .58); c.fillStyle = 'rgba(' + l.c + ',' + .5 * l.a + ')'; c.beginPath(); c.ellipse(l.z, floor + bh * .06, l.b, l.b * .17, 0, 0, 7); c.fill(); }); c.globalCompositeOperation = 'source-over';
		/* the band: they nod on the beat, jump, lean */
		var B = BAND.map(function (b, i) { var beat = s * 2.1 * b.beat + i, nod = Math.sin(beat * Math.PI), hh = bh * b.h * (QUER ? 1.06 : .9); return { x: QUER ? cx + b.q * bw : cx + (b.px * w - cx) * (.5 + .5 * zoom), y: floor + bh * .035 - bh * b.y - Math.pow(Math.sin(beat * Math.PI / 2), 2) * b.hop * bh * .035, w: hh * b.a, h: hh, r: nod * b.lean, q: 1 - (1 - Math.abs(nod)) * .025, at: b.at, weg: !QUER && b.px > 9 }; }).filter(function (b) { return !b.weg; });
		B.forEach(function (b) { [[schatten, bh * .016, bh * .012, .6], [T.band, 0, 0, 1]].forEach(function (z) { var im = z[0], iw = T.band.naturalWidth; c.save(); c.globalAlpha = z[3]; c.translate(b.x + z[1], b.y + z[2]); c.rotate(b.r); c.scale(1, b.q); c.drawImage(im, b.at[0] * iw, 0, b.at[1] * iw, T.band.naturalHeight, -b.w / 2, -b.h, b.w, b.h); c.restore(); }); });
		c.globalCompositeOperation = 'screen'; L.forEach(function (l) { beam(l, .11, 1); }); c.globalCompositeOperation = 'source-over';
		/* lamp housings */
		L.forEach(function (l) { c.save(); c.translate(l.x, l.y - bh * .012); c.rotate(Math.atan2(l.x - l.z, floor - l.y)); var g = bh * .026; c.fillStyle = 'rgb(' + l.c + ')'; c.strokeStyle = '#0B0B0B'; c.lineWidth = Math.max(2, bh * .007); c.lineJoin = 'round'; c.beginPath(); c.moveTo(-g * .55, -g * 1.7); c.lineTo(g * .55, -g * 1.7); c.lineTo(g, g * .6); c.lineTo(-g, g * .6); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#FBF8F0'; c.fillRect(-g * .8, g * .45, g * 1.6, g * .4); c.strokeRect(-g * .8, g * .45, g * 1.6, g * .4); c.restore(); });
		/* the crowd jumps, each row on its own beat */
		[['leute-1', .42, .085, .84, 0], ['leute-2', .42, .065, .63, .3], ['leute-3', .47, -.02, .72, .5], ['leute-4', .47, -.04, .84, .2]].forEach(function (r) { var rh = bh * r[1], rw = rh * 3.158, n = Math.ceil(w / rw / 2 - .5) * 2 + 1, hop = ruhe ? 0 : Math.pow(Math.sin((s + r[4]) / r[3] * Math.PI / 2), 2) * bh * .042, y = base - bh * r[2] - hop, k; for (k = 0; k < n; k++) c.drawImage(T[r[0]], cx - rw * n / 2 + k * rw, y - rh, rw + 1, rh); c.fillStyle = '#0B0610'; });
		if (base < h) { c.fillStyle = '#0B0610'; c.fillRect(0, base - bh * .01, w, h); }
		/* tall windows (phones): the crowd goes on towards us, so nothing stays empty under the stage. Every row is bigger and closer */
		for (var y0 = base, g = .44, m = 0; !QUER && y0 < h - bh * .02 && m < 6; m++) {
			var qh = bh * g, qw = qh * 3.158; y0 += qh * .36;
			[0, 1].forEach(function (v) {   // two pictures per row, moved against each other, so there are no holes
				var a0 = cx - qw / 2 + ([.11, -.23, .31, -.08][m % 4] + v * .47) * qw, y1 = y0 + v * bh * .03 - (ruhe ? 0 : Math.pow(Math.sin((s + m * .27 + v * .4) / (.7 + m * .05) * Math.PI / 2), 2) * bh * .04), q;
				for (q = -2; q < 3; q++) if (a0 + q * qw < w && a0 + (q + 1) * qw > 0) c.drawImage(T['leute-' + [4, 1, 3, 2][(m + v * 2) % 4]], a0 + q * qw, y1 - qh, qw + 1, qh);
				c.fillStyle = '#0B0610'; c.fillRect(0, y1 - bh * .01, w, h);
			});
			g *= 1.12;
		}
	};
	return me;
};
