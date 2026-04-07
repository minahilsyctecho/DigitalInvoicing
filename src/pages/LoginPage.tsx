// import React, { useState, useEffect } from "react";
// import axios from "axios";
// import config from "../config";
// import logoImage from "../../public/powersoftlogo.png";
// import { fetchUserData } from "@/Redux/UserSlice";
// import { useAppDispatch } from "@/Redux/Hooks";
// import { useNavigate } from "react-router-dom";

// const LoginPage: React.FC = () => {
//   const [username, setUsername] = useState("");
//   const [password, setPassword] = useState("");
//   const [company, setCompany] = useState("");
//   const [companyList, setCompanyList] = useState<string[]>([]);
//   const [error, setError] = useState("");
//   const [isLoading, setIsLoading] = useState(false);
//   const navigate = useNavigate();
//   useEffect(() => {
//     getCompany();
//     const userId = sessionStorage.getItem("userId");
//     if (userId) {
//         navigate("/Mainpage");
//     }
//   }, []);

//   const getCompany = async () => {
//     try {
//       const URL = `${config.baseURL}Login/GetAllSites`;
//       const response = await axios.get(URL);
//       const getSite = response.data.map((item: { site: string }) => item.site);
//       setCompanyList(getSite);
      
//       if (!getSite.includes("Powersoft") && getSite.length > 0) {
//         setCompany(getSite[0]);
//       }
//     } catch (err) {
//       console.log("Error fetching company list", err);
//     }
//   };
//     const dispatch = useAppDispatch();
//       const handleLogin = (userId:string,userLevel:string) => {
//       localStorage.setItem(
//         'auth',
//         JSON.stringify({ userId, userLevel })
//       );
//       dispatch(fetchUserData({userId,userLevel}));
//   };

// const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {

//   e.preventDefault();
//   setIsLoading(true);
//   setError("");

//   try {
//     const URL = `${config.baseURL}Login/AuthenticateUserLogin?userId=${username}&password=${password}&company=${company}`;

//     const response = await axios.post(URL);

//     console.log("AuthenticateUserLogin",response.data.User)

//     if (response.status === 200) {
//       const { company, user } = response.data;
      
//    handleLogin(response.data.User.userId,response.data.User.userLevel);

//       sessionStorage.setItem("SiteName", company?.name || company || "");
//       sessionStorage.setItem("site", user?.site || "");
//       sessionStorage.setItem("userId", user?.userId || username);
//       sessionStorage.setItem("userLevel", user?.userLevel || "");

//       if (user?.level3Code && user?.level3Code !== null) {
//         sessionStorage.setItem("BranchCode", user.level3Code);
//         sessionStorage.setItem("BranchName", user.level3Name || "");
//       } else if (user?.level1Code && user?.level1Code !== null) {
//         sessionStorage.setItem("BranchCode", user.cbeBranchCode || "");
//         sessionStorage.setItem("BranchName", user.cbeBranchName || "");
//       }

//       navigate("/Mainpage");
//     } else {
//       setError("Incorrect username/password");
//     }
//   } catch (err: any) {
//     console.log("Error During Save", err);
//     setError(
//       err.response?.data?.message ||
//       "Login failed. Please check your credentials and try again."
//     );
//   } finally {
//     setIsLoading(false);
//   }
// };

//   return (
//     <div className="min-h-screen bg-[#EAF1F6] flex flex-col justify-center px-5 py-10 sm:px-6 lg:px-8">
//       <div className="sm:mx-auto sm:w-full sm:max-w-md bg-white shadow-lg rounded-lg overflow-hidden">
     
//           <div className="pt-6 pb-0 px-20">
//           <img src={logoImage} className="h-24 w-full"/>
//         </div>
//         <h1 className="text-center my-2 text-[#e97620] font-semibold">Please Sign-In to Continue </h1>
//         <div className="px-6 pb-6">
//           <form className="space-y-6" onSubmit={handleSubmit}>
//             {/* Keep all your form fields exactly as they are */}
//             <div>
//               <label
//                 htmlFor="username"
//                 className="block text-sm font-medium text-gray-700"
//               >
//                 Username
//               </label>
//               <div className="mt-1">
//                 <input
//                   id="username"
//                   name="username"
//                   type="text"
//                   required
//                   className="block w-full px-3 py-2 border border-orange-300 rounded shadow placeholder-gray-400 focus:outline-none focus:bg-gray-100 sm:text-sm"
//                   placeholder="Enter username"
//                   value={username}
//                   onChange={(e) => setUsername(e.target.value)}
//                   disabled={isLoading}
//                 />
//               </div>
//             </div>
            
