// import React, { useState, useEffect, useRef } from "react";
// import { ToastContainer, toast } from "react-toastify";
// import "react-toastify/dist/ReactToastify.css";
// import axios from "axios";
// import { useNavigate } from "react-router-dom";
// import config from "@/config";
// import { getUserStatus } from "@/userUtils";
// import Navbar from "@/components/Navbar";

// const PrfAccountReport: React.FC = () => {

//   const [storeState, setStoreState] = useState<string>("");
//   const [prfNo, setprfNo] = useState<number | null>(null);
//   const prfNoInputRef = useRef<HTMLInputElement>(null);
//   const navigate = useNavigate();

//   const [formData, setFormData] = useState({
//     prfNo: 0,
//   });
//   useEffect(() => {
//     setStoreState("Add");
//   }, []);
//  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     const { name, value } = e.target;
//     setFormData((prevState) => ({
//       ...prevState,
//       [name]: value,
//     }));
//     if (name === "prfNo") {
//       setprfNo(Number(value));
//     }
//   };
// const handleGetProcurementRequestFormAccounts = async (
//     prfNoParam?: string | number,
//   ) => {
//     try {
//       getUserStatus("Login");
//       const response = await axios.get(
//         `${config.baseURL}PRF/ProcurementRequestFormAccounts?prfno=${prfNo}`,
//         { responseType: "blob", timeout: 300000 },
//       );

//       if (response.status === 200) {
//         const pdfBlob = new Blob([response.data], { type: "application/pdf" });
//         const pdfUrl = URL.createObjectURL(pdfBlob);
//         window.open(pdfUrl, "_blank");
//         toast.success(`PDF generated for PRF No: ${formData.prfNo}`);
//       }
//     } catch (error) {
//       console.error("Error opening PDF:", error);
//       toast.error(`Failed to generate PDF`);
//     }
//   };
//   const handleExit = () => {
//     navigate("/");
//   };
//   return (
//     <>
//       <ToastContainer />
//       <Navbar title="PRF Accounts Report" />
//       {/* Form */}
//       <div className=" rounded bg-[#facf89] w-full max-w-[90%] sm:max-w-[95%] md:max-w-[80%] lg:max-w-[60%] xl:max-w-[50%] 2xl:max-w-[40%] m-auto p-3 sm:p-4 mt-5">
//         <div className=" bg-[#ffefd6] rounded p-4 shadow-md">
//           {/* Campus ID */}
//           <div className="flex items-center mb-1">
//             <label className="text-zinc-900 text-sm font-medium w-1/4 min-w-[100px]">
//               PRF No:
//             </label>
//             <input
//               ref={prfNoInputRef}
//               name="prfNo"
//               type="numbers"
//               min="1"
//               value={formData.prfNo === 0 ? "" : formData.prfNo}
//               onChange={handleInputChange}
//               className="w-[40%] sm:w-32 px-3 py-1 border border-gray-300 rounded-sm text-sm focus:outline-none focus:ring-1 focus:ring-blue-300"
//             />
//           </div>
//         </div>
//         <div className="flex items-center justify-end gap-2 mt-4">
//           <button
//             className="py-1 w-[80px] text-xs lg:text-sm border border-customBlue rounded font-medium shadow hover:bg-[#f9a51a] hover:text-white bg-white active:shadow-inner"
//             onClick={(e) => handleGetProcurementRequestFormAccounts()}
//           >
//             View
//           </button>
//           <button
//             className="py-1 w-[80px] text-xs lg:text-sm border border-customBlue rounded font-medium shadow hover:bg-[#f9a51a] hover:text-white bg-white active:shadow-inner"
//             onClick={handleExit}
//           >
//             Exit
//           </button>
//         </div>
//       </div>
//     </>
//   );
// };
// export default PrfAccountReport;


import React, { useState, useEffect, useRef } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import config from "@/config";
import { getUserStatus } from "@/userUtils";
import Navbar from "@/components/Navbar";
import UseMenuRights from "@/UserRights/UseMenuRights";

