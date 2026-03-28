import { useState, useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sphere, Plane, Box } from '@react-three/drei';
import * as THREE from 'three';

const GRID_SIZE = 40;
const INITIAL_SNAKE = [[0, 0]];
const INITIAL_DIRECTION = [1, 0];
const SPEED = 0.12; // slightly faster for snappier feel

function randomFoodPosition(snake: number[][]) {
  let newFood;
  while (true) {
    newFood = [
      Math.floor(Math.random() * GRID_SIZE) - GRID_SIZE / 2,
      Math.floor(Math.random() * GRID_SIZE) - GRID_SIZE / 2,
    ];
    // Check if food is on snake
    const isOnSnake = snake.some(segment => segment[0] === newFood[0] && segment[1] === newFood[1]);
    if (!isOnSnake) break;
  }
  return newFood;
}

function SnakeSegment({ position, isHead }: { position: [number, number], isHead: boolean }) {
  const ref = useRef<THREE.Mesh>(null);
  const targetPos = new THREE.Vector3(position[0] + 0.5, 0.5, position[1] + 0.5);

  useFrame(() => {
    if (ref.current) {
      ref.current.position.lerp(targetPos, 0.3);
    }
  });

  return (
    <Sphere ref={ref} args={[0.45, 16, 16]} position={[targetPos.x, targetPos.y, targetPos.z]}>
      <meshStandardMaterial color={isHead ? "#10b981" : "#34d399"} />
    </Sphere>
  );
}

function FoodCube({ position }: { position: [number, number] }) {
  const ref = useRef<THREE.Mesh>(null);
  const targetPos = new THREE.Vector3(position[0] + 0.5, 0.5, position[1] + 0.5);

  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.x += 0.02;
      ref.current.rotation.y += 0.02;
      ref.current.position.y = 0.5 + Math.sin(state.clock.elapsedTime * 5) * 0.1;
    }
  });

  return (
    <Box ref={ref} args={[0.9, 0.9, 0.9]} position={[targetPos.x, targetPos.y, targetPos.z]}>
      <meshStandardMaterial color="#ef4444" />
    </Box>
  );
}

