"use client";

import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, PerspectiveCamera, Environment } from "@react-three/drei";
import AvatarModel from "@/components/avatar/AvatarModel";
import { AvatarConfig } from "@/types/project";

interface AvatarRendererProps {
  config: AvatarConfig;
  isSpeaking?: boolean;
  currentText?: string;
}

export default function AvatarRenderer({
  config,
  isSpeaking = false,
  currentText = "",
}: AvatarRendererProps) {
  return (
    <div className="w-full h-full rounded-lg overflow-hidden bg-gradient-to-br from-blue-50 to-purple-50">
      <Canvas shadows>
        <PerspectiveCamera makeDefault position={[0, 0.5, 2]} fov={50} />
        
        {/* Lighting */}
        <ambientLight intensity={0.5} />
        <directionalLight
          position={[5, 5, 5]}
          intensity={1}
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
        />
        <spotLight
          position={[-5, 5, 2]}
          angle={0.3}
          penumbra={1}
          intensity={0.5}
          castShadow
        />

        {/* Environment for better reflections */}
        <Environment preset="city" />

        {/* Avatar Model */}
        <Suspense fallback={<AvatarLoadingPlaceholder />}>
          <AvatarModel
            modelUrl={config.appearance.modelUrl}
            isSpeaking={isSpeaking}
            currentText={currentText}
          />
        </Suspense>

        {/* Ground plane */}
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, -1, 0]}
          receiveShadow
        >
          <planeGeometry args={[10, 10]} />
          <shadowMaterial opacity={0.2} />
        </mesh>

        {/* Camera controls */}
        <OrbitControls
          enablePan={false}
          enableZoom={true}
          minDistance={1}
          maxDistance={5}
          minPolarAngle={Math.PI / 4}
          maxPolarAngle={Math.PI / 2}
          target={[0, 0.5, 0]}
        />
      </Canvas>
    </div>
  );
}

function AvatarLoadingPlaceholder() {
  return (
    <mesh>
      <boxGeometry args={[0.5, 1.5, 0.3]} />
      <meshStandardMaterial color="#94a3b8" />
    </mesh>
  );
}