const PrfAccountReport: React.FC = () => {
  const [storeState, setStoreState] = useState<string>("");
  const [prfNo, setprfNo] = useState<number | null>(null);
  const prfNoInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  // Rights management states
  const { rights, isLoading: rightsLoading, refetch } = UseMenuRights("PRF Account Report");
  const [hasCheckedPermission, setHasCheckedPermission] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  const [formData, setFormData] = useState({
    prfNo: 0,
  });

  // Check permission with retry mechanism
  // useEffect(() => {
  //   let timeoutId: NodeJS.Timeout;
  //   let retryTimeoutId: NodeJS.Timeout;

  //   const checkPermission = () => {
  //     if (!rightsLoading) {
  //       if (rights && rights.visibility === true) {
  //         console.log("Permission granted for PRF Account Report");
  //         setHasCheckedPermission(true);
  //       } else if (retryCount < 3) {
  //         console.log(`Retry ${retryCount + 1}: Checking permission again...`);
  //         retryTimeoutId = setTimeout(() => {
  //           setRetryCount(prev => prev + 1);
  //           refetch();
  //         }, 500 * (retryCount + 1));
  //       } else {
  //         console.log("No permission after retries, redirecting...");
  //         toast.error("You don't have permission to access this page");
  //         navigate("/");
  //       }
  //     }
  //   };

  //   timeoutId = setTimeout(checkPermission, 100);

  //   return () => {
  //     clearTimeout(timeoutId);
  //     if (retryTimeoutId) clearTimeout(retryTimeoutId);
  //   };
  // }, [rightsLoading, rights, navigate, retryCount, refetch]);


       useEffect(()=>
      {
        if(rights)
        {
           setHasCheckedPermission(true);
        }
        else
        {
          navigate("/");
        }
    
    
      },[])

  useEffect(() => {
    setStoreState("Add");
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prevState) => ({
      ...prevState,
      [name]: value,
    }));
    if (name === "prfNo") {
      setprfNo(Number(value));
    }
  };

const handleGetProcurementRequestFormAccounts = async (
    prfNoParam?: string | number,
  ) => {
    try {
      getUserStatus("Login");
      const response = await axios.get(
        `${config.baseURL}PRF/ProcurementRequestFormAccounts?prfno=${prfNo}`,
        { responseType: "blob", timeout: 300000 },
      );

      if (response.status === 200) {
        const pdfBlob = new Blob([response.data], { type: "application/pdf" });
        const pdfUrl = URL.createObjectURL(pdfBlob);
        window.open(pdfUrl, "_blank");
        toast.success(`PDF generated for PRF No: ${formData.prfNo}`);
      }
    } catch (error) {
      console.error("Error opening PDF:", error);
      toast.error(`Failed to generate PDF`);
    }
  };

  const handleExit = () => {
    navigate("/");
  };

  // Show loading state while checking permissions
  if (rightsLoading || !hasCheckedPermission) {
    return (
      <>
        <Navbar title="PRF Accounts Report" />
        <div className="flex justify-center items-center h-64">
          <div className="text-center">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-[#f9a51a] border-r-transparent"></div>
            <p className="mt-2 text-gray-600">Loading permissions... (Attempt {retryCount + 1}/3)</p>
          </div>
        </div>
      </>
    );
  }

  // Don't render if no permission
  if (!rights || rights.visibility === false) {
    return null;
  }

  return (
    <>
      <ToastContainer />
      <Navbar title="PRF Accounts Report" />
      
      {/* Form */}
      <div className="rounded bg-[#facf89] w-full max-w-[90%] sm:max-w-[95%] md:max-w-[80%] lg:max-w-[60%] xl:max-w-[50%] 2xl:max-w-[40%] m-auto p-3 sm:p-4 mt-5">
        <div className="bg-[#ffefd6] rounded p-4 shadow-md">
          {/* PRF No Input */}
          <div className="flex items-center mb-1">
            <label className="text-zinc-900 text-sm font-medium w-1/4 min-w-[100px]">
              PRF No:
            </label>
            <input
              ref={prfNoInputRef}
              name="prfNo"
              type="number"
              min="1"
              value={formData.prfNo === 0 ? "" : formData.prfNo}
              onChange={handleInputChange}
              onKeyDown={(e) => {
                if (e.key === "Enter" && rights?.visibility) {
                  e.preventDefault();
                  handleGetProcurementRequestFormAccounts();
                }
              }}
              className="w-[40%] sm:w-32 px-3 py-1 border border-gray-300 rounded-sm text-sm focus:outline-none focus:ring-1 focus:ring-blue-300"
              placeholder="Enter PRF No"
              // disabled={!rights?.visibility}
            />
          </div>
          
         
        </div>
        
        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-2 mt-4">
          <button
            className="py-1 w-[80px] text-xs lg:text-sm border border-customBlue rounded font-medium shadow hover:bg-[#f9a51a] hover:text-white bg-white active:shadow-inner"
            onClick={(e) => handleGetProcurementRequestFormAccounts()}
          >
            View
          </button>
          <button
            className="py-1 w-[80px] text-xs lg:text-sm border border-customBlue rounded font-medium shadow hover:bg-[#f9a51a] hover:text-white bg-white active:shadow-inner"
            onClick={handleExit}
          >
            Exit
          </button>
        </div>
      </div>
    </>
  );
};

export default PrfAccountReport;