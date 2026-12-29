// Un materiale solo per tutto quello che è scolpito: colore, metallo, luce propria e movimento stanno nei vertici.
// Così ogni pezzo è un disegno solo, e cento miniature dello stesso tipo pure.
import * as THREE from 'three'

export function creaMateria() {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, metalness: 0 })
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>
        attribute vec2 mat; attribute vec2 moto; varying vec2 vMat;
        #ifdef USE_INSTANCING
        attribute vec2 passo;
        #endif`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vMat = mat;
        #ifdef USE_INSTANCING
        if (moto.y >= 0.0) transformed.z += moto.x * sin(passo.x) * passo.y * max(0.0, moto.y - position.y);
        else transformed.y += moto.x * abs(position.x) * sin(passo.x) * passo.y;
        #endif`)
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vMat;')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.3, vMat.x);')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = vMat.x * 0.85;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vColor.rgb * vMat.y;')
  }
  return m
}
