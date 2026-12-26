import * as T from "three";

// Traces light through the cut diamond in real time. The stone is convex, so each ray
// is tested against the facet planes directly: it bends in, bounces inside and bends out.
export function diamondMaterial(geometry, studio, simple) {
  const pos = geometry.getAttribute("position"), planes = [], a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), n = new T.Vector3();
  for (let i = 0; i < pos.count; i += 3) {
    a.fromBufferAttribute(pos, i); b.fromBufferAttribute(pos, i + 1); c.fromBufferAttribute(pos, i + 2);
    n.crossVectors(b.clone().sub(a), c.clone().sub(a)); if (n.length() < 1e-6) continue;
    n.normalize(); const w = n.dot(a);
    if (!planes.some((p) => p.x * n.x + p.y * n.y + p.z * n.z > 0.9999 && Math.abs(p.w - w) < 1e-3)) planes.push(new T.Vector4(n.x, n.y, n.z, w));
  }
  return new T.ShaderMaterial({
    toneMapped: false,
    defines: { PLANES: planes.length, BOUNCES: simple ? 4 : 6, ...(simple ? {} : { RAINBOW: 1 }) },
    uniforms: { uPlanes: { value: planes }, uStudio: { value: studio } },
    vertexShader: `
      varying vec3 vPos, vEye, vN;
      void main(){ vPos = position; vN = normal; vEye = (inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `
      varying vec3 vPos, vEye, vN;
      uniform vec4 uPlanes[PLANES]; uniform sampler2D uStudio; uniform mat4 modelMatrix;
      vec3 look(vec3 d){
        d = normalize(mat3(modelMatrix)*d);
        return textureLod(uStudio, vec2(atan(d.z,d.x)*.15915494+.5, asin(clamp(d.y,-1.,1.))*.31830989+.5), 0.).rgb;
      }
      vec3 trace(vec3 d, vec3 n, float ior){
        vec3 o = vPos; d = refract(d, n, 1./ior);
        for(int i=0;i<BOUNCES;i++){
          float t = 1e9; vec3 m = n;
          for(int j=0;j<PLANES;j++){
            float s = dot(uPlanes[j].xyz, d);
            if(s>1e-4){ float q = (uPlanes[j].w-dot(uPlanes[j].xyz,o))/s; if(q<t){ t = q; m = uPlanes[j].xyz; } }
          }
          o += d*max(t,0.);
          vec3 r = refract(d, -m, ior);
          if(dot(r,r)>0.) return look(r);
          d = reflect(d, m);
        }
        return look(d);
      }
      void main(){
        vec3 n = normalize(vN), d = normalize(vPos-vEye);
        #ifdef RAINBOW
          vec3 c = vec3(trace(d,n,2.2).r, trace(d,n,2.26).g, trace(d,n,2.33).b);
        #else
          vec3 c = trace(d,n,2.26);
        #endif
        float f = .1+.9*pow(1.-clamp(dot(-d,n),0.,1.),5.);
        gl_FragColor = vec4(mix(c, look(reflect(d,n))*1.15, f), 1.);
        #include <colorspace_fragment>
      }`,
  });
}
