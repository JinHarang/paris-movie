import {THREE, NOISE} from './core.js';
import * as T from './tex.js';
export const shared = {uTime: {value: 0}, uNight: {value: 0}, uWind: {value: 1}};
const patch = (mat, {vert = '', head = '', frag = [], key}) => { mat.onBeforeCompile = (s) => { Object.assign(s.uniforms, shared, mat.userData.u || {}); s.vertexShader = `uniform float uTime,uWind; varying vec3 vWP; varying vec2 vQ; varying vec3 vWN; varying float vId;\n${s.vertexShader}`.replace('#include <project_vertex>', `vec4 mvPosition=vec4(transformed,1.);
#ifdef USE_INSTANCING
mvPosition=instanceMatrix*mvPosition;
#endif
vec4 wPos=modelMatrix*mvPosition; ${vert} vWP=wPos.xyz; vQ=uv; vec3 wn0=objectNormal;
#ifdef USE_INSTANCING
wn0=mat3(instanceMatrix)*wn0; vId=fract(sin(dot(instanceMatrix[3].xz,vec2(12.98,78.23)))*4375.85);
#else
vId=.5;
#endif
vWN=normalize(mat3(modelMatrix)*wn0); mvPosition=viewMatrix*wPos; gl_Position=projectionMatrix*mvPosition;`).replace('#include <worldpos_vertex>', 'vec4 worldPosition=wPos;'); s.fragmentShader = `uniform float uTime,uNight; varying vec3 vWP; varying vec2 vQ; varying vec3 vWN; varying float vId;\n${NOISE}${head}\n${s.fragmentShader}`; for (const [a, b] of frag) s.fragmentShader = s.fragmentShader.replace(`#include <${a}>`, `#include <${a}>\n${b}`); }; mat.customProgramCacheKey = () => key; return mat; };
const SWAY = `{ float g=.6+.4*sin(uTime*.7+wPos.z*.05); float k=smoothstep(.6,4.,position.y)*uWind; wPos.xyz+=k*g*vec3(sin(uTime*1.6+wPos.z*.6+wPos.y)*.05+sin(uTime*4.7+wPos.y*5.+wPos.x*4.)*.015,sin(uTime*3.9+wPos.x*5.)*.014,cos(uTime*1.9+wPos.y*1.3)*.04); }`;
export const makeMats = () => {
	const std = (p) => new THREE.MeshStandardMaterial({vertexColors: true, roughness: 0.85, ...p}), lat = T.lattice();
	const leaf = (map) => { const m = patch(std({map, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.75}), {vert: SWAY, key: 'leaf', frag: [['lights_fragment_end', 'reflectedLight.directDiffuse*=1.12; reflectedLight.indirectDiffuse*=1.15;'], ['normal_fragment_begin', 'normal=normalize(mix(normal,normalize((viewMatrix*vec4(vWN,0.)).xyz),.85));']]}); const d = new THREE.MeshDepthMaterial({depthPacking: THREE.RGBADepthPacking, map, alphaTest: 0.45, side: THREE.DoubleSide}); m.userData.depth = d; return m; };
	const m = {
		plain: std({}), two: std({side: THREE.DoubleSide}), metal: std({roughness: 0.32, metalness: 0.85}), glossy: std({roughness: 0.28}),
		tile: std({roughness: 0.62}), stone: std({...T.stone(), bumpScale: 3}), paver: std({...T.paver(), bumpScale: 2.5}), brick: std({...T.brick(), bumpScale: 2.5}), plaster: std({...T.plaster(), bumpScale: 1.2}), wood: std({...T.wood(), bumpScale: 1, roughness: 0.7}),
		road: std({roughness: 0.34}), glass0: std({roughness: 0.08, metalness: 0.4}), paint: new THREE.MeshPhysicalMaterial({vertexColors: true, roughness: 0.35, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.06}),
		dan: std({map: T.dancheong(), roughness: 0.7}), lattice: std({map: lat.map, bumpMap: lat.bumpMap, bumpScale: 2, emissiveMap: lat.emissiveMap, emissive: '#ffffff', emissiveIntensity: 0}),
		lamp: new THREE.MeshBasicMaterial({vertexColors: true}), glow: new THREE.MeshBasicMaterial({vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide}),
		cherry: leaf(T.leafTex.cherry()), broad: leaf(T.leafTex.broad()), ginkgo: leaf(T.leafTex.ginkgo()), maple: leaf(T.leafTex.maple()), pine: leaf(T.leafTex.pine()),
		// 빌딩: 창문 격자, 밤에 하나둘 켜진다
		// 창 모양은 건물마다 다르다: 0 뚫린 창 1 띠창 2 유리벽 3 세로창 4 아파트. vColor가 건물의 번호 노릇을 한다
		facade: patch(std({roughness: 0.8}), {key: 'facade', head: 'float gWin,gLit; vec3 gCol;', frag: [['color_fragment', `float roofy=step(.5,abs(vWN.y)); float sd=floor(dot(vColor,vec3(911.,577.,337.))*4.); float a1=fract(sd*.6180),a2=fract(sd*.3719),a3=fract(sd*.7548),a4=fract(sd*.5497); float st=floor(a1*5.);
			vec2 cs=st<.5?vec2(1.7+a2*1.5,3.1+a3*.3):st<1.5?vec2(2.2+a2*2.,3.4+a3*.4):st<2.5?vec2(1.2+a2*.8,3.6+a3*.6):st<3.5?vec2(.95+a2*.7,3.4+a3*.4):vec2(3.3+a2*1.2,2.9);
			vec4 mg=st<.5?vec4(.16+a4*.12,.26,.16+a4*.12,.18):st<1.5?vec4(.012,.3+a4*.12,.012,.1):st<2.5?vec4(.03,.04+a4*.16,.03,.03):st<3.5?vec4(.2+a4*.1,.05,.2+a4*.1,.05):vec4(.07,.2+a4*.14,.07+a4*.2,.14);
			vec2 ce=vQ/cs, gg=fract(ce), id=floor(ce)+sd; vec2 fw=max(fwidth(ce),1e-4); vec2 w0=smoothstep(mg.xy-fw,mg.xy+fw,gg)*(1.-smoothstep(1.-mg.zw-fw,1.-mg.zw+fw,gg)); float area=(1.-mg.x-mg.z)*(1.-mg.y-mg.w);
			gWin=w0.x*w0.y*(1.-roofy); float far=smoothstep(.3,.9,max(fw.x,fw.y)); float mu=st<2.5&&st>1.5?1.5:st>3.5?.33:.5; float ml=min(abs(gg.x-mu),st>3.5?abs(gg.x-.66):9.); gWin*=1.-(1.-smoothstep(.014,.014+fw.x,ml))*.8*(1.-far); gWin=mix(gWin,area*(1.-roofy),far);
			float hh=h21(id*1.37+.5)*mix(.7,.4,step(.5,st)*step(st,3.5))+h21(vec2(id.y*.71,sd))*mix(.3,.6,step(.5,st)*step(st,3.5)); gLit=mix(smoothstep(-.01,.01,hh-(1.-uNight*(.24+.3*a3))),uNight*(.16+.2*a3),far); float tone=h21(id+9.1); float cool=st>3.5?.08:st<.5?.18:a2; gCol=mix(mix(vec3(1.,.62,.30),vec3(1.,.82,.58),h21(id+3.3)),vec3(.80,.92,1.),step(1.-cool*.8,h21(vec2(id.y,sd)+tone*.3)))*(.35+tone*.75);
			float slab=(1.-smoothstep(.04,.04+fw.y,gg.y))*(1.-far)*(1.-roofy), blind=step(gg.y,1.-.62*h21(id+4.7)*step(.5,h21(id+2.3))); if(st>1.5&&st<2.5) blind=max(blind,step(.3,h21(id+7.7))); gLit*=mix(.45,1.,blind); vec3 gt=mix(mix(vec3(.05,.08,.11),vec3(.06,.11,.10),step(.4,a4)),vec3(.12,.09,.07),step(.8,a4)); float sh=smoothstep(1.-mg.w-.16,1.-mg.w,gg.y)*(1.-far);
			diffuseColor.rgb=mix(diffuseColor.rgb*(.88+.24*vn(vWP.xy*.4+vWP.z)-.1*smoothstep(6.,0.,vWP.y)*vn(vWP.xz*1.7))*(1.-slab*.3),mix(vec3(.30,.29,.26)*(.7+.6*h21(id+5.5)),gt*(1.+tone)*(1.-sh*.6),mix(1.,blind,1.-far)),gWin);`], ['roughnessmap_fragment', 'roughnessFactor=mix(roughnessFactor,.07,gWin);'], ['metalnessmap_fragment', 'metalnessFactor=mix(0.,.35,gWin);'], ['emissivemap_fragment', 'totalEmissiveRadiance+=gCol*gWin*gLit*uNight*(.35+.65*h21(id+6.6))*(.35+.85*smoothstep(.25,.85,gg.y))*(.55+.45*smoothstep(.2,.9,gg.y));']]}),
		// 가게 안: 제 색으로 은은하게 밝다
		inside: patch(std({roughness: 0.75}), {key: 'inside', head: 'uniform float uGlow;', frag: [['emissivemap_fragment', 'totalEmissiveRadiance+=vColor*vec3(1.,.86,.66)*uGlow;']]}),
		// 땅과 산
		terrain: patch(std({roughness: 0.96}), {key: 'terrain', frag: [['color_fragment', `float t1=fbm(vWP.xz*.11),t2=fbm(vWP.xz*.9+3.); diffuseColor.rgb*=.62+t1*.5+t2*.42;`], ['normal_fragment_maps', `{ float e=.35; vec2 q=vWP.xz*.9; float n0=fbm(q),n1=fbm(q+vec2(e,0.)),n2=fbm(q+vec2(0.,e)); vec3 wn=normalize(vWN+vec3(n0-n1,0.,n0-n2)*1.1); normal=normalize((viewMatrix*vec4(wn,0.)).xyz); }`]]}),
	};
	const phys = (p) => new THREE.MeshPhysicalMaterial({vertexColors: true, ...p});
	m.porc = phys({roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.25}); m.enamel = phys({roughness: 0.34, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.12}); m.gold = phys({roughness: 0.24, metalness: 1}); m.silk = phys({roughness: 0.5, clearcoat: 0.35, clearcoatRoughness: 0.4, side: THREE.DoubleSide});
	// 창유리: 색은 창문 번호. 밤이 오면 하나둘 켜진다
	m.pane = patch(std({roughness: 0.08, metalness: 0.3}), {key: 'pane', head: 'float gL; vec3 gC;', frag: [['color_fragment', 'float wid=fract(vColor.r*13.7+vColor.g*7.3+vId*31.1); gL=smoothstep(-.02,.02,uNight*.8-wid); gC=mix(vec3(1.,.46,.16),vec3(1.,.68,.36),fract(wid*7.7)); diffuseColor.rgb=mix(vec3(.05,.08,.14),vec3(.16,.2,.27),fract(wid*5.1));'], ['emissivemap_fragment', 'totalEmissiveRadiance+=gC*gL*(.55+1.1*fract(wid*3.3))*(.7+.5*smoothstep(0.,1.,vQ.y));']]});
	// 먼 오스만 건물: 창과 발코니를 셰이더로 그린다
	m.haus = patch(std({roughness: 0.5}), {key: 'haus', head: 'float hW,hL,hB; vec3 hC;', frag: [['color_fragment', `float sd2=1.-step(.5,abs(vWN.y)); vec2 ce=vQ/vec2(2.5,3.3), g=fract(ce), id=floor(ce)+floor(vId*97.); vec2 fw=max(fwidth(ce),1e-4); float far=smoothstep(.25,.8,max(fw.x,fw.y));
		vec2 w1=smoothstep(vec2(.29,.16)-fw,vec2(.29,.16)+fw,g)*(1.-smoothstep(vec2(.71,.8)-fw,vec2(.71,.8)+fw,g)); hW=mix(w1.x*w1.y,.27,far)*sd2; vec2 w2=smoothstep(vec2(.22,.12)-fw,vec2(.22,.12)+fw,g)*(1.-smoothstep(vec2(.78,.87)-fw,vec2(.78,.87)+fw,g)); float fr=w2.x*w2.y*(1.-far)*sd2-hW;
		float fl=floor(ce.y); hB=(1.-smoothstep(.09,.09+fw.y,g.y))*(1.-far)*sd2*max(1.-step(.5,abs(fl-2.)),1.-step(.5,abs(fl-4.)));
		float h1=h21(id*1.37+.5); hL=mix(smoothstep(-.02,.02,uNight*.62-h1),uNight*.55,far); hC=mix(vec3(1.,.44,.14),vec3(1.,.66,.34),h21(id+3.3))*(.35+h21(id+9.1));
		diffuseColor.rgb*=1.-.1*(1.-smoothstep(.02,.02+fw.y,abs(g.y-.98)))*(1.-far); diffuseColor.rgb*=1.+max(fr,0.)*.12; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.07,.1,.16)*(1.+h1),hW); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.45,.2),hB);`], ['roughnessmap_fragment', 'roughnessFactor=mix(roughnessFactor,.08,hW);'], ['emissivemap_fragment', 'totalEmissiveRadiance+=hC*hW*hL*uNight*.95;']]});
	m.inside.userData.u = {uGlow: {value: 0.22}}; m.inside.userData.flat = true;
	const depth = new THREE.MeshDepthMaterial({depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide}); m.two.userData.depth = depth;
	m.water = patch(new THREE.MeshStandardMaterial({color: '#17353f', roughness: 0.14, metalness: 0, envMapIntensity: 1.6}), {key: 'water', head: 'uniform float uScale; uniform sampler2D uRef; uniform mat4 uRefM; vec3 gWN; float wave(vec2 p){ return fbm(p*vec2(.16,.3)*uScale+uTime*vec2(.12,.2))*1.5/uScale+(vn(p*1.3*uScale+uTime*.9)*.16+vn(p*3.1*uScale-uTime*1.3)*.05)/uScale; }', frag: [['lights_fragment_end', '{ vec3 rr=reflect(-normalize(vViewPosition),normal); reflectedLight.directSpecular*=smoothstep(.72,.93,dot(rr,directionalLights[0].direction)); }'], ['normal_fragment_maps', `{ float e=.08/uScale, w0=wave(vWP.xz), ds=length(vWP-cameraPosition)*uScale; float k=1./(1.+ds*.006); vec3 wn=normalize(vec3(-(wave(vWP.xz+vec2(e,0.))-w0)/e*k,1.9,-(wave(vWP.xz+vec2(0.,e))-w0)/e*k)); gWN=wn; normal=normalize((viewMatrix*vec4(wn,0.)).xyz); }`], ['aomap_fragment', `{ vec4 rp=uRefM*vec4(vWP,1.); vec2 ru=rp.xy/rp.w*.5+.5+gWN.xz*vec2(.05,.11); vec3 rc=texture2D(uRef,clamp(ru,.002,.998)).rgb; float F=.06+.94*pow(1.-clamp(dot(normalize(cameraPosition-vWP),gWN),0.,1.),4.); reflectedLight.indirectSpecular=min(rc,vec3(12.))*F*.92; }`]]});
	m.water.userData.u = {uScale: {value: 1}, uRef: {value: null}, uRefM: {value: new THREE.Matrix4()}};
	return m;
};
export const setNight = (m, k, t) => { shared.uNight.value = k; shared.uTime.value = t; m.lattice.emissiveIntensity = k * 1.25; };
