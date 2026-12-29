import { useRef, useState } from 'react';
import type { ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';

interface DraggableChairProps {
  position: [number, number, number];
  rotationY: number;
  roomWidth: number;
  roomDepth: number;
  onDragChange: (pos: [number, number, number]) => void;
  onDragStateChange: (isDragging: boolean) => void;
}

const FLOOR_PLANE = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const CHAIR_MARGIN = 0.35;

export function DraggableChair({
  position,
  rotationY,
  roomWidth,
  roomDepth,
  onDragChange,
  onDragStateChange,
}: DraggableChairProps) {
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const [dragging, setDragging] = useState(false);
  const dragOffset = useRef(new THREE.Vector3());
  const hitPoint = useRef(new THREE.Vector3());

  const clampPosition = (x: number, z: number): [number, number] => {
    const maxX = Math.max(0.1, roomWidth / 2 - CHAIR_MARGIN);
    const maxZ = Math.max(0.1, roomDepth / 2 - CHAIR_MARGIN);
    return [
      Math.min(maxX, Math.max(-maxX, Number(x.toFixed(3)))),
      Math.min(maxZ, Math.max(-maxZ, Number(z.toFixed(3)))),
    ];
  };

  const handlePointerDown = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    const target = event.target as HTMLElement & { setPointerCapture?: (id: number) => void };
    target?.setPointerCapture?.(event.pointerId);

    if (event.ray.intersectPlane(FLOOR_PLANE, hitPoint.current)) {
      dragOffset.current.set(
        position[0] - hitPoint.current.x,
        0,
        position[2] - hitPoint.current.z,
      );
    }
    setDragging(true);
    onDragStateChange(true);
  };

  const handlePointerMove = (event: ThreeEvent<PointerEvent>) => {
    if (!dragging) return;
    event.stopPropagation();
    if (event.ray.intersectPlane(FLOOR_PLANE, hitPoint.current)) {
      const [nextX, nextZ] = clampPosition(
        hitPoint.current.x + dragOffset.current.x,
        hitPoint.current.z + dragOffset.current.z,
      );
      onDragChange([nextX, 0, nextZ]);
    }
  };

  const handlePointerUp = (event: ThreeEvent<PointerEvent>) => {
    if (!dragging) return;
    event.stopPropagation();
    const target = event.target as HTMLElement & { releasePointerCapture?: (id: number) => void };
    target?.releasePointerCapture?.(event.pointerId);
    setDragging(false);
    onDragStateChange(false);
  };

  const woodColor = dragging ? '#C68B59' : hovered ? '#BA8F69' : '#B08968';
  const legColor = '#7F5539';

  return (
    <group
      ref={groupRef}
      position={position}
      rotation={[0, rotationY, 0]}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = dragging ? 'grabbing' : 'grab';
      }}
      onPointerOut={() => {
        setHovered(false);
        if (!dragging) document.body.style.cursor = 'auto';
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      {/* Mat ngoi (Seat) */}
      <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.5, 0.05, 0.48]} />
        <meshStandardMaterial color={woodColor} roughness={0.65} />
      </mesh>

      {/* Tua lung (Backrest) */}
      <mesh position={[0, 0.67, -0.215]} castShadow receiveShadow>
        <boxGeometry args={[0.48, 0.36, 0.04]} />
        <meshStandardMaterial color={woodColor} roughness={0.65} />
      </mesh>

      {/* 4 chan ghe (Legs) */}
      {[
        [-0.2, 0.22, -0.19],
        [0.2, 0.22, -0.19],
        [-0.2, 0.22, 0.19],
        [0.2, 0.22, 0.19],
      ].map(([x, y, z], index) => (
        <mesh key={index} position={[x, y, z]} castShadow receiveShadow>
          <cylinderGeometry args={[0.025, 0.02, 0.44, 12]} />
          <meshStandardMaterial color={legColor} roughness={0.75} />
        </mesh>
      ))}
    </group>
  );
}
