import React from "react";
import Navbar from "@/components/Navbar";
import powersoftlogo from "@/components/images/powersoftlogo.png";
import image from "@/components/images/image.png";
const Logo: React.FC = () => {
  return (
    <>
      <Navbar title="Digital Invoicing" />
      <div className="h-[calc(100vh-64px)] flex items-center justify-center p-4 overflow-hidden">
        <div className="max-w-4xl w-full">
          <div className="bg-white rounded-xl">
            {/* Image Container */}
            <div className="relative h-[500px] w-full flex items-center justify-center">
              <img
                src={image}
                alt="Powersoft19 Logo"
                className="max-w-full max-h-full object-contain p-8"
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Logo;