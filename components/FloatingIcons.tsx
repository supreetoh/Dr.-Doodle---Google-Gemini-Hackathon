import React, { useEffect, useState } from 'react';
import { 
  Stethoscope, Pill, Heart, Activity, FileText, 
  Thermometer, Syringe, PlusSquare, Dna 
} from 'lucide-react';

const icons = [
  Stethoscope, Pill, Heart, Activity, FileText, 
  Thermometer, Syringe, PlusSquare, Dna
];

const FloatingIcons: React.FC = () => {
  const [items, setItems] = useState<any[]>([]);

  useEffect(() => {
    // Generate random items
    const newItems = Array.from({ length: 15 }).map((_, i) => ({
      id: i,
      Icon: icons[Math.floor(Math.random() * icons.length)],
      top: `${Math.random() * 90}%`,
      left: `${Math.random() * 90}%`,
      size: Math.random() * 24 + 24, // 24px to 48px
      duration: Math.random() * 20 + 10, // 10s to 30s
      delay: Math.random() * 5,
      opacity: Math.random() * 0.15 + 0.05, // Subtle opacity
      animation: i % 2 === 0 ? 'drift' : 'drift-reverse',
      rotation: Math.random() * 360
    }));
    setItems(newItems);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none -z-5 overflow-hidden">
      {items.map((item) => (
        <div
          key={item.id}
          className="absolute text-teal-600 dark:text-teal-400"
          style={{
            top: item.top,
            left: item.left,
            opacity: item.opacity,
            animation: `${item.animation} ${item.duration}s linear infinite`,
            animationDelay: `-${item.delay}s`,
            transform: `rotate(${item.rotation}deg)`
          }}
        >
          <item.Icon size={item.size} />
        </div>
      ))}
    </div>
  );
};

export default FloatingIcons;