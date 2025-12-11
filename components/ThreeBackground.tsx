import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

const ThreeBackground: React.FC = () => {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mountRef.current) return;

    // 1. Scene Setup
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0xffffff, 0.0015);

    // 2. Camera
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 40;

    // 3. Renderer
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    mountRef.current.appendChild(renderer.domElement);

    // 4. Objects - Increase density
    const particlesGeometry = new THREE.BufferGeometry();
    const particlesCount = 1200; // Increased count
    
    const posArray = new Float32Array(particlesCount * 3);
    
    for(let i = 0; i < particlesCount * 3; i++) {
        posArray[i] = (Math.random() - 0.5) * 120; // Wider spread
    }
    
    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    
    const canvas = document.createElement('canvas');
    canvas.width = 32;
    canvas.height = 32;
    const ctx = canvas.getContext('2d');
    if (ctx) {
        ctx.beginPath();
        ctx.arc(16, 16, 14, 0, 2 * Math.PI);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
    }
    const particleTexture = new THREE.CanvasTexture(canvas);

    const material = new THREE.PointsMaterial({
        size: 0.6,
        map: particleTexture,
        transparent: true,
        opacity: 0.5,
        color: 0x14b8a6,
        blending: THREE.AdditiveBlending,
        depthWrite: false
    });
    
    const material2 = new THREE.PointsMaterial({
        size: 0.4,
        map: particleTexture,
        transparent: true,
        opacity: 0.3,
        color: 0x3b82f6,
        blending: THREE.AdditiveBlending,
        depthWrite: false
    });

    const particlesMesh = new THREE.Points(particlesGeometry, material);
    const particlesMesh2 = new THREE.Points(particlesGeometry, material2);
    particlesMesh2.position.x = 10;
    
    scene.add(particlesMesh);
    scene.add(particlesMesh2);

    // 5. Connecting Lines - More connections
    const lineMaterial = new THREE.LineBasicMaterial({ color: 0x14b8a6, transparent: true, opacity: 0.1 });
    const lineGeometry = new THREE.BufferGeometry();
    const linePoints = [];
    // Create a mesh-like structure
    for(let i=0; i<150; i++) {
        const x = (Math.random() - 0.5) * 80;
        const y = (Math.random() - 0.5) * 80;
        const z = (Math.random() - 0.5) * 80;
        // Connect to a nearby point
        linePoints.push(x, y, z);
        linePoints.push(x + (Math.random() - 0.5) * 10, y + (Math.random() - 0.5) * 10, z + (Math.random() - 0.5) * 10);
    }
    lineGeometry.setAttribute('position', new THREE.Float32BufferAttribute(linePoints, 3));
    const lines = new THREE.LineSegments(lineGeometry, lineMaterial);
    scene.add(lines);

    // 6. Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    // 7. Interaction
    let mouseX = 0;
    let mouseY = 0;

    const handleMouseMove = (event: MouseEvent) => {
        mouseX = event.clientX;
        mouseY = event.clientY;
    };
    
    document.addEventListener('mousemove', handleMouseMove);

    const handleThemeChange = () => {
        const isDark = document.documentElement.classList.contains('dark');
        if (isDark) {
            scene.fog = new THREE.FogExp2(0x0f172a, 0.02);
            material.color.setHex(0x2dd4bf);
            material2.color.setHex(0x60a5fa);
            lineMaterial.color.setHex(0x2dd4bf);
            lineMaterial.opacity = 0.08;
        } else {
            scene.fog = new THREE.FogExp2(0xf0f9ff, 0.02);
            material.color.setHex(0x0d9488);
            material2.color.setHex(0x2563eb);
            lineMaterial.color.setHex(0x0d9488);
            lineMaterial.opacity = 0.15;
        }
    };
    
    handleThemeChange();
    const observer = new MutationObserver(handleThemeChange);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

    // 8. Animation
    const animate = () => {
        requestAnimationFrame(animate);

        const time = Date.now() * 0.0003;

        particlesMesh.rotation.y = time * 0.1;
        particlesMesh.rotation.x = time * 0.05;
        
        particlesMesh2.rotation.y = time * 0.08 + 1;
        particlesMesh2.rotation.x = time * 0.04 + 1;

        lines.rotation.y = time * 0.05;

        // Parallax
        const targetX = (mouseX / window.innerWidth) * 2 - 1;
        const targetY = -(mouseY / window.innerHeight) * 2 + 1;

        particlesMesh.position.x += (targetX * 2 - particlesMesh.position.x) * 0.02;
        particlesMesh.position.y += (targetY * 2 - particlesMesh.position.y) * 0.02;

        renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener('resize', handleResize);

    return () => {
        window.removeEventListener('resize', handleResize);
        document.removeEventListener('mousemove', handleMouseMove);
        observer.disconnect();
        if (mountRef.current) mountRef.current.removeChild(renderer.domElement);
        particlesGeometry.dispose();
        material.dispose();
        material2.dispose();
        lineGeometry.dispose();
        lineMaterial.dispose();
        particleTexture.dispose();
    };
  }, []);

  return <div ref={mountRef} className="fixed inset-0 -z-10 pointer-events-none" />;
};

export default ThreeBackground;