//             <div>
//               <label
//                 htmlFor="password"
//                 className="block text-sm font-medium text-gray-700"
//               >
//                 Password
//               </label>
//               <div className="mt-1">
//                 <input
//                   id="password"
//                   name="password"
//                   type="password"
//                   required
//                   className="block w-full px-3 py-2 border border-orange-300 rounded shadow placeholder-gray-400 focus:outline-none focus:bg-gray-100 sm:text-sm"
//                   placeholder="············"
//                   value={password}
//                   onChange={(e) => setPassword(e.target.value)}
//                   disabled={isLoading}
//                 />
//               </div>
//             </div>
            
//             <div>
//               <label
//                 htmlFor="company"
//                 className="block text-sm font-medium text-gray-700"
//               >
//                 Company
//               </label>
//               <div className="mt-1">
//                 <select
//                   id="company"
//                   name="company"
//                   className="block w-full px-3 py-2 border border-orange-300 rounded shadow placeholder-gray-400 focus:outline-none focus:bg-gray-100 sm:text-sm"
//                   value={company}
//                   onChange={(e) => setCompany(e.target.value)}
//                   disabled={isLoading}
//                   required
//                 >
//                   <option value="" disabled>
//                     Select a company
//                   </option>
//                   {companyList.map((companyName, index) => (
//                     <option key={index} value={companyName}>
//                       {companyName}
//                     </option>
//                   ))}
//                 </select>
//               </div>
//             </div>
            
//             <div>
//               <label hidden
//                 htmlFor="financialYear"
//                 className="block text-sm font-medium text-gray-700"
//               >
               
//               </label>
            
//             </div>
            
//             {error && <p className="text-red-500 text-sm">{error}</p>}
            
//             <div>
//               <button
//                 type="submit"
//                 disabled={isLoading}
//                 className="w-full flex justify-center items-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white  bg-[#e97620] hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-800 disabled:opacity-70 disabled:cursor-not-allowed transform active:translate-y-0.5 transition-transform"
//               >
//                 {isLoading ? (
//                   <>
//                     <svg
//                       className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
//                       xmlns="http://www.w3.org/2000/svg"
//                       fill="none"
//                       viewBox="0 0 24 24"
//                     >
//                       <circle
//                         className="opacity-25"
//                         cx="12"
//                         cy="12"
//                         r="10"
//                         stroke="currentColor"
//                         strokeWidth="4"
//                       ></circle>
//                       <path
//                         className="opacity-75"
//                         fill="currentColor"
//                         d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
//                       ></path>
//                     </svg>
//                     SIGNING IN...
//                   </>
//                 ) : (
//                   "SIGN IN"
//                 )}
//               </button>
//             </div>
//           </form>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default LoginPage;

import React, { useState, useEffect } from "react";
import axios from "axios";
import config from "../config";
import logoImage from "../../public/powersoftlogo.png";
import { useNavigate } from "react-router-dom";
import SalesInvoice from "./SalesInvoice";

const LoginPage: React.FC = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [company, setCompany] = useState("");
  const [companyList, setCompanyList] = useState([]);
  const [financialYear, setFinancialYear] = useState("");
  const [financialYearList, setFinancialYearList] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [isCheckingAuth, setIsCheckingAuth] = useState(true); // Add loading state for auth check
  const navigate = useNavigate();

useEffect(() => {
  // Get initial data
  getCompany();
  getFinancialYear();
  
  // Check if user is already logged in
  const userId = sessionStorage.getItem("userId");
  if (userId) {
    // Verify session and navigate if valid
    verifyUserSession(userId);
  } else {
    // Just finish loading, don't navigate
    setIsCheckingAuth(false);
  }
}, []); // Empty dependency array


