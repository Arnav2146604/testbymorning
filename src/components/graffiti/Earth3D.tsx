"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

export default function Earth3D() {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const earthRef = useRef<THREE.Mesh | null>(null);
  const scrollProgress = useRef(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!containerRef.current) return;

    // Scene setup
    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.background = null; // Transparent background

    // Add stars
    const starsGeometry = new THREE.BufferGeometry();
    const starCount = 1000;
    const positions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount * 3; i += 3) {
      positions[i] = (Math.random() - 0.5) * 200;
      positions[i + 1] = (Math.random() - 0.5) * 200;
      positions[i + 2] = (Math.random() - 0.5) * 200;
    }
    starsGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const starsMaterial = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.1,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.6,
    });
    const stars = new THREE.Points(starsGeometry, starsMaterial);
    scene.add(stars);

    // Camera setup
    const camera = new THREE.PerspectiveCamera(
      75,
      containerRef.current.clientWidth / containerRef.current.clientHeight,
      0.1,
      1000
    );
    cameraRef.current = camera;
    camera.position.z = 2.5;

    // Renderer setup
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    rendererRef.current = renderer;
    renderer.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    containerRef.current.appendChild(renderer.domElement);

    // Create Earth
    const geometry = new THREE.IcosahedronGeometry(1, 64);

    // Create a canvas texture for Earth
    const canvas = document.createElement("canvas");
    canvas.width = 2048;
    canvas.height = 1024;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      // Gradient ocean background
      const oceanGradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
      oceanGradient.addColorStop(0, "#0d4a6d");
      oceanGradient.addColorStop(0.5, "#1a5e7a");
      oceanGradient.addColorStop(1, "#0d4a6d");
      ctx.fillStyle = oceanGradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Land (green continents with variation)
      const landGradient = ctx.createRadialGradient(1024, 512, 0, 1024, 512, 1000);
      landGradient.addColorStop(0, "#3a6b2f");
      landGradient.addColorStop(1, "#2d5016");

      // Draw continents with better shapes
      ctx.fillStyle = "#2d5016";

      // North America
      ctx.beginPath();
      ctx.ellipse(200, 300, 150, 180, -0.3, 0, Math.PI * 2);
      ctx.fill();

      // South America
      ctx.beginPath();
      ctx.ellipse(300, 500, 80, 120, -0.4, 0, Math.PI * 2);
      ctx.fill();

      // Greenland
      ctx.beginPath();
      ctx.ellipse(550, 150, 60, 80, 0, 0, Math.PI * 2);
      ctx.fill();

      // Europe
      ctx.beginPath();
      ctx.ellipse(1000, 250, 120, 100, 0, 0, Math.PI * 2);
      ctx.fill();

      // Africa
      ctx.beginPath();
      ctx.ellipse(1100, 450, 130, 160, 0, 0, Math.PI * 2);
      ctx.fill();

      // Asia
      ctx.beginPath();
      ctx.ellipse(1400, 300, 200, 180, 0.2, 0, Math.PI * 2);
      ctx.fill();

      // Australia
      ctx.beginPath();
      ctx.ellipse(1550, 600, 80, 90, 0, 0, Math.PI * 2);
      ctx.fill();

      // Antarctica
      ctx.fillRect(0, 850, canvas.width, canvas.height);

      // Clouds/atmosphere - more realistic
      ctx.fillStyle = "rgba(200, 220, 255, 0.08)";
      for (let i = 0; i < 80; i++) {
        const x = Math.random() * canvas.width;
        const y = Math.random() * canvas.height;
        const size = Math.random() * 150 + 40;
        ctx.beginPath();
        ctx.ellipse(x, y, size, size * 0.5, Math.random() * Math.PI, 0, Math.PI * 2);
        ctx.fill();
      }

      // Add subtle noise for detail
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;
      for (let i = 0; i < data.length; i += 4) {
        const noise = Math.random() * 30 - 15;
        data[i] += noise;
        data[i + 1] += noise;
        data[i + 2] += noise;
      }
      ctx.putImageData(imageData, 0, 0);
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.magFilter = THREE.LinearFilter;
    texture.minFilter = THREE.LinearMipmapLinearFilter;

    const material = new THREE.MeshPhongMaterial({
      map: texture,
      emissive: 0x112244,
      emissiveIntensity: 0.3,
      shininess: 5,
    });

    const earth = new THREE.Mesh(geometry, material);
    earthRef.current = earth;
    scene.add(earth);

    // Atmosphere glow - creates a blue halo
    const atmosphereGeo = new THREE.IcosahedronGeometry(1.04, 32);
    const atmosphereMatl = new THREE.MeshBasicMaterial({
      color: 0x4f7cff,
      transparent: true,
      opacity: 0.15,
      side: THREE.BackSide,
    });
    const atmosphere = new THREE.Mesh(atmosphereGeo, atmosphereMatl);
    scene.add(atmosphere);

    // Additional atmosphere layer for depth
    const atmosphereGeo2 = new THREE.IcosahedronGeometry(1.06, 16);
    const atmosphereMatl2 = new THREE.MeshBasicMaterial({
      color: 0x7c5cfc,
      transparent: true,
      opacity: 0.08,
      side: THREE.BackSide,
    });
    const atmosphere2 = new THREE.Mesh(atmosphereGeo2, atmosphereMatl2);
    scene.add(atmosphere2);

    // Lighting setup
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xffffff, 1.5);
    sunLight.position.set(5, 3, 5);
    sunLight.castShadow = true;
    scene.add(sunLight);

    const hemisphereLight = new THREE.HemisphereLight(0x87ceeb, 0x000033, 0.8);
    scene.add(hemisphereLight);

    // Point light for rim lighting
    const rimLight = new THREE.PointLight(0x4f7cff, 0.8);
    rimLight.position.set(-5, 2, -5);
    scene.add(rimLight);

    // Mark scene as loaded
    setIsLoading(false);

    // Handle scroll
    const handleScroll = () => {
      const scrollY = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      scrollProgress.current = scrollY / docHeight;
    };

    window.addEventListener("scroll", handleScroll);

    // Animation loop
    let animationFrameId: number;
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      if (earthRef.current) {
        // Continuous rotation (slower on scroll)
        const rotationSpeed = 0.0005 * (1 - scrollProgress.current * 0.3);
        earthRef.current.rotation.y += rotationSpeed;

        // Scroll-based camera orbit - more dramatic angles
        const scrollAngle = scrollProgress.current * Math.PI * 2.5; // Extended rotation
        const radius = 2.2 + scrollProgress.current * 0.8; // Dynamic distance
        camera.position.x = Math.sin(scrollAngle) * radius;
        camera.position.y = Math.cos(scrollAngle * 0.7) * 1.2 + 0.3; // Higher Y variation
        camera.position.z = Math.cos(scrollAngle) * radius;
        camera.lookAt(0, 0.2, 0); // Look slightly above center

        // Tilt and scale Earth based on scroll
        earthRef.current.rotation.z = Math.sin(scrollProgress.current * Math.PI) * 0.4;
        earthRef.current.rotation.x = Math.sin(scrollProgress.current * Math.PI * 0.7) * 0.2;

        // Subtle scale pulse
        const scalePulse = 1 + Math.sin(Date.now() * 0.001) * 0.02;
        earthRef.current.scale.set(scalePulse, scalePulse, scalePulse);
      }

      renderer.render(scene, camera);
    };

    animate();

    // Handle resize
    const handleResize = () => {
      if (!containerRef.current) return;
      const width = containerRef.current.clientWidth;
      const height = containerRef.current.clientHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(animationFrameId);
      geometry.dispose();
      material.dispose();
      atmosphereGeo.dispose();
      atmosphereMatl.dispose();
      atmosphereGeo2.dispose();
      atmosphereMatl2.dispose();
      starsGeometry.dispose();
      starsMaterial.dispose();
      renderer.dispose();
      if (containerRef.current && renderer.domElement.parentNode === containerRef.current) {
        containerRef.current.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 pointer-events-none transition-opacity duration-1000"
      style={{
        width: "100%",
        height: "100%",
        zIndex: 0,
        opacity: isLoading ? 0 : 0.75,
      }}
    />
  );
}
