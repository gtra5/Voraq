import { useRef } from 'react';
import { motion } from 'framer-motion';

const ArcPath = ({ 
  width = 400, 
  height = 200, 
  color = 'var(--color-cobalt)',
  strokeWidth = 2,
  dots = 5,
  animate = true,
  className = ''
}) => {
  const pathRef = useRef(null);

  // Generate arc path data
  const generateArcPath = () => {
    const startX = 20;
    const startY = height / 2;
    const endX = width - 20;
    const endY = height / 2;
    const controlX = width / 2;
    const controlY = height;
    
    return `M ${startX} ${startY} Q ${controlX} ${controlY} ${endX} ${endY}`;
  };

  // Generate dot positions along the arc
  const generateDotPositions = () => {
    const positions = [];
    for (let i = 0; i < dots; i++) {
      const progress = i / (dots - 1);
      const x = 20 + progress * (width - 40);
      const y = (height / 2) + Math.sin(progress * Math.PI) * (height / 2);
      positions.push({ x, y });
    }
    return positions;
  };

  const dotPositions = generateDotPositions();

  return (
    <svg 
      width={width} 
      height={height} 
      className={className}
      viewBox={`0 0 ${width} ${height}`}
    >
      {/* Background arc */}
      <path
        d={generateArcPath()}
        stroke="var(--color-hairline)"
        strokeWidth={strokeWidth}
        fill="none"
      />
      
      {/* Animated arc */}
      {animate && (
        <motion.path
          ref={pathRef}
          d={generateArcPath()}
          stroke={color}
          strokeWidth={strokeWidth}
          fill="none"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.5, ease: "easeInOut" }}
        />
      )}
      
      {/* Milestone dots */}
      {dotPositions.map((pos, index) => (
        <motion.circle
          key={index}
          cx={pos.x}
          cy={pos.y}
          r={4}
          fill={color}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ 
            scale: 1, 
            opacity: 1 
          }}
          transition={{ 
            delay: animate ? 0.5 + index * 0.2 : 0,
            duration: 0.3 
          }}
        />
      ))}
    </svg>
  );
};

export default ArcPath;