const verifyUserSession = async (userId: string) => {
  try {
    const URL = `${config.baseURL}Login/GetUsersData?type=Login&userId=${userId}`;
    const response = await axios.get(URL);
    
    if (response.status === 200 && response.data.message === "User found") {
      // Navigate to main app
      navigate("/Sales", { replace: true });
    } else {
      // Clear invalid session
      sessionStorage.clear();
      setIsCheckingAuth(false);
    }
  } catch (err) {
    console.log("Error verifying session:", err);
    sessionStorage.clear();
    setIsCheckingAuth(false);
  }
};

  const getCompany = async () => {
    try {
      const URL = `${config.baseURL}Login/GetAllSites`;
      const response = await axios.get(URL);
      const getSite = response.data.map((item: { site: string }) => item.site);
      setCompanyList(getSite);
    } catch (err) {
      console.error("Error loading companies:", err);
    }
  };

  const getFinancialYear = async () => {
    try {
      const URL = `${config.baseURL}Login/GetFinancialYears`;
      const response = await axios.get(URL);
      const getFinancialYear = response.data.map(
        (item: { financialYear: string }) => item.financialYear
      );
      setFinancialYearList(getFinancialYear);
    } catch (err) {
      console.error("Error loading financial years:", err);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const URL = `${config.baseURL}Login/AuthenticateUserLogin?userId=${username}&password=${password}&company=${company}&financialYear=${financialYear}`;
      
      const response = await axios.post(URL);
      
      if (response.status === 200 && response.data.success !== false) {
        const { financialYear: finYearData, company: companyData, user, financialYear1 } = response.data;
        
        // Store in sessionStorage
        sessionStorage.setItem("fromDate", finYearData?.startDate?.split("T")[0] || "");
        sessionStorage.setItem("toDate", finYearData?.endDate?.split("T")[0] || "");
        sessionStorage.setItem("SiteName", companyData?.name || "");
        sessionStorage.setItem("Site", companyData?.site || "");
        sessionStorage.setItem("userId", user?.userId || "");
        sessionStorage.setItem("FinancialYear", financialYear1 || financialYear);
        sessionStorage.setItem("userLevel", user?.userLevel || "");
        sessionStorage.setItem("userNo", user?.userNo?.toString() || "");
        sessionStorage.setItem("userName", user?.userName || "");
        
        // Use replace to prevent going back to login page
        navigate("/SalesInvoice", { replace: true });
      } else {
        setError(response.data.message || "Incorrect username/password");
      }
    } catch (err: any) {
      console.error("Login error:", err);
      if (err.response) {
        setError(err.response.data?.message || "Server error. Please try again.");
      } else if (err.request) {
        setError("No response from server. Please check your connection.");
      } else {
        setError("An error occurred. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Show loading while checking authentication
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
    <div className="min-h-screen bg-[#EAF1F6] flex flex-col justify-center px-5 py-10 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md bg-white shadow-lg rounded-lg overflow-hidden">
        {/* <div className="pt-6 pb-0 px-20">
          <img src={logoImage} className="h-24 w-full" alt="Logo" />
        </div> */}
        <h1 className="text-center my-2 text-[#e97620] font-semibold">
          Please Sign-In to Continue
        </h1>
        <div className="px-6 pb-6">
          <form className="space-y-6" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-gray-700">
                Username
              </label>
              <div className="mt-1">
                <input
                  id="username"
                  name="username"
                  type="text"
                  required
                  className="block w-full px-3 py-2 border border-orange-300 rounded shadow placeholder-gray-400 focus:outline-none focus:bg-gray-100 sm:text-sm"
                  placeholder="Enter username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  disabled={isLoading}
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                Password
              </label>
              <div className="mt-1">
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  className="block w-full px-3 py-2 border border-orange-300 rounded shadow placeholder-gray-400 focus:outline-none focus:bg-gray-100 sm:text-sm"
                  placeholder="············"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isLoading}
                />
              </div>
            </div>

            <div>
              <label htmlFor="company" className="block text-sm font-medium text-gray-700">
                Company
              </label>
              <div className="mt-1">
                <select
                  id="company"
                  name="company"
                  className="block w-full px-3 py-2 border border-orange-300 rounded shadow placeholder-gray-400 focus:outline-none focus:bg-gray-100 sm:text-sm"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  disabled={isLoading}
                  required
                >
                  <option value="" disabled>
                    Select a company
                  </option>
                  {companyList.map((companyName, index) => (
                    <option key={index} value={companyName}>
                      {companyName}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="financialYear" className="block text-sm font-medium text-gray-700">
                Financial Year
              </label>
              <div className="mt-1">
                <select
                  id="financialYear"
                  name="financialYear"
                  className="block w-full px-3 py-2 border border-orange-300 rounded shadow placeholder-gray-400 focus:outline-none focus:bg-gray-100 sm:text-sm"
                  value={financialYear}
                  onChange={(e) => setFinancialYear(e.target.value)}
                  disabled={isLoading}
                  required
                >
                  <option value="" disabled>
                    Select Financial Year
                  </option>
                  {financialYearList.map((year, index) => (
                    <option key={index} value={year}>
                      {year}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {error && <p className="text-red-500 text-sm">{error}</p>}

            <div>
              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex justify-center items-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-[#e97620] hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-800 disabled:opacity-70 disabled:cursor-not-allowed transform active:translate-y-0.5 transition-transform"
              >
                {isLoading ? (
                  <>
                    <svg
                      className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    SIGNING IN...
                  </>
                ) : (
                  "SIGN IN"
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
