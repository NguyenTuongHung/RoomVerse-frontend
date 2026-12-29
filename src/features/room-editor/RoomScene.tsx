import { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { DraggableChair } from './DraggableChair';

interface RoomSceneProps {
  roomWidth: number;
  roomDepth: number;
  roomHeight: number;
  floorColor: string;
  wallColor: string;
  chairPosition: [number, number, number];
  chairRotationY: number;
  onChairPositionChange: (pos: [number, number, number]) => void;
}

export function RoomScene({
  roomWidth,
  roomDepth,
  roomHeight,
  floorColor,
  wallColor,
  chairPosition,
  chairRotationY,
  onChairPositionChange,
}: RoomSceneProps) {
  const [isDraggingChair, setIsDraggingChair] = useState(false);

  return (
    <Canvas
      shadows
      camera={{ position: [5.5, 4.2, 5.5], fov: 45 }}
      className="h-full w-full"
    >
      <color attach="background" args={['#E9EDF2']} />

      <ambientLight intensity={0.6} />
      <directionalLight
        position={[6, 9, 6]}
        intensity={1.1}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />

      {/* San nha (Floor) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[roomWidth, roomDepth]} />
        <meshStandardMaterial color={floorColor} roughness={0.85} />
      </mesh>
      <gridHelper args={[Math.max(roomWidth, roomDepth), Math.max(roomWidth, roomDepth) * 2, '#9CA3AF', '#D1D5DB']} position={[0, 0.002, 0]} />

      {/* Tuong sau (Back wall) */}
      <mesh position={[0, roomHeight / 2, -roomDepth / 2]} receiveShadow>
        <boxGeometry args={[roomWidth, roomHeight, 0.1]} />
        <meshStandardMaterial color={wallColor} roughness={0.9} />
      </mesh>

      {/* Tuong trai (Left wall) */}
      <mesh position={[-roomWidth / 2, roomHeight / 2, 0]} receiveShadow>
        <boxGeometry args={[0.1, roomHeight, roomDepth]} />
        <meshStandardMaterial color={wallColor} roughness={0.9} />
      </mesh>

      <DraggableChair
        position={chairPosition}
        rotationY={chairRotationY}
        roomWidth={roomWidth}
        roomDepth={roomDepth}
        onDragChange={onChairPositionChange}
        onDragStateChange={setIsDraggingChair}
      />

      <OrbitControls
        enabled={!isDraggingChair}
        makeDefault
        maxPolarAngle={Math.PI / 2 - 0.05}
        minDistance={2.5}
        maxDistance={12}
      />
    </Canvas>
  );
}
