import React from 'react';

interface AdPlaceholderProps {
  className?: string;
}

const AdPlaceholder: React.FC<AdPlaceholderProps> = ({ className }) => {
  return (
    <div className={`bg-gray-100 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center p-4 text-gray-400 text-sm ${className}`}>
      <span>Advertisement Area</span>
    </div>
  );
};

export default AdPlaceholder;
