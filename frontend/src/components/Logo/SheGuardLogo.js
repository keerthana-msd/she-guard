import React from 'react';

const SheGuardLogo = ({ className = "w-10 h-10", showText = false }) => {
  return (
    <img 
      src="/images/logo.png" 
      alt="SheGuard Logo" 
      className={className}
    />
  );
};

export default SheGuardLogo;
