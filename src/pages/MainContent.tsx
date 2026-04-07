import React, { useState, useEffect } from "react";
import {
  Routes,
  Route,
  Navigate,
  useNavigate,
} from "react-router-dom";
import Sidebar from "../Sidebar/Sidebar";
import useMediaQuery from "../Sidebar/useMediaQuery";
import Reports from "../Reports/Reports";
import UpdateProfile from "./UpdateProfile";
import Logo from "./Logo";
import TotalPrf from "@/components/TotalPrf";
import ItemCoding from "./ItemCoding";
import ChartOfAccount from "./ChartOfAccount";
import SalesInvoice from "./SalesInvoice";

// Define Components
import DefineCampus from "./Define/DefineCampus";
import DefineDesignation from "./Define/DefineDesignation";
import DefineUser from "./Define/DefineUser";

// Reports Components
import PrfAccountReport from "@/Reports/PrfAccountReport";

// Transaction
import ProcurementRequestForm from "./Transaction/ProcurementRequestForm";
import PRFmanagerApprovals from "./Transaction/PRFmanagerApprovals";
import PRFceoApprovals from "./Transaction/PRFceoApprovals";
import AccountsApprovals from "./Transaction/AccountsApprovals";
import Rights from "@/UserRights/Rights";

const MainContent: React.FC = () => {
  const isLargeScreen = useMediaQuery("(min-width: 1535px)");
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(isLargeScreen);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const navigate = useNavigate();

  // Check if user is logged in
  useEffect(() => {
    const userId = sessionStorage.getItem("userId");
    if (!userId) {
      // Redirect to login page using navigate instead of window.location
      navigate("/login", { replace: true });
    } else {
      setIsCheckingAuth(false);
    }
  }, [navigate]);

  const handleSidebarToggle = (): void => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  useEffect(() => {
    setIsSidebarOpen(isLargeScreen);
  }, [isLargeScreen]);

  // Show loading while checking auth
  if (isCheckingAuth) {
    return (
      <div className="min-h-screen bg-[#EAF1F6] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#e97620] mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Sidebar isOpen={isSidebarOpen} onToggle={handleSidebarToggle} />
      <div
        className={`transition-margin-left duration-300 ease-in-out ${
          isSidebarOpen ? "2xl:ml-[265px]" : "ml-0"
        }`}
      >
        <div>
          <Routes>
            {/* Default route - Redirect to MainPage */}
            <Route path="/" element={<Navigate to="/MainPage" replace />} />
            
            {/* Main Page */}
            <Route path="/Logo" element={<Logo />} />
            
            {/* System Setup */}
            <Route path="/updateprofile" element={<UpdateProfile />} />
            <Route path="/userRights" element={<Rights />} />
            <Route path="/itemcoding" element={<ItemCoding />} />
            <Route path="/chartofaccount" element={<ChartOfAccount />} />
             <Route path="/salesinvoice" element={<SalesInvoice />} />


            {/* Define Routes */}
            <Route path="/DefineCampus" element={<DefineCampus />} />
            <Route path="/DefineDesignation" element={<DefineDesignation />} />
            <Route path="/ProcurementRequestForm" element={<ProcurementRequestForm />} />
            <Route path="/DefineUser" element={<DefineUser />} />
            <Route path="/PRFmanagerApprovals" element={<PRFmanagerApprovals />} />
            <Route path="/PRFceoApprovals" element={<PRFceoApprovals />} />
            <Route path="/AccountsApprovals" element={<AccountsApprovals />} />

            {/* Reports Routes */}
            <Route path="/PrfAccountReport" element={<PrfAccountReport />} />
            <Route path="/TotalPrf" element={<TotalPrf />} />
            <Route path="/prf-summary" element={<TotalPrf />} />

            {/* Dynamic Reports */}
            <Route path="/reports/:fileName" element={<Reports />} />

            {/* Catch-all route - Redirect to Logo */}
            <Route path="*" element={<Navigate to="/Logo" replace />} />
          </Routes>
        </div>
      </div>
    </div>
  );
};

export default MainContent;