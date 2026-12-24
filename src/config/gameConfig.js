export const gameConfig = {
  quality: "high",
  camera: {
    fov: 42,
    position: [-2.4, 4.6, 10.5],
    lookAt: [0, 1, -7],
    minDistance: 10,
    maxDistance: 22,
    minPolarAngle: 0.85,
    maxPolarAngle: 1.45,
    maxAzimuthAngle: 0.9,
  },
  fog: { color: "#18293b", near: 16, far: 64 },
  lighting: {
    low: { shadowMapSize: 512, reflectionResolution: 32, routeFill: false },
    medium: { shadowMapSize: 1024, reflectionResolution: 64, routeFill: true },
    high: { shadowMapSize: 2048, reflectionResolution: 128, routeFill: true },
  },
};
