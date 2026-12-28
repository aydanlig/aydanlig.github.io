/* buehne.js – punk page: the stage in the basement, drawn with WebGL 2.
   The room is a rendered picture in three layers (dark room, light of the spots, colours of the wall). On top: Aydan's drawings as a band of bright stickers between two steel beams, moving spots with haze, shadows, the crowd as black silhouettes with a coloured edge.
   Two rooms: k2-… for wide windows, k2h-… for phones (the beams stand closer together).
   BUEHNE(canvas) gives { bereit, groesse(w, h, bh, unten, quer), male(t, zoom, ruhe) } or null when the browser cannot do it (then the still picture stays). */
window.BUEHNE = function (cv, ready) {
	var gl = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power' }); if (!gl) return null;
	var P = '/img/punk/keller/', HEAD = '#version 300 es\nprecision highp float;\n';
	/* one shared piece: how much light of spot i reaches the point p (stage pixels, y up) */
	var LICHT = 'uniform vec4 uS[4];uniform vec3 uF[4];uniform vec2 uR;uniform float uT;uniform sampler2D uN;' +
		'float rausch(vec2 p){return texture(uN,p).r;}' +
		'float kegel(int i,vec2 p,float weich){vec2 a=uS[i].xy,d=vec2(uS[i].z,0.)-a;float l=length(d);d/=l;vec2 q=p-a;float along=dot(q,d),w=abs(q.x*d.y-q.y*d.x),r=max(4.,along*uS[i].w);return smoothstep(1.+weich,1.-weich,w/r)*step(0.,along);}';
	function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, HEAD + src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; }
	function prog(v, f) { var p = gl.createProgram(), u = {}; gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); return { p: p, u: function (n) { return n in u ? u[n] : u[n] = gl.getUniformLocation(p, n); } }; }
	var FULL = 'in vec2 a;out vec2 p;uniform vec2 uR;void main(){p=a*uR;gl_Position=vec4(a*2.-1.,0.,1.);}';
	// a sticker: box (x, y of the foot, w, h), turn, lean
	var QUAD = 'in vec2 a;out vec2 p;out vec2 q;uniform vec2 uR;uniform vec4 uB;uniform vec3 uD;uniform vec4 uAt;uniform vec2 uO;void main(){vec2 v=(a-vec2(.5,0.))*uB.zw;v.x+=v.y*uD.y;v.y*=uD.z;float c=cos(uD.x),s=sin(uD.x);v=vec2(v.x*c+v.y*s,-v.x*s+v.y*c);p=uB.xy+v;q=uAt.xy+vec2(a.x,1.-a.y)*uAt.zw;vec2 o=p+uO;gl_Position=vec4(o/uR*2.-1.,0.,1.);}';
	var A, B, C, D, E;
	try {
		A = prog(FULL, 'in vec2 p;out vec4 o;' + LICHT + 'uniform sampler2D uBase,uLight,uFarbe;uniform vec4 uW;uniform vec3 uG[3];' +   // room: uW = left, bottom, width, height of the picture in stage pixels
			'void main(){vec2 t=(p-uW.xy)/uW.zw;t.y=1.-t.y;float tief=smoothstep(1.06,.99,t.y);t=clamp(t,.001,.999);vec3 b=texture(uBase,t).rgb;b*=b;vec3 l=texture(uLight,t).rgb;l*=l;vec3 c=texture(uFarbe,t).rgb;c*=c*1.6;' +
			'vec3 s=uG[0]*l.r+uG[1]*l.g+uG[2]*l.b;float all=l.r+l.g+l.b;for(int i=0;i<4;i++)s+=uF[i]*kegel(i,p,.3)*(all*1.5+.012);' +
			'vec3 x=b*.74+c*s*.84;o=vec4(sqrt(x)*tief,1.);}');
		B = prog(QUAD, 'in vec2 p;in vec2 q;out vec4 o;uniform sampler2D uA;uniform float uK;uniform vec4 uAt;void main(){vec2 z=(q-uAt.xy)/uAt.zw;float a=texture(uA,q,uK).a*smoothstep(0.,.16,z.y)*smoothstep(0.,.14,z.x)*smoothstep(1.,.86,z.x);o=vec4(0.,0.,0.,a*.72);}');   // shadow
		C = prog(QUAD, 'in vec2 p;in vec2 q;out vec4 o;' + LICHT + 'uniform sampler2D uA;uniform vec4 uAt;uniform vec3 uG[3];uniform vec2 uPx;' +   // sticker in the light
			'void main(){vec4 t=texture(uA,q);if(t.a<.02)discard;vec3 c=t.rgb/t.a;c*=c;vec2 z=(q-uAt.xy)/uAt.zw;vec3 s=vec3(.030,.036,.062)+(uG[0]+uG[1]+uG[2])*.16;vec3 rand=vec3(0.);' +
			'float up=t.a-texture(uA,q-vec2(0.,uPx.y*3.5)).a,le=t.a-texture(uA,q-vec2(uPx.x*3.5,0.)).a,ri=t.a-texture(uA,q+vec2(uPx.x*3.5,0.)).a;float w=1.+.22*sin(z.x*5.2+.6)+.1*sin(z.y*9.+z.x*3.);' +   // edge towards the lamp, paper is never quite flat
			'for(int i=0;i<4;i++){float k=kegel(i,p,.55);float dir=sign(uS[i].x-p.x);s+=uF[i]*k*w*(1.25-.75*z.y*0.-.35*z.y);rand+=uF[i]*(.35+k)*(max(0.,up)+max(0.,dir>0.?ri:le)*.7);float gl=pow(max(0.,k),3.)*smoothstep(.10,.0,abs(fract(z.x*.8+z.y*.35-uS[i].z/uR.x*1.7)-.5));s+=uF[i]*gl*.25;}' +
			's=mix(vec3(dot(s,vec3(.4,.45,.15))),s,.62);vec3 x=c*(vec3(.80,.78,.80)+s*.50)+rand*.7;o=vec4(sqrt(min(x,vec3(1.)))*t.a,t.a);}');   // bright by themselves, the lamps only colour them
		D = prog(FULL, 'in vec2 p;out vec4 o;' + LICHT + 'uniform float uZ;void main(){vec3 s=vec3(0.);float f=rausch(p/uR.y*.42+vec2(uT*.013,-uT*.006)),g=rausch(p/uR.y*.95-vec2(uT*.021,uT*.004));float n=.35+f*g*2.4;' +   // light in the haze
			'for(int i=0;i<4;i++){vec2 a=uS[i].xy,d=normalize(vec2(uS[i].z,0.)-a);vec2 q=p-a;float al=dot(q,d);float k=kegel(i,p,.75);s+=uF[i]*k*n*exp(-al/uR.y*2.1)*.27;float r=length(q)/uR.y;s+=uF[i]*(.0011/(r*r+.0006))*.55;}' +
			'float low=smoothstep(.42*uZ,.0,p.y/uR.y);s+=(uF[0]+uF[1]+uF[2]+uF[3])*low*n*.05;o=vec4(sqrt(s),1.);}');
		E = prog('in vec2 a;out vec2 q;out vec2 p;uniform vec2 uR;uniform vec4 uB;void main(){p=uB.xy+a*uB.zw;q=vec2(a.x,1.-a.y);gl_Position=vec4(p/uR*2.-1.,0.,1.);}',   // crowd: every head jumps on its own
			'in vec2 q;in vec2 p;out vec4 o;uniform sampler2D uA;uniform float uM,uH,uT;float hop(float k){return abs(sin(uT*4.4+k*2.399+uH*1.7))*(.5+.5*fract(k*.618))*.085*uM;}' +
			'void main(){float n=5.,x=q.x*n,k=floor(x),f=smoothstep(.36,.64,fract(x));float h=mix(hop(k),hop(k+1.),f);vec2 z=vec2(q.x,q.y+h-.05);vec4 t=texture(uA,z);if(z.y<0.)t=vec4(0.);if(z.y>.99)t=texture(uA,vec2(z.x,.985));vec3 c=t.rgb/max(t.a,.01);float e=max(c.r,max(c.g,c.b));c=mix(vec3(.012,.008,.016),c*1.12,smoothstep(.16,.5,e));o=vec4(c*t.a,t.a);}');   // black, only the painted edge is coloured
	} catch (e) { if (window.console) console.warn('Bühne: ' + e.message); return null; }

	var buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
	gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
	function param(mip, wrap) { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap); }
	var open = 11, me = { bereit: false }, T = {};
	function tex(name, file) {
		var t = T[name] = gl.createTexture(), i = new Image(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); param(false, gl.CLAMP_TO_EDGE);
		i.onload = function () { gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i); gl.generateMipmap(gl.TEXTURE_2D); param(true, gl.CLAMP_TO_EDGE); t.w = i.naturalWidth; t.h = i.naturalHeight; if (!--open) { me.bereit = true; if (ready) ready(); } };
		i.src = P + file;
	}
	tex('band', 'band.webp'); ['1', '2', '3', '4'].forEach(function (n) { tex('l' + n, 'leute-' + n + '.webp'); }); [['base', 'dunkel'], ['light', 'licht'], ['farbe', 'farbe']].forEach(function (n) { tex(n[0], 'k2-' + n[1] + '.webp'); tex(n[0] + 'h', 'k2h-' + n[1] + '.webp'); });
	/* smoke: soft noise that repeats */
	(function () {
		var n = 128, d = new Uint8Array(n * n * 4), seed = 7; function r() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; } var f = new Float32Array(n * n), amp = .5;
		for (var g = 4; g <= 64; g *= 2) { var v = []; for (var i = 0; i < g * g; i++) v.push(r()); for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) { var a = x / n * g, b = y / n * g, x0 = a | 0, y0 = b | 0, u = a - x0, w = b - y0; u = u * u * (3 - 2 * u); w = w * w * (3 - 2 * w); var q = function (i, j) { return v[(j % g) * g + i % g]; }; f[y * n + x] += amp * ((q(x0, y0) * (1 - u) + q(x0 + 1, y0) * u) * (1 - w) + (q(x0, y0 + 1) * (1 - u) + q(x0 + 1, y0 + 1) * u) * w); } amp *= .55; }
		for (i = 0; i < n * n; i++) { d[i * 4] = Math.max(0, Math.min(255, (f[i] - .28) * 1.75 * 255)); d[i * 4 + 3] = 255; } T.n = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, T.n); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, n, n, 0, gl.RGBA, gl.UNSIGNED_BYTE, d); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.generateMipmap(gl.TEXTURE_2D); param(true, gl.REPEAT);
	})();

	var W = 1, H = 1, BH = 1, UNTEN = 0, QUER = true, K = 1, scale = 1, slow = 0, lastT = 0;
	/* the band: place in band.webp (x, w of 1), x on the stage, foot, height (parts of the room's height), beat */
	var BAND = window.BUEHNE_BAND || [];
	var COL = [[1, .055, .34], [.42, 1, .02], [1, .17, .012], [1, .06, .5], [.16, .28, 1], [1, .5, .12]];   // pink, lime, orange, pink, blue, warm
	me.groesse = function (w, h, bh, unten, quer) { W = w; H = h; BH = bh; UNTEN = unten; QUER = quer; K = Math.min(1.3, window.devicePixelRatio || 1, 1700 / w) * scale; cv.width = Math.round(w * K); cv.height = Math.round(h * K); };
	me.male = function (t, zoom, ruhe, nah) {   // nah 0 … 1: phones, at the end the stage comes closer
		if (!me.bereit) return; var s = t / 1000, dt = t - lastT; lastT = t;
		if (dt > 0 && dt < 400 && !ruhe) { slow = slow * .95 + dt * .05; if (slow > 46 && scale > .45) { scale *= .75; slow = 20; me.groesse(W, H, BH, UNTEN, QUER); } }   // slow machine: fewer points
		zoom *= 1 + .3 * (nah || 0); var w = cv.width, h = cv.height, bh = BH * K * zoom, bw = bh * (QUER ? 1.7982 : 0.9348), cx = w * .5, cy = UNTEN * K * (1 - (nah || 0)) + BH * K * (.4 - (QUER ? .20 : .06) * Math.max(0, 1 - zoom)), x0 = cx - bw / 2, y0 = cy - bh * .4, floor = y0 + bh * .118;
		gl.viewport(0, 0, w, h); gl.disable(gl.BLEND);
		var S = new Float32Array(16), F = new Float32Array(12), G = new Float32Array(9), i, p, mid = w * .5, half = QUER ? Math.min(w * .42, bw * .33) : w * .42;
		for (i = 0; i < 4; i++) {
			var u = [-1, -.36, .36, 1][i], sw = Math.sin(s * (.52 + i * .07) + i * 1.9) * .62, on = .62 + .38 * Math.sin(s * 1.31 + i * 1.57), c = COL[(i + Math.floor(s / 5.5 + i * .25)) % 4], c2 = COL[(i + Math.floor(s / 5.5 + i * .25) + 1) % 4], m = Math.min(1, ((s / 5.5 + i * .25) % 1) * 6); c = i === 2 ? [1, .74, .44] : [c[0] * m + COL[(i + Math.floor(s / 5.5 + i * .25) + 3) % 4][0] * (1 - m), c[1] * m + COL[(i + Math.floor(s / 5.5 + i * .25) + 3) % 4][1] * (1 - m), c[2] * m + COL[(i + Math.floor(s / 5.5 + i * .25) + 3) % 4][2] * (1 - m)];
			S[i * 4] = mid + u * half * .92; S[i * 4 + 1] = y0 + bh * .935; S[i * 4 + 2] = mid + (u * .72 + sw * .5) * half; S[i * 4 + 3] = (i === 2 ? .24 : .17) * (QUER ? 1 : .55); for (p = 0; p < 3; p++) F[i * 3 + p] = c[p] * on * (i === 2 ? .85 : 1.15) * (QUER ? 1 : .8);
		}
		for (i = 0; i < 3; i++) { var gc = [COL[0], COL[1], COL[2]][i], gi = .16 + .13 * Math.sin(s * .9 + i * 2.1); for (p = 0; p < 3; p++) G[i * 3 + p] = gc[p] * gi; }
		function use(P) { gl.useProgram(P.p); gl.uniform2f(P.u('uR'), w, h); gl.uniform1f(P.u('uT'), s); gl.uniform4fv(P.u('uS[0]'), S); gl.uniform3fv(P.u('uF[0]'), F); gl.uniform3fv(P.u('uG[0]'), G); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, T.n); gl.uniform1i(P.u('uN'), 7); }
		function bind(P, n, t, k) { gl.activeTexture(gl.TEXTURE0 + k); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(P.u(n), k); }
		use(A); bind(A, 'uBase', QUER ? T.base : T.baseh, 0); bind(A, 'uLight', QUER ? T.light : T.lighth, 1); bind(A, 'uFarbe', QUER ? T.farbe : T.farbeh, 2); gl.uniform4f(A.u('uW'), x0, y0, bw, bh); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
		gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
		// the stickers: they nod on the beat, jump, lean
		var L = BAND.map(function (b, i) {
			var beat = s * 2.1 * b.beat + i, nod = Math.sin(beat * Math.PI), hop = Math.pow(Math.abs(Math.sin(beat * Math.PI / 2)), 2) * b.hop, x = QUER ? cx + b.q * bw : cx + (b.px * w - cx) * (.5 + .5 * zoom), hh = bh * b.h * (QUER ? 1 : .86);
			return { x: x, y: floor + bh * b.y + hop * bh * .035, w: hh * b.a, h: hh, r: nod * b.lean, l: Math.sin(beat * Math.PI * .5) * .03, q: 1 - (1 - Math.abs(nod)) * .025, at: b.at, hide: !QUER && b.px > 9 };
		}).filter(function (b) { return !b.hide; });
		function box(P, b, ox, oy) { gl.uniform4f(P.u('uB'), b.x, b.y, b.w, b.h); gl.uniform3f(P.u('uD'), b.r, b.l, b.q); gl.uniform4f(P.u('uAt'), b.at[0], 0, b.at[1], 1); gl.uniform2f(P.u('uO'), ox, oy); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
		L.forEach(function (b) {
			use(B); bind(B, 'uA', T.band, 0); gl.uniform1f(B.u('uK'), 3.6); [0, 3].forEach(function (i) { var off = (b.x - S[i * 4]) / w; box(B, b, off * bh * .16 + (i ? 6 : -6) * K, -bh * .02); });
			use(C); bind(C, 'uA', T.band, 0); gl.uniform2f(C.u('uPx'), 1 / (T.band.w || 1), 1 / (T.band.h || 1)); box(C, b, 0, 0);
		});
		use(D); gl.uniform1f(D.u('uZ'), zoom); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
		gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); use(E); gl.uniform1f(E.u('uM'), ruhe ? 0 : 1);
		[[T.l1, .37, .135, 0, 0], [T.l2, .37, .115, 1, .13], [T.l3, .43, .02, 2, .05], [T.l4, .43, .0, 3, -.12]].forEach(function (r) { var rh = bh * r[1], rw = rh * 3.158, n = Math.ceil(w / rw + .3), k; bind(E, 'uA', r[0], 0); gl.uniform1f(E.u('uH'), r[3]); for (k = 0; k < n; k++) { gl.uniform4f(E.u('uB'), cx - rw * n / 2 + (k + r[4]) * rw, y0 + bh * r[2] - bh * .10, rw, rh); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); } });
	};
	cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); me.bereit = false; cv.style.display = 'none'; });
	return me;
};
