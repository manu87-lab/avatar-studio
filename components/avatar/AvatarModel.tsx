"use client";

import { useRef, useEffect, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF, useAnimations } from "@react-three/drei";
import * as THREE from "three";

interface AvatarModelProps {
  modelUrl: string;
  isSpeaking?: boolean;
  currentText?: string;
}

export default function AvatarModel({
  modelUrl,
  isSpeaking = false,
  currentText = "",
}: AvatarModelProps) {
  const group = useRef<THREE.Group>(null);
  const [hasModel, setHasModel] = useState(false);

  // Use a placeholder/fallback URL if no model is provided
  // Empty models will show the fallback avatar
  const FALLBACK_URL = "data:application/octet-stream;base64,"; // Minimal valid data URL
  const defaultModelUrl = modelUrl || FALLBACK_URL;

  // Always call useGLTF (hooks must be unconditional)
  let scene: any = null;
  let animations: any = null;
  let loadError = false;

  try {
    const result = useGLTF(defaultModelUrl);
    scene = result.scene;
    animations = result.animations;
  } catch (error) {
    console.warn("Avatar model not loaded, using fallback");
    loadError = true;
  }

  useEffect(() => {
    if (scene && !hasModel && !loadError) {
      setHasModel(true);
    }
  }, [scene, hasModel, loadError]);

  // Set up animations
  const { actions } = useAnimations(animations || [], group);

  useEffect(() => {
    if (actions && Object.keys(actions).length > 0) {
      // Play idle animation if available
      const idleAnimation = actions[Object.keys(actions)[0]];
      if (idleAnimation) {
        idleAnimation.play();
      }
    }
  }, [actions]);

  // Idle head movement animation
  useFrame((state) => {
    if (group.current && hasModel) {
      // Subtle breathing animation
      const time = state.clock.getElapsedTime();
      group.current.position.y = Math.sin(time * 0.5) * 0.02;

      // Gentle head rotation
      const head = group.current.getObjectByName("Head");
      if (head) {
        head.rotation.y = Math.sin(time * 0.3) * 0.1;
        head.rotation.x = Math.sin(time * 0.2) * 0.05;
      }
    }
  });

  // Handle lip-sync when speaking
  useEffect(() => {
    if (isSpeaking && group.current) {
      // Simple mouth movement animation based on time
      // In a real implementation, this would analyze audio frequency data
      const head = group.current.getObjectByName("Head");

      if (head) {
        const time = Date.now() / 100;
        // Simulate random speech patterns
        const intensity = Math.sin(time) * 0.5 + 0.5;

        // Apply morph targets if available (preferred for RPM)
        const mesh = group.current.getObjectByName("Wolf3D_Head") as THREE.Mesh;
        if (mesh && mesh.morphTargetInfluences && mesh.morphTargetDictionary) {
          const openMouthIndex = mesh.morphTargetDictionary["mouthOpen"];
          const visemeaaIndex = mesh.morphTargetDictionary["viseme_aa"];

          if (openMouthIndex !== undefined) {
            mesh.morphTargetInfluences[openMouthIndex] = intensity * 0.5;
          }
          if (visemeaaIndex !== undefined) {
            mesh.morphTargetInfluences[visemeaaIndex] = intensity * 0.3;
          }
        } else {
          // Fallback to simple rotation if no morph targets
          head.rotation.x = Math.sin(time) * 0.05;
        }
      }
    }
  }, [isSpeaking, currentText]);

  if (!scene) {
    // Render a fallback avatar
    return <FallbackAvatar />;
  }

  return (
    <group ref={group} position={[0, -1, 0]}>
      <primitive object={scene.clone()} scale={1} />
    </group>
  );
}

// Fallback avatar when model fails to load
function FallbackAvatar() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      const time = state.clock.getElapsedTime();
      groupRef.current.position.y = Math.sin(time * 0.5) * 0.02;
    }
  });

  return (
    <group ref={groupRef} position={[0, 0, 0]}>
      {/* Head */}
      <mesh position={[0, 1.5, 0]} castShadow>
        <sphereGeometry args={[0.3, 32, 32]} />
        <meshStandardMaterial color="#f0e6d8" />
      </mesh>

      {/* Eyes */}
      <mesh position={[-0.1, 1.55, 0.25]} castShadow>
        <sphereGeometry args={[0.05, 16, 16]} />
        <meshStandardMaterial color="#2c3e50" />
      </mesh>
      <mesh position={[0.1, 1.55, 0.25]} castShadow>
        <sphereGeometry args={[0.05, 16, 16]} />
        <meshStandardMaterial color="#2c3e50" />
      </mesh>

      {/* Smile */}
      <mesh position={[0, 1.4, 0.28]} rotation={[0, 0, 0]}>
        <torusGeometry args={[0.12, 0.02, 16, 32, Math.PI]} />
        <meshStandardMaterial color="#d65d6e" />
      </mesh>

      {/* Body */}
      <mesh position={[0, 0.7, 0]} castShadow>
        <cylinderGeometry args={[0.25, 0.3, 0.8, 32]} />
        <meshStandardMaterial color="#3498db" />
      </mesh>

      {/* Arms */}
      <mesh position={[-0.4, 0.7, 0]} rotation={[0, 0, 0.3]} castShadow>
        <cylinderGeometry args={[0.08, 0.08, 0.6, 16]} />
        <meshStandardMaterial color="#f0e6d8" />
      </mesh>
      <mesh position={[0.4, 0.7, 0]} rotation={[0, 0, -0.3]} castShadow>
        <cylinderGeometry args={[0.08, 0.08, 0.6, 16]} />
        <meshStandardMaterial color="#f0e6d8" />
      </mesh>
    </group>
  );
}