export default function SnakeGame({ onScoreUpdate, onGameOver }: { onScoreUpdate: (score: number) => void, onGameOver: () => void }) {
  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [direction, setDirection] = useState(INITIAL_DIRECTION);
  const [food, setFood] = useState(() => randomFoodPosition(INITIAL_SNAKE));
  const [gameOver, setGameOver] = useState(false);
  
  const directionRef = useRef(direction);
  const snakeRef = useRef(snake);
  const foodRef = useRef(food);
  const lastMoveTimeRef = useRef(0);
  const gameOverRef = useRef(gameOver);
  
  const cameraTargetRef = useRef(new THREE.Vector3(0, 0, 0));
  const cameraPosRef = useRef(new THREE.Vector3(0, 10, 10));
  const turnQueue = useRef<string[]>([]);
  const smoothDirRef = useRef(new THREE.Vector3(INITIAL_DIRECTION[0], 0, INITIAL_DIRECTION[1]));

  useEffect(() => {
    directionRef.current = direction;
  }, [direction]);

  useEffect(() => {
    snakeRef.current = snake;
  }, [snake]);

  useEffect(() => {
    foodRef.current = food;
  }, [food]);

  useEffect(() => {
    gameOverRef.current = gameOver;
  }, [gameOver]);

  // Handle keyboard input
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameOverRef.current) return;

      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }

      if (turnQueue.current.length >= 2) return;

      if (e.key === 'a' || e.key === 'ArrowLeft' || e.key === 'A') {
        turnQueue.current.push('left');
      } else if (e.key === 'd' || e.key === 'ArrowRight' || e.key === 'D') {
        turnQueue.current.push('right');
      }
    };

    window.addEventListener('keydown', handleKeyDown, { passive: false });
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useFrame((state, delta) => {
    if (gameOverRef.current) return;

    lastMoveTimeRef.current += delta;
    if (lastMoveTimeRef.current >= SPEED) {
      lastMoveTimeRef.current = 0;

      let currentDir = directionRef.current;
      if (turnQueue.current.length > 0) {
        const turn = turnQueue.current.shift();
        if (turn === 'left') {
          currentDir = [currentDir[1], -currentDir[0]];
        } else if (turn === 'right') {
          currentDir = [-currentDir[1], currentDir[0]];
        }
        setDirection(currentDir);
        directionRef.current = currentDir;
      }

      const currentSnake = [...snakeRef.current];
      const head = currentSnake[0];
      
      const newHead = [head[0] + currentDir[0], head[1] + currentDir[1]];

      // Check wall collision
      if (
        newHead[0] < -GRID_SIZE / 2 ||
        newHead[0] >= GRID_SIZE / 2 ||
        newHead[1] < -GRID_SIZE / 2 ||
        newHead[1] >= GRID_SIZE / 2
      ) {
        setGameOver(true);
        onGameOver();
        return;
      }

      // Check self collision
      if (currentSnake.some(segment => segment[0] === newHead[0] && segment[1] === newHead[1])) {
        setGameOver(true);
        onGameOver();
        return;
      }

      currentSnake.unshift(newHead);

      // Check food collision
      if (newHead[0] === foodRef.current[0] && newHead[1] === foodRef.current[1]) {
        setFood(randomFoodPosition(currentSnake));
        onScoreUpdate(currentSnake.length - 1);
      } else {
        currentSnake.pop();
      }

      setSnake(currentSnake);
    }

    // 3rd Person Camera Logic
    const head = snakeRef.current[0];
    const currentDir = directionRef.current;
    
    // Smooth the direction for camera to avoid jarring swings
    const targetDir = new THREE.Vector3(currentDir[0], 0, currentDir[1]);
    smoothDirRef.current.lerp(targetDir, 0.1);
    
    // Target position for the camera to look at (the snake's head)
    const headPos = new THREE.Vector3(head[0] + 0.5, 0.5, head[1] + 0.5);
    cameraTargetRef.current.lerp(headPos, 0.2);
    
    // Desired camera position: behind and slightly above the snake
    const offset = new THREE.Vector3(smoothDirRef.current.x * -12, 8, smoothDirRef.current.z * -12);
    const desiredCamPos = cameraTargetRef.current.clone().add(offset);

    // Smoothly interpolate camera position
    state.camera.position.lerp(desiredCamPos, 0.1);
    state.camera.lookAt(cameraTargetRef.current);
  });

  return (
    <>
      <ambientLight intensity={0.6} color="#ffffff" />
      <directionalLight position={[10, 20, 10]} intensity={1.5} color="#fffbeb" />

      {/* Grid Floor */}
      <group position={[0, 0, 0]}>
        <gridHelper args={[GRID_SIZE, GRID_SIZE, '#d6d3d1', '#e7e5e4']} />
        <Plane args={[GRID_SIZE, GRID_SIZE]} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
          <meshStandardMaterial color="#f5f5f4" />
        </Plane>
      </group>

      {/* Fences */}
      <Box position={[0, 0.5, -GRID_SIZE / 2 - 0.5]} args={[GRID_SIZE + 2, 1, 1]}>
        <meshStandardMaterial color="#fbbf24" />
      </Box>
      <Box position={[0, 0.5, GRID_SIZE / 2 + 0.5]} args={[GRID_SIZE + 2, 1, 1]}>
        <meshStandardMaterial color="#fbbf24" />
      </Box>
      <Box position={[-GRID_SIZE / 2 - 0.5, 0.5, 0]} args={[1, 1, GRID_SIZE]}>
        <meshStandardMaterial color="#fbbf24" />
      </Box>
      <Box position={[GRID_SIZE / 2 + 0.5, 0.5, 0]} args={[1, 1, GRID_SIZE]}>
        <meshStandardMaterial color="#fbbf24" />
      </Box>

      {/* Snake */}
      {snake.map((segment, index) => (
        <SnakeSegment 
          key={index} 
          position={segment as [number, number]} 
          isHead={index === 0} 
        />
      ))}

      {/* Food */}
      <FoodCube position={food as [number, number]} />
    </>
  );
}
