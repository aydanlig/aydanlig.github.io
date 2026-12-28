/* tinte.js – punk page: wet black ink, drawn with WebGL (edges, thickness and reflections are worked out per point).
   TINTE(canvas, drops) gives { male(amount), masse() }. With drops = ink that runs down from the top edge (over the calendar), without = the puddle that spreads over the table from right to left. null = browser cannot do it. */
window.TINTE = function (cv, drops) {
	var gl = cv.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true }); if (!gl) return null;
	var N = drops ? drops.length : 1, V = '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a*2.-1.,0.,1.);}';
	var F = '#version 300 es\nprecision highp float;out vec4 o;uniform vec2 uR;uniform float uK,uM;uniform vec4 uD[' + N + '];' +
		'float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}' +
		'float w(float x){return sin(x*.0127+1.)*.5+sin(x*.0313+.4)*.3+sin(x*.071+2.)*.12;}' +
		(drops ?
			'float feld(vec2 p){float d=p.y-(26.+w(p.x)*17.)*uM;for(int i=0;i<' + N + ';i++){vec4 e=uD[i];if(e.z<1.||abs(p.x-e.x)>e.y*3.+40.)continue;float t=clamp(p.y/e.z,0.,1.);float x=e.x+sin(p.y*.012+e.x)*e.y*.16*t;float r=e.y*(.5+.42*exp(-p.y/34.)+.10*sin(p.y*.021+e.x*3.)*(1.-t)+.34*smoothstep(1.-e.y*2.6/max(e.z,1.),1.,t));vec2 q=vec2(p.x-x,p.y-min(p.y,e.z));d=smin(d,length(q)-r,16.);}return d;}' :
			'float feld(vec2 p){float x=p.x/uR.x*uK,H=uR.y/uK,x0=p.x/(uR.x/uK)-.70,far=(x0<0.?-x0:x0*2.1)+.02*sin(p.y*.045+x0*9.)+.012*sin(p.y*.11+1.);float f=uM*.95;float s=smoothstep(f,f-.15,far)*step(.001,uM);float h=H*(.60+w(p.x*1.1)*.16)*sqrt(s);return ((H-p.y)-h)*.8;}') +
		'void main(){vec2 p=vec2(gl_FragCoord.x,uR.y-gl_FragCoord.y)/uK;float d=feld(p),s=feld(p-vec2(9.,13.));float a=smoothstep(.8,-.8,d),sh=smoothstep(15.,-7.,s)*.42;' +
		'if(a<.003){o=vec4(0.,0.,0.,sh);return;}vec2 g=vec2(feld(p+vec2(1.,0.))-d,feld(p+vec2(0.,1.))-d);float R=' + (drops ? '9.' : '20.') + ',t=clamp(-d/R,0.,1.),q=1.-t;vec3 n=normalize(vec3(g*q*q*1.5+vec2(sin(p.x*.05+p.y*.017),cos(p.y*.043+p.x*.02))*.05*t,.25+t));' +
		'vec3 c=vec3(.010,.009,.013);float l=dot(n,normalize(vec3(-.62,-.42,.66)));c+=vec3(.92,.90,1.)*smoothstep(.90,.985,l)*.85;c+=vec3(.55,.58,.75)*smoothstep(.62,.9,l)*.10;c+=vec3(1.,.18,.58)*smoothstep(.80,.97,dot(n,normalize(vec3(.86,.12,.42))))*.75;c+=vec3(1.,.45,.12)*smoothstep(.90,.99,dot(n,normalize(vec3(.1,.80,.5))))*.5;' +
		'o=vec4(c*a,a+(1.-a)*sh);}';
	function sh(t, s) { var x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; }
	var P = gl.createProgram(); try { gl.attachShader(P, sh(gl.VERTEX_SHADER, V)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, F)); gl.bindAttribLocation(P, 0, 'a'); gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(P)); } catch (e) { if (window.console) console.warn('Tinte: ' + e.message); return null; }
	gl.useProgram(P); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
	var u = function (n) { return gl.getUniformLocation(P, n); }, W = 1, H = 1, K = 1, was = -1, small = 1;
	return {
		masse: function () { W = cv.clientWidth; H = cv.clientHeight; small = W < 860 ? .66 : 1; K = Math.min(1, (window.devicePixelRatio || 1), 1500 / W); cv.width = Math.max(1, Math.round(W * K)); cv.height = Math.max(1, Math.round(H * K)); was = -1; },
		male: function (m) {
			if (Math.abs(m - was) < .0008) return; was = m; gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(u('uR'), cv.width, cv.height); gl.uniform1f(u('uK'), K); gl.uniform1f(u('uM'), drops ? Math.min(1, m * 5) : m);
			if (drops) { var d = new Float32Array(N * 4); drops.forEach(function (e, i) { d.set([e[0] / 100 * W, e[1] * small, Math.min(1, m * e[3]) * e[2] * (small < 1 ? .62 : 1), 0], i * 4); }); gl.uniform4fv(u('uD[0]'), d); }
			gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); if (m > 0) gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
		}
	};
};
