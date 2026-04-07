import { LogOut } from "lucide-react";

import React, { useState, useEffect, useRef } from "react";
import { getUserStatus } from "../userUtils";

import { Link } from "react-router-dom";
import { ChevronDown, ChevronRight } from "lucide-react";
import MenuButton from "./MenuButton";
import "../App.css";
import axios from "axios";
import config from "./../config";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useAppDispatch } from "@/Redux/Hooks";
import { logout } from "@/Redux/UserSlice";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
interface SidebarProps {
  isOpen: boolean;
  onToggle: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, onToggle }) => {
  const [fromDate] = useState(sessionStorage.getItem("fromDate"));
  const [toDate] = useState(sessionStorage.getItem("toDate"));

  const sidebarRef = useRef<HTMLDivElement>(null);

  const [showLogoutDialog, setShowLogoutDialog] = useState(false);
  const [activeTab, setActiveTab] = useState<
    | "define"
    | "enteries"
    | "transaction"
    | "reports"
    | "sms"
    | "settings"
    | null
  >(null);
  const [activeLink, setActiveLink] = useState<string | null>("ChartOfAccount");
  const [activeSubLink, setActiveSubLink] = useState<string | null>(null);
  const [parentTab, setParentTab] = useState<string | null>(null);
  const [menuVisibility, setMenuVisibility] = useState<Record<string, boolean>>(
    {},
  );
  const [userLevel,setUserLevel]=useState("");

  useEffect(()=>
  {
      const getuserLevel=async()=>
      {
           const userLevelURL = `${config.baseURL}Login/GetCurrentUserLevel`;
   const userResponse=await axios.get(userLevelURL);
   setUserLevel(userResponse.data);
      }

      getuserLevel()
  },[])

  const shouldShowMenu = (menuName: string) => {
    // If user is Admin, show all menus
    // 


    if (userLevel === "A") return true;
    // For Limited users, check the visibility from menuVisibility state
    return menuVisibility[menuName] || false;
  };

  const [menuNames, setMenuNames] = useState<string[]>([]);

  const getMenuNames = async () => {
    const URL = `${config.baseURL}Login/GetMenuName?softwarename=FMS`;
    try {
      const response = await axios.get(URL);
      setMenuNames(response.data);
    } catch (err) {
      console.log("Error fetching menu names:", err);
    }
  };

  useEffect(() => {
    getMenuNames();
  }, []);

  useEffect(() => {
    const fetchMenuVisibility = async () => {
      const userId = sessionStorage.getItem("userId") ?? "";
      const financialYear = sessionStorage.getItem("FinancialYear") ?? "";
      const site = sessionStorage.getItem("site") ?? "";

      console.log("called menu visibility", userId, financialYear, site);

      if (!userId || !financialYear || !site) return;
      if (menuNames.length === 0) return;

      try {
        const visibilityStates: Record<string, boolean> = {};
        await Promise.all(
          menuNames.map(async (menuName) => {
            try {
              const response = await axios.get(
                `${config.baseURL}Login/CheckMenuVisibility`,
                {
                  params: { userId, financialYear, site, menuName },
                },
              );

              visibilityStates[menuName] = response.data;
            } catch (error) {
              console.error(
                `Error fetching visibility for ${menuName}:`,
                error,
              );
              visibilityStates[menuName] = false;
            }
          }),
        );

        setMenuVisibility(visibilityStates);
      } catch (error) {
        console.error("Error in fetchMenuVisibility:", error);
      }
    };

    fetchMenuVisibility();
  }, [menuNames]);




     useEffect(() => {
      const fetchUserRights=async()=>
      {
        getUserStatus("Login");
      const  userId = sessionStorage.getItem("userId") ?? "";
        const URL=`${config.baseURL}Login/fetchMenusVisibilityStatus`;
        const response=await axios.get(URL, { params: { userId }});
      
        response.data?.map((obj:any)=>
        {
          if(obj.visibility)
          {
            setMenuVisibility((prev)=>
            ({
              ...prev,
              [obj.menuName]:obj.visibility
            }))
          }
        })
      }
      fetchUserRights();
      
  }, [sessionStorage.getItem("userId") ?? "", sessionStorage.getItem("Site") ?? ""]);


  const handleTabClick = (
    tab:
      | "define"
      | "enteries"
      | "transaction"
      | "reports"
      | "sms"
      | "settings"
      | null,
  ) => {
    setActiveTab(tab === activeTab ? null : tab);
    if (tab !== activeTab) {
      setActiveLink(null);
      setActiveSubLink(null);
      setParentTab(null);
    }
  };
  const handleLinkClick = (linkName: string) => {
    // Toggle the link if it's already active
    if (activeLink === linkName) {
      setActiveLink(null);
      setActiveSubLink(null);
    } else {
      setActiveLink(linkName);
      setParentTab(activeTab);
    }
  };

  const handleSubLinkClick = (subLinkName: string) => {
    // Toggle the sublink if it's already active
    if (activeSubLink === subLinkName) {
      setActiveSubLink(null);
    } else {
      setActiveSubLink(subLinkName);
      setParentTab(activeLink);
    }
  };
  const dispatch = useAppDispatch();
  const handleLogoutConfirm = async () => {
    // try {
    //   getUserStatus("Logout");
    // } catch (err) {
    //   console.log("Error in getUserStatus", err);
    // }

    localStorage.removeItem('auth');
        dispatch(logout());
    
      sessionStorage.clear();
       window.location.href = "/";
  };

  const isActive = (type: "link" | "sublink", name: string) => {
    if (type === "link") {
      if (activeLink === name) return true;
      if (activeSubLink) {
        switch (name) {
          case "trialbalance":
            return [
              "periodic",
              "opening",
              "todate",
              "closing",
              "submainaccounts",
              "controlaccounts",
            ].some((prefix) =>
              activeSubLink.toLowerCase().includes(prefix.toLowerCase()),
            );
          case "voucherreports":
            return [
              "lists",
              "transactionreports",
              "editreports",
              "voucher",
              "datewise",
              "mismatch",
              "pdc",
            ].some((prefix) =>
              activeSubLink.toLowerCase().includes(prefix.toLowerCase()),
            );
          default:
            return (
              activeSubLink.toLowerCase().startsWith(name.toLowerCase()) ||
              parentTab === name
            );
        }
      }
      return false;
    }

    if (type === "sublink") {
      if (activeSubLink === name) return true;
      if (activeSubLink) {
        switch (name) {
          case "periodic":
            return ["periodi", "periodicactivity", "periodicclosing"].some(
              (prefix) =>
                activeSubLink.toLowerCase().includes(prefix.toLowerCase()),
            );
          case "lists":
            return [
              "voucherview",
              "datewiselist",
              "mismatchlist",
              "pdclist",
            ].some((prefix) =>
              activeSubLink.toLowerCase().includes(prefix.toLowerCase()),
            );
          case "transactionreports":
            return ["vouchersbydate", "vouchersbyuser"].some((prefix) =>
              activeSubLink.toLowerCase().includes(prefix.toLowerCase()),
            );
          case "editreports":
            return ["voucherseditbydate", "voucherseditbyuser"].some((prefix) =>
              activeSubLink.toLowerCase().includes(prefix.toLowerCase()),
            );
          default:
            return (
              activeSubLink.toLowerCase().startsWith(name.toLowerCase()) ||
              parentTab === name
            );
        }
      }
      return false;
    }

    return false;
  };
  const renderIcon = (isExpanded: boolean) => {
    return isExpanded ? (
      <ChevronDown className="ml-auto mt-1 w-4 h-4" strokeWidth={2} />
    ) : (
      <ChevronRight className="ml-auto mt-1 w-4 h-4" strokeWidth={2} />
    );
  };

  const handleGetStudentsList = async (type: any) => {
    try {
      getUserStatus("Login");

      const branchcode = "";
      const branchName1 = "";
      const classID = 0;
      const className = "";
      const sectionID = 0;
      const sectionName = "";
      const cnic = "";
      const religion = "";
      const professionID = 0;
      const professionName = "";
      const studentID = 0;

      const response = await axios.get(
        `${config.baseURL}FMSReports/ListOfStudents?type=${type}`,
        { responseType: "blob" },
      );

      if (response.status === 200) {
        const pdfBlob = new Blob([response.data], { type: "application/pdf" });
        const pdfUrl = URL.createObjectURL(pdfBlob);
        window.open(pdfUrl, "_blank");
      }
    } catch (error) {
      console.error("Error opening PDF:", error);
    }
  };

  return (
    <>
      <ToastContainer />
      <div
        className={`transition-transform duration-300 ease-in-out fixed inset-0 ${
          isOpen ? "opacity-0" : "opacity-0 pointer-events-none"
        }`}
        onClick={onToggle}
      ></div>
      <button
        id="toggleButton"
        onClick={onToggle}
        className={`transition-margin-left duration-300 ease-in-out fixed top-2 z-50 p-3 rounded-full flex items-center justify-center 2xl:w-10 2xl:h-10 md:w-9 md:h-9 sm:w-8 sm:h-8 w-8 h-8 ${
          isOpen
            ? "bg-white 2xl:left-[17rem] lg:left-[15.8rem] sm:left-[14.5rem] left-[11.7rem] translate-x-0"
            : "bg-[#305caa] lg:left-12"
        }`}
      >
        <div className="space-y-1">
          {isOpen ? (
            <div className="relative flex items-center justify-center ">
              <span className="absolute bg-black transform rotate-45 w-3 h-0.5 sm:w-3 sm:h-0.5 md:w-3.5 md:h-0.5"></span>
              <span className="absolute bg-black transform -rotate-45 w-3 h-0.5 sm:w-3 sm:h-0.5 md:w-3.5 md:h-0.5"></span>
            </div>
          ) : (
            <>
              <MenuButton />
            </>
          )}
        </div>
      </button>
      <div
        ref={sidebarRef}
        id="sidebar"
        className={`shadow-lg fixed z-50 top-0 left-0 h-full 2xl:w-[270px] lg:w-[250px] sm:w-[230px] w-[185px] bg-white transform ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        } transition-transform duration-300 ease-in-out `}
      >
        <h2 className="p-3 pl-2 2xl:p-2.5 bg-[#305caa] text-white text-lg lg:text-xl 2xl:text-2xl sticky top-0 z-50">
          Menu
        </h2>
        <div className="p-2 overflow-y-auto h-full overflow-hidden">


          <div className="space-y-2 ml-1">
            {shouldShowMenu("Dashboard") && (   
                   
              <Link to="/MainPage">
                <p
                  onClick={() => {
                    handleLinkClick("MainPage");
                    onToggle();
                  }}
              className={`flex justify-start border-b border-[#E0E0E0] w-full rounded hover:bg-[#305caa] hover:text-white text-black p-2 cursor-pointer text-left font-medium text-xs lg:text-base 2xl:text-lg active:shadow-inner transform active:translate-y-0.5 ${
                    isActive("link", "MainPage")
                      ? "bg-[#305caa] text-white"
                      : "text-black"
                  }`}
                >
                  Dashboard
                </p>
              </Link>
   
               )} 
            {/* ---------------------------Define----------------------------------------------- */}
            {/* <div
              className={`flex justify-start border-b border-[#E0E0E0] w-full rounded hover:bg-[#305caa] hover:text-white text-black p-2 cursor-pointer text-left font-medium text-xs lg:text-base 2xl:text-lg active:shadow-inner transform active:translate-y-0.5 ${
                activeTab === "define"
                  ? "bg-[#305caa] text-white"
                  : "text-black"
              }`}
              onClick={() => handleTabClick("define")}
            >
              Define
              {renderIcon(activeTab === "define")}
            </div>
            {activeTab === "define" && (
              <div className="space-y-2 pl-4">
               {shouldShowMenu("Define Campus") && (
                <Link to="DefineCampus">
                  <p
                    onClick={() => {
                      handleLinkClick("DefineCampus");
                      onToggle();
                    }}
                    className={`flex justify-start border-b border-[#E0E0E0] w-full rounded hover:bg-[#305caa] hover:text-white text-black p-2 cursor-pointer text-left font-medium text-xs lg:text-sm 2xl:text-base active:shadow-inner transform active:translate-y-0.5 ${
                      activeLink === "DefineCampus"
                        ? "bg-[#305caa] text-white"
                        : "text-black"
                    }`}
                  >
                    Define Campus
                  </p>
                </Link>
                 )}

                 {shouldShowMenu("Define Designation") && ( 
                <Link to="DefineDesignation">
                  <p
                    onClick={() => {
                      handleLinkClick("DefineDesignation");
                      onToggle();
                    }}
                    className={`flex justify-start border-b border-[#E0E0E0] w-full rounded hover:bg-[#305caa] hover:text-white text-black p-2 cursor-pointer text-left font-medium text-xs lg:text-sm 2xl:text-base active:shadow-inner transform active:translate-y-0.5 ${
                      activeLink === "DefineDesignation"
                        ? "bg-[#305caa] text-white"
                        : "text-black"
                    }`}
                  >
                    Define Designation
                  </p>
                </Link>
                 )}  

              {shouldShowMenu("Define User") && (
                <Link to="DefineUser">
                  <p
                    onClick={() => {
                      handleLinkClick("DefineUser");
                      onToggle();
                    }}
                    className={`flex justify-start border-b border-[#E0E0E0] w-full rounded hover:bg-[#305caa] hover:text-white text-black p-2 cursor-pointer text-left font-medium text-xs lg:text-sm 2xl:text-base active:shadow-inner transform active:translate-y-0.5 ${
                      activeLink === "DefineUser"
                        ? "bg-[#305caa] text-white"
                        : "text-black"
                    }`}
                  >
                    Define User
                  </p>
                </Link>
               )} 
              </div>
            )} */}

         

             {/* <div
              className={`flex justify-start border-b border-[#E0E0E0] w-full rounded hover:bg-[#305caa] hover:text-white text-black p-2 cursor-pointer text-left font-medium text-xs lg:text-base 2xl:text-lg active:shadow-inner transform active:translate-y-0.5 ${
                activeTab === "reports"
                  ? "bg-[#305caa] text-white"
                  : "text-black"
              }`}
              onClick={() => handleTabClick("reports")}
            >
              Reports
              {renderIcon(activeTab === "reports")}
            </div>
            {activeTab === "reports" && (
              <div>
                {shouldShowMenu("PRF Account Report") && (
                <Link to="PrfAccountReport">
                  <p
                    onClick={() => {
                      handleLinkClick("PrfAccountReport");
                      onToggle();
                    }}
                    className={`flex justify-start border-b border-[#E0E0E0] w-full rounded hover:bg-[#305caa] hover:text-white text-black p-2 cursor-pointer text-left font-medium text-xs lg:text-sm 2xl:text-base active:shadow-inner transform active:translate-y-0.5 ${
                      activeLink === "PrfAccountReport"
                        ? "bg-[#305caa] text-white"
                        : "text-black"
                    }`}
                  >
                   PRF Account Report
                  </p>
                </Link>
                )}

                
              </div>
            )} */}


{/* {shouldShowMenu("Update Profile") && ( */}
    <Link to="/itemcoding">
        <p
            onClick={() => {
                handleLinkClick("itemcoding");
                onToggle();
            }}
            className={`flex justify-start border-b border-[#E0E0E0] w-full rounded hover:bg-[#305caa] hover:text-white text-black p-2 cursor-pointer text-left font-medium text-xs lg:text-base 2xl:text-lg active:shadow-inner transform active:translate-y-0.5 ${
                isActive("link", "itemcoding")
                    ? "bg-[#305caa] text-white"
                    : "text-black"
            }`}
        >
            Item Coding
        </p>
    </Link>
{/* )} */}

<Link to="/salesinvoice">
        <p
            onClick={() => {
                handleLinkClick("salesinvoice");
                onToggle();
            }}
            className={`flex justify-start border-b border-[#E0E0E0] w-full rounded hover:bg-[#305caa] hover:text-white text-black p-2 cursor-pointer text-left font-medium text-xs lg:text-base 2xl:text-lg active:shadow-inner transform active:translate-y-0.5 ${
                isActive("link", "salesinvoice")
                    ? "bg-[#305caa] text-white"
                    : "text-black"
            }`}
        >
            Sales Invoice
        </p>
    </Link>

{/* {shouldShowMenu("User Rights") && (    */}
               
                   
              {/* <Link to="/userRights">
                <p
                  onClick={() => {
                    handleLinkClick("userRights");
                    onToggle();
                  }}
              className={`flex justify-start border-b border-[#E0E0E0] w-full rounded hover:bg-[#305caa] hover:text-white text-black p-2 cursor-pointer text-left font-medium text-xs lg:text-base 2xl:text-lg active:shadow-inner transform active:translate-y-0.5 ${
                    isActive("link", "userRights")
                      ? "bg-[#305caa] text-white"
                      : "text-black"
                  }`}
                >
                  Chart Of Account
                </p>
              </Link>
                 */}


                  <Link to="/chartofaccount">
                <p
                  onClick={() => {
                    handleLinkClick("chartofaccount");
                    onToggle();
                  }}
              className={`flex justify-start border-b border-[#E0E0E0] w-full rounded hover:bg-[#305caa] hover:text-white text-black p-2 cursor-pointer text-left font-medium text-xs lg:text-base 2xl:text-lg active:shadow-inner transform active:translate-y-0.5 ${
                    isActive("link", "chartofaccount")
                      ? "bg-[#305caa] text-white"
                      : "text-black"
                  }`}
                >
                  Chart Of Account
                </p>
              </Link>
                
            
               {/* )} */}

            {/* Logout Button Area */}
            <div className="p-2 border-t border-gray-200 mt-auto mb-4">
              <div
                className="flex justify-start items-center border-b border-[#E0E0E0] w-full rounded hover:bg-[#305caa] hover:text-white text-black p-2 cursor-pointer text-left font-medium text-xs lg:text-base 2xl:text-lg active:shadow-inner transform active:translate-y-0.5"
                onClick={() => setShowLogoutDialog(true)}
              >
                {/* <LogOut className="mr-2 w-4 h-4 lg:w-5 lg:h-5" /> */}
                Logout
              </div>
            </div>

            <AlertDialog
              open={showLogoutDialog}
              onOpenChange={setShowLogoutDialog}
            >
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>
                    Are you sure you want to logout?
                  </AlertDialogTitle>
                  <AlertDialogDescription>
                    This will end your current session and redirect you to the
                    login page.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handleLogoutConfirm}
                    className="bg-[#305caa] hover:bg-[#cf7f00] text-white"
                  >
                    Logout
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
