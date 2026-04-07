import React, { useState, useEffect } from 'react';
import { getUserStatus } from '@/userUtils';

interface NavbarProps {
  title: string;
  sticky?: boolean;
  className?: string;
}

interface UserData {
  UserName: string;
  UserId: string;
  Designation: string;
  UserLevel: string;
  Manager: string;
  [key: string]: any;
}

const Navbar: React.FC<NavbarProps> = ({ 
  title, 
  sticky = true, 
  className = "" 
}) => {
  const [currentUser, setCurrentUser] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCurrentUser();
  }, []);

  const loadCurrentUser = async () => {
    try {
      const userResponse = await getUserStatus("Login");
      
      if (userResponse) {
        let userData: UserData;
        
        if (userResponse.data) {
          userData = {
            UserName: userResponse.data.UserName || "",
            UserId: userResponse.data.UserId || "",
            Designation: userResponse.data.Designation || "",
            UserLevel: userResponse.data.UserLevel || "",
            Manager: userResponse.data.Manager || "",
          };
        } else {
          userData = {
            UserName: userResponse.UserName || "",
            UserId: userResponse.data?.UserId || "",
            Designation: userResponse.Designation || "",
            UserLevel: userResponse.UserLevel || "",
            Manager: userResponse.Manager || "",
          };
        }
        
        setCurrentUser(userData);
      }
    } catch (error) {
      console.error("Failed to load user data:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`
      flex 
      items-center 
      justify-between 
      bg-[#305caa]
      ${sticky ? 'sticky top-0' : ''} 
      z-10 
      p-3
      ${className}
    `}>
      <div className="flex-1 text-center">
        <h1 className="
          font-medium 
          text-base 
          sm:text-lg 
          md:text-xl 
          text-white 
          inline-block
        ">
          {title}
        </h1>
      </div>
      
      <div className="text-white text-sm sm:text-base font-medium whitespace-nowrap">
        {loading ? (
          <span className="opacity-70">Loading...</span>
        ) : currentUser?.UserName ? (
          <span className="flex items-center gap-1">
            <svg 
              className="w-4 h-4 inline-block mr-1" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={2} 
                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" 
              />
            </svg>
            {currentUser.UserName}
          </span>
        ) : (
          <span className="opacity-50">Guest</span>
        )}
      </div>
    </div>
  );
};

export default Navbar;