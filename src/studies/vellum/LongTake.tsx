import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { useEffect, useMemo, useRef, useState, type MutableRefObject } from "react"
import * as THREE from "three"
import { photos, type Photo } from "./beats"
import { evaluateCamera, photoAlphas, planeSize } from "./longTakePath"

type Sources = Record<string, string>

function makeGeometry(photo: Photo) {
  const { width, height } = planeSize(photo)
  const geometry = new THREE.PlaneGeometry(width, height)
  geometry.translate((0.5 - photo.anchor[0]) * width, (photo.anchor[1] - 0.5) * height, 0)
  return geometry
}

function usePhotoTextures(sources: Sources) {
  const [textures, setTextures] = useState<Record<string, THREE.Texture> | null>(null)

  useEffect(() => {
    const loader = new THREE.TextureLoader()
    let cancelled = false
    const loaded: THREE.Texture[] = []

    Promise.all(
      Object.entries(sources).map(
        ([key, url]) =>
          new Promise<[string, THREE.Texture]>((resolve, reject) => {
            loader.load(
              url,
              (texture) => {
                texture.colorSpace = THREE.SRGBColorSpace
                texture.anisotropy = 8
                texture.minFilter = THREE.LinearMipmapLinearFilter
                texture.magFilter = THREE.LinearFilter
                texture.needsUpdate = true
                loaded.push(texture)
                resolve([key, texture])
              },
              undefined,
              reject,
            )
          }),
      ),
    )
      .then((entries) => {
        if (!cancelled) setTextures(Object.fromEntries(entries))
      })
      .catch(() => {
        if (!cancelled) setTextures(null)
      })

    return () => {
      cancelled = true
      for (const texture of loaded) texture.dispose()
    }
  }, [sources])

  return textures
}

function LongTakeScene({
  progress,
  textures,
}: {
  progress: MutableRefObject<number>
  textures: Record<string, THREE.Texture>
}) {
  const camera = useThree((state) => state.camera)
  const materials = useRef<Record<string, THREE.MeshBasicMaterial | null>>({})
  const geometries = useMemo(
    () => Object.fromEntries(photos.map((photo) => [photo.id, makeGeometry(photo)])),
    [],
  )

  useEffect(() => {
    return () => {
      for (const geometry of Object.values(geometries)) geometry.dispose()
    }
  }, [geometries])

  useFrame(() => {
    const pose = evaluateCamera(progress.current)
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = pose.fov
      camera.updateProjectionMatrix()
    }
    camera.position.set(pose.position[0], pose.position[1], pose.position[2])
    camera.up.set(0, 1, 0)
    camera.lookAt(pose.lookAt[0], pose.lookAt[1], pose.lookAt[2])
    if (pose.roll) camera.rotateZ(pose.roll)

    const alphas = photoAlphas(progress.current)
    for (const photo of photos) {
      const material = materials.current[photo.id]
      if (!material) continue
      const alpha = alphas[photo.id]
      material.opacity = alpha
      material.visible = alpha > 0.002
    }
  })

  return (
    <>
      {photos.map((photo, index) => {
        const texture = textures[photo.src]
        if (!texture) return null
        return (
          <mesh
            key={photo.id}
            geometry={geometries[photo.id]}
            renderOrder={index}
            frustumCulled={false}
          >
            <meshBasicMaterial
              ref={(material) => {
                materials.current[photo.id] = material
              }}
              map={texture}
              transparent
              opacity={0}
              depthWrite={false}
              depthTest={false}
              toneMapped={false}
            />
          </mesh>
        )
      })}
    </>
  )
}

export function LongTake({
  progress,
  sources,
}: {
  progress: MutableRefObject<number>
  sources: Sources
}) {
  const textures = usePhotoTextures(sources)
  const dpr = useMemo<[number, number]>(() => [1, 2], [])

  return (
    <div className="vl-take">
      <Canvas
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        camera={{ fov: 36, near: 0.05, far: 40, position: [0, 0, 5] }}
        dpr={dpr}
        frameloop="always"
        style={{ pointerEvents: "none", width: "100%", height: "100%", display: "block" }}
        onCreated={({ gl }) => {
          gl.setClearColor(0x000000, 0)
        }}
      >
        {textures ? <LongTakeScene progress={progress} textures={textures} /> : null}
      </Canvas>
    </div>
  )
}
