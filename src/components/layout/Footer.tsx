
import React from 'react';

const Footer: React.FC = () => {
  return (
    <div className="text-white p-4 text-center text-xs">
      <p>&copy; {new Date().getFullYear()} Acrylic Solution Pvt Ltd. All rights reserved.</p>
    </div>
  );
};

export default Footer;
