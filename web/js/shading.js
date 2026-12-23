// Lighting that three.js does not do by itself: shadows that are crisp where things touch and soft further away,
// and daylight falling through a paned window. Both are patched into the stock shaders before anything compiles.
import * as THREE from 'three';
const C = THREE.ShaderChunk, fine = matchMedia('(pointer:fine)').matches, B = fine ? 14 : 9, N = fine ? 22 : 13;
export const SUN = new THREE.Vector3(-13, 24, 27).normalize();
const v3 = v => `vec3(${v.x.toFixed(6)},${v.y.toFixed(6)},${v.z.toFixed(6)})`, U = new THREE.Vector3(0, 1, 0).cross(SUN).normalize(), W = SUN.clone().cross(U);

C.shadowmap_pars_fragment = C.shadowmap_pars_fragment.replace('float getShadow(', `
	float cwNoise( vec2 p ) { return fract( 52.9829189 * fract( dot( p, vec2( 0.06711056, 0.00583715 ) ) ) ); }
	vec2 cwDisk( float i, float n, float a ) { float r = sqrt( ( i + 0.5 ) / n ), t = i * 2.39996323 + a; return r * vec2( cos( t ), sin( t ) ); }
	float cwSoft( sampler2D m, vec2 uv, float z, float k, float px ) {
		vec3 sx = dFdx( vec3( uv, z ) ), sy = dFdy( vec3( uv, z ) ); float det = sx.x * sy.y - sx.y * sy.x;
		vec2 g = abs( det ) < 1e-12 ? vec2( 0.0 ) : clamp( vec2( sy.y * sx.z - sx.y * sy.z, sx.x * sy.z - sy.x * sx.z ) / det, -3.0, 3.0 );
		float a = cwNoise( gl_FragCoord.xy ) * 6.2831853, R = max( 0.045 * k, 2.5 * px ), sum = 0.0, cnt = 0.0;
		for ( int i = 0; i < ${B}; i ++ ) { vec2 o = cwDisk( float( i ), ${B}.0, a ) * R; float d = unpackRGBAToDepth( texture2D( m, uv + o ) ); if ( d < z + dot( g, o ) - 0.0006 ) { sum += d; cnt += 1.0; } }
		if ( cnt < 0.5 ) return 1.0;
		float pen = clamp( ( z - sum / cnt ) * k, 1.4 * px, R * 1.6 ), lit = 0.0;
		for ( int i = 0; i < ${N}; i ++ ) { vec2 o = cwDisk( float( i ), ${N}.0, a + 1.7 ) * pen; lit += step( z + dot( g, o ) - 0.0004, unpackRGBAToDepth( texture2D( m, uv + o ) ) ); }
		return lit / ${N}.0;
	}
	float getShadow(`).replace('#if defined( SHADOWMAP_TYPE_PCF )', `#if defined( SHADOWMAP_TYPE_PCF )
			shadow = cwSoft( shadowMap, shadowCoord.xy, shadowCoord.z, shadowRadius, 1.0 / shadowMapSize.x );
		#elif defined( CW_NEVER )`);

/* the same window, for sunbeams hanging in the dusty air (drawn in post.js) */
export const BEAM = `float bar(float x,float every,float w){float d=abs(fract(x/every)-.5)*every;return smoothstep(w-.6,w+.9,d);}
float beam(vec3 p){ float a=dot(p,${v3(U)}), b=dot(p,${v3(W)}); float leaf=sin(a*.62+sin(b*.53)*1.9)*sin(b*.74+sin(a*.47+1.3)*1.6); return bar(a+1.2,10.4,.7)*bar(b+4.4,8.6,.7)*(.75+.35*leaf); }`;

C.lights_pars_begin += `
float cwBar( float x, float every, float w ) { float d = abs( fract( x / every ) - 0.5 ) * every; return smoothstep( w - 0.5, w + 0.75, d ); }
float cwWindow( vec3 p ) { // how much sun gets through the panes and the leaves outside
	if ( p.y > 500.0 ) return 1.0;
	float a = dot( p, ${v3(U)} ), b = dot( p, ${v3(W)} ), panes = cwBar( a + 1.2, 10.4, 0.34 ) * cwBar( b + 4.4, 8.6, 0.34 );
	float leaf = sin( a * 0.62 + sin( b * 0.53 ) * 1.9 ) * sin( b * 0.74 + sin( a * 0.47 + 1.3 ) * 1.6 ) + 0.55 * sin( a * 1.31 + b * 0.9 ) * sin( b * 1.57 - a * 0.7 );
	return mix( 0.36, 1.06, panes ) * ( 0.84 + 0.26 * smoothstep( -0.8, 0.8, leaf ) );
}`;
C.lights_fragment_begin = C.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );', `getDirectionalLightInfo( directionalLight, directLight );
		#if UNROLLED_LOOP_INDEX == 0
		directLight.color *= cwWindow( cameraPosition + ( vec4( geometryPosition, 0.0 ) * viewMatrix ).xyz );
		#endif`);

/* ---------- a glass marble you can look into: twisted ribbons marched inside a refracting ball ---------- */
export function glassMarble(tint, a, b) {
  const m = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.03, clearcoat: 1, clearcoatRoughness: 0.01, envMapIntensity: 1.5 }), c = x => { const q = new THREE.Color(x); return `vec3(${q.r.toFixed(4)},${q.g.toFixed(4)},${q.b.toFixed(4)})`; };
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO, vE, vS;').replace('#include <begin_vertex>', `#include <begin_vertex>\n mat4 iM = inverse( modelMatrix ); vO = position; vE = ( iM * vec4( cameraPosition, 1.0 ) ).xyz; vS = ( iM * vec4( ${v3(SUN)}, 0.0 ) ).xyz;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vO, vE, vS;').replace('#include <map_fragment>', `
	vec3 ro = normalize( vO ), rd = refract( normalize( vO - vE ), ro, 0.68 ), tint = ${c(tint)}; float far = max( 0.0, -2.0 * dot( ro, rd ) ), seen = 0.0, jit = fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( 0.06711056, 0.00583715 ) ) ) ); vec3 got = vec3( 0.0 );
	for ( int i = 0; i < 18; i ++ ) {
		vec3 q = ro + rd * far * ( float( i ) + jit ) / 18.0; float t = q.y * 2.1, r = length( q.xz ), an = atan( q.z, q.x ) + t, k = an * 1.5, gap = abs( sin( k ) ) * r * 0.62;
		float d = smoothstep( 0.13, 0.05, gap ) * smoothstep( 0.93, 0.7, length( q ) ) * smoothstep( 0.0, 0.1, r ) * 0.7; vec3 col = sin( k * 0.6667 + 0.4 ) > 0.25 ? ${c(a)} : ${c(b)};
		got += ( 1.0 - seen ) * d * col * ( 0.75 + 0.45 * q.y ); seen += ( 1.0 - seen ) * d;
	}
	float edge = pow( 1.0 - abs( dot( ro, normalize( vE - vO ) ) ), 2.0 );
	diffuseColor.rgb = got + ( 1.0 - seen ) * tint * tint * ( 0.22 + 0.3 * edge );`).replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
	totalEmissiveRadiance += ( tint * tint ) * pow( max( 0.0, dot( rd, -normalize( vS ) * -1.0 ) ), 5.0 ) * ( 1.0 - 0.75 * seen ) * 0.55;`);
  };
  m.customProgramCacheKey = () => 'marble' + tint + a + b; return m;
}
