// import React, { useState, useEffect, useRef } from "react";
// import { ToastContainer, toast } from "react-toastify";
// import "react-toastify/dist/ReactToastify.css";
// import axios from "axios";
// import { useNavigate } from "react-router-dom";
// import { FiEdit, FiSave, FiPlus, FiRefreshCw, FiTrash2, FiXCircle } from "react-icons/fi";
// import config from "@/config";
// import { getUserStatus } from "@/userUtils";
// import Navbar from "@/components/Navbar";

// const ChartOfAccount: React.FC = () => {
//   const addButtonRef = useRef<HTMLButtonElement>(null);
//   const editButtonRef = useRef<HTMLButtonElement>(null);
//   const saveButtonRef = useRef<HTMLButtonElement>(null);
//   const refreshButtonRef = useRef<HTMLButtonElement>(null);
//   const deleteButtonRef = useRef<HTMLButtonElement>(null);
//   const exitButtonRef = useRef<HTMLButtonElement>(null);
  
//   const [storeState, setStoreState] = useState<string>("");
//   const accountCodeInputRef = useRef<HTMLInputElement>(null);
//   const [activeButton, setActiveButton] = useState<string>("");
//   const navigate = useNavigate();

//   const [formData, setFormData] = useState({
//     accountCode: 0,
//     accountName: "",
//     ntn: "",
//     address: "",
//     province: "",
//     registrationType: "",
//     status: true,
//     carryForward: false,
//   });

//   const [isEditing, setIsEditing] = useState(false);
//   const [isDisabled, setIsDisabled] = useState<boolean>(true);

//   // Province options
//   const provinceOptions = [
//     { value: "", label: "Select Province" },
//     { value: "Punjab", label: "Punjab" },
//     { value: "Sindh", label: "Sindh" },
//     { value: "KPK", label: "Khyber Pakhtunkhwa" },
//     { value: "Balochistan", label: "Balochistan" },
//   ];

//   // Registration Type options
//   const registrationTypeOptions = [
//     { value: "", label: "Select Registration Type" },
//     { value: "Registered", label: "Registered" },
//     { value: "Un Registered", label: "Un Registered" },
//   ];

//   const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     const { name, value } = e.target;
//     setFormData(prevState => ({
//       ...prevState,
//       [name]: value,
//     }));
//   };

//   const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
//     const { name, value } = e.target;
//     setFormData(prevState => ({
//       ...prevState,
//       [name]: value,
//     }));
//   };

//   const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     const { name, checked } = e.target;
//     setFormData(prevState => ({
//       ...prevState,
//       [name]: checked,
//     }));
//   };

//   const handleGetAccount = async () => {
//     if (!formData.accountCode || formData.accountCode <= 0) {
//       toast.error("Please enter a valid Account Code");
//       return;
//     }
    
//     getUserStatus("Login");
//     try {
//       const URL = `${config.baseURL}Login/GetAccountByCode?accountCode=${formData.accountCode}`;
//       const response = await axios.get(URL);
      
//       if (response.data.success) {
//         const accountData = response.data.data;
        
//         setFormData({
//           accountCode: accountData.accountCode || formData.accountCode,
//           accountName: accountData.accountName || "",
//           ntn: accountData.ntn || "",
//           address: accountData.address || "",
//           province: accountData.province || "",
//           registrationType: accountData.registrationType || "",
//           status: accountData.status === "Active" ? true : false,
//           carryForward: accountData.carryForward || false,
//         });
        
//         setIsEditing(true);
//         setStoreState("Edit");
        
//         setTimeout(() => {
//           const accountNameInput = document.querySelector('input[name="accountName"]') as HTMLInputElement;
//           if (accountNameInput) {
//             accountNameInput.focus();
//           }
//         }, 100);
//       } else {
//         toast.error(response.data.message || "Failed to load account");
//       }
//     } catch (err: any) {
//       console.error("Error fetching account: ", err);
      
//       if (axios.isAxiosError(err) && err.response) {
//         if (err.response.status === 404) {
//           toast.error(`Account with code ${formData.accountCode} not found`);
//         } else {
//           toast.error(err.response.data?.message || "Error loading account");
//         }
//       } else {
//         toast.error("Network error. Please check your connection.");
//       }
      
//       setFormData(prev => ({
//         ...prev,
//         accountName: "",
//         ntn: "",
//         address: "",
//         province: "",
//         registrationType: "",
//         status: true,
//         carryForward: false,
//       }));
//     }
//   };

//   const handleAdd = () => {
//     setStoreState("Add");
//     setIsEditing(false);
//     setIsDisabled(true);
//     setFormData({
//       accountCode: 0,
//       accountName: "",
//       ntn: "",
//       address: "",
//       province: "",
//       registrationType: "",
//       status: true,
//       carryForward: false,
//     });
//     setActiveButton("Add");
    
//     setTimeout(() => {
//       const accountNameInput = document.querySelector('input[name="accountName"]') as HTMLInputElement;
//       if (accountNameInput) {
//         accountNameInput.focus();
//       }
//     }, 100);
//   };

//   const handleSave = async () => {
//     getUserStatus("Login");
    
//     if (!formData.accountName || formData.accountName.trim() === "") {
//       toast.error("Account name is required");
//       return;
//     }
    
//     if (!formData.ntn || formData.ntn.trim() === "") {
//       toast.error("NTN is required");
//       return;
//     }
    
//     if (!formData.address || formData.address.trim() === "") {
//       toast.error("Address is required");
//       return;
//     }
    
//     if (!formData.province) {
//       toast.error("Please select a province");
//       return;
//     }
    
//     if (!formData.registrationType) {
//       toast.error("Please select a registration type");
//       return;
//     }
    
//     try {
//       const URL = `${config.baseURL}Login/SaveAccount`;
      
//       const currentUser = sessionStorage.getItem("userId") || "System";
//       const currentDate = new Date();
      
//       const accountData = {
//         accountCode: formData.accountCode,
//         accountName: formData.accountName.trim(),
//         ntn: formData.ntn.trim(),
//         address: formData.address.trim(),
//         province: formData.province,
//         registrationType: formData.registrationType,
//         status: formData.status ? "Active" : "Inactive",
//         carryForward: formData.carryForward,
//         enterBy: currentUser,
//         enteryTime: currentDate,
//         editBy: currentUser,
//         editTime: currentDate
//       };
      
//       const response = await axios.post(URL, accountData, {
//         headers: {
//           'Content-Type': 'application/json'
//         }
//       });
      
//       if (response.status === 200) {
//         if (isEditing) {
//           toast.success("Account updated successfully!");
//           setIsEditing(false);
//         } else {
//           toast.success("Account saved successfully!");
//         }
        
//         setFormData({
//           accountCode: 0,
//           accountName: "",
//           ntn: "",
//           address: "",
//           province: "",
//           registrationType: "",
//           status: true,
//           carryForward: false,
//         });
        
//         setStoreState("Add");
//         setActiveButton("Save");
//       }
//     } catch (err: any) {
//       console.error("Error saving account:", err);
//       toast.error("Error saving account");
//     }
//   };

//   const handleEdit = () => {
//     setStoreState("Edit");
//     setIsEditing(false);
//     setIsDisabled(false);
//     setFormData(prev => ({
//       ...prev,
//       accountCode: 0,
//       accountName: "",
//       ntn: "",
//       address: "",
//       province: "",
//       registrationType: "",
//       status: true,
//       carryForward: false,
//     }));
//     setActiveButton("Edit");
    
//     if (accountCodeInputRef.current) {
//       accountCodeInputRef.current.focus();
//     }
//   };

//   const handleDelete = async () => {
//     if (!formData.accountCode || formData.accountCode <= 0) {
//       toast.error("Please enter a valid Account Code to delete");
//       return;
//     }

//     if (!window.confirm("Are you sure you want to delete this account?")) {
//       return;
//     }

//     try {
//       const URL = `${config.baseURL}Login/DeleteAccount?accountCode=${formData.accountCode}`;
//       const response = await axios.delete(URL);

//       if (response.status === 200) {
//         toast.success("Account deleted successfully!");
//         handleRefresh();
//         setActiveButton("Delete");
//       }
//     } catch (err: any) {
//       console.error("Error deleting account:", err);
//       toast.error(err.response?.data?.message || "Error deleting account");
//     }
//   };

//   const handleRefresh = () => {
//     setStoreState("Refresh");
//     setIsEditing(false);
//     setIsDisabled(true);
//     setFormData({
//       accountCode: 0,
//       accountName: "",
//       ntn: "",
//       address: "",
//       province: "",
//       registrationType: "",
//       status: true,
//       carryForward: false,
//     });
//     setActiveButton("Refresh");
//   };

//   const handleExit = () => {
//     navigate("/");
//   };

//   const handleView = async () => {
//     try {
//       const response = await axios.get(
//         `${config.baseURL}Reports/AccountList`,
//         { responseType: "blob" }
//       );

//       const pdfBlob = new Blob([response.data], { type: "application/pdf" });
//       const pdfUrl = URL.createObjectURL(pdfBlob);
//       window.open(pdfUrl, "_blank");
//     } catch (error) {
//       console.error("Error opening PDF:", error);
//       toast.error("Failed to open account list");
//     }
//   };

//   const buttons = [
//     {
//       icon: <FiPlus className="lg:text-lg" />,
//       label: "Add",
//       onClick: () => {
//         handleAdd();
//         setActiveButton("Add");
//       },
//       ref: addButtonRef,
//       disabled: false,
//       color: "text-yellow-600"
//     },
//     {
//       icon: <FiSave className="lg:text-lg" />,
//       label: "Save",
//       onClick: handleSave,
//       ref: saveButtonRef,
//       disabled: false,
//       color: "text-blue-800"
//     },
//     {
//       icon: <FiEdit className="lg:text-lg" />,
//       label: "Edit",
//       onClick: handleEdit,
//       ref: editButtonRef,
//       disabled: false,
//       color: "text-blue-800"
//     },
//     {
//       icon: <FiTrash2 className="lg:text-lg" />,
//       label: "Delete",
//       onClick: handleDelete,
//       ref: deleteButtonRef,
//       disabled: false,
//       color: "text-red-600"
//     },
//     {
//       icon: <FiRefreshCw className="lg:text-lg" />,
//       label: "Refresh",
//       onClick: handleRefresh,
//       ref: refreshButtonRef,
//       disabled: false,
//       color: "text-green-500"
//     },
//     {
//       icon: <FiXCircle className="lg:text-lg" />,
//       label: "Exit",
//       onClick: handleExit,
//       ref: exitButtonRef,
//       disabled: false,
//       color: "text-gray-600"
//     },
//   ];

//   return (
//     <>
//       <ToastContainer />
//       <Navbar title="Chart Of Account" />
      
//       <div className="flex flex-wrap justify-center gap-4 mt-5">
//         {buttons.map(({ icon, label, onClick, ref, disabled, color }) => (
//           <button
//             key={label}
//             onClick={onClick}
//             ref={ref}
//             disabled={disabled}
//             className={`flex flex-col items-center justify-center w-[70px] h-[50px] m-1 px-2 py-1 text-sm rounded font-medium shadow-lg border group transition-colors
//               ${disabled
//                 ? "opacity-50 cursor-not-allowed bg-gray-100 text-gray-400"
//                 : activeButton === label
//                   ? "bg-[#305caa] text-white" 
//                   : "bg-white text-zinc-900 hover:bg-[#305caa] hover:text-white"
//               }`}
//           >
//             <span className={disabled ? "text-gray-300" : activeButton === label ? "text-white" : color}>
//               {icon}
//             </span>
//             <span className={disabled ? "text-gray-300" : ""}>{label}</span>
//           </button>
//         ))}
//       </div>

//       <div className="rounded bg-[#cfcfcf] w-full max-w-[90%] sm:max-w-[95%] md:max-w-[80%] lg:max-w-[70%] xl:max-w-[60%] 2xl:max-w-[50%] m-auto p-3 sm:p-4 mt-5">
//         <div className="bg-[#ececec] rounded p-4 shadow-md">
//           <div className="flex items-center mb-2">
//             <label className="text-zinc-900 text-sm font-medium w-1/4 min-w-[120px]">
//               Account Code:
//             </label>
//             <input
//               ref={accountCodeInputRef}
//               name="accountCode"
//               type="number"
//               min="1"
//               value={formData.accountCode === 0 ? "" : formData.accountCode}
//               onChange={handleInputChange}
//               onBlur={handleGetAccount}
//               onKeyDown={(e) => {
//                 if (e.key === "Enter") {
//                   handleGetAccount();
//                 }
//               }}
//               className="w-[40%] sm:w-32 px-3 py-1 border border-gray-300 rounded-sm text-sm focus:outline-none focus:ring-1 focus:ring-blue-300"
//             />
//           </div>

//           <div className="flex items-center mb-2">
//             <label className="text-zinc-900 text-sm font-medium w-1/4 min-w-[120px]">
//               Account Name:
//             </label>
//             <input
//               name="accountName"
//               type="text"
//               value={formData.accountName}
//               onChange={handleInputChange}
//               placeholder="Enter account name"
//               autoFocus={storeState === "Add"}
//               className="flex-1 px-3 py-1 border border-gray-300 rounded-sm text-sm focus:outline-none focus:ring-1 focus:ring-blue-300"
//             />
//           </div>

//           <div className="flex items-center mb-2">
//             <label className="text-zinc-900 text-sm font-medium w-1/4 min-w-[120px]">
//               NTN:
//             </label>
//             <input
//               name="ntn"
//               type="text"
//               value={formData.ntn}
//               onChange={handleInputChange}
//               placeholder="Enter NTN number"
//               className="flex-1 px-3 py-1 border border-gray-300 rounded-sm text-sm focus:outline-none focus:ring-1 focus:ring-blue-300"
//             />
//           </div>

//           <div className="flex items-center mb-2">
//             <label className="text-zinc-900 text-sm font-medium w-1/4 min-w-[120px]">
//               Address:
//             </label>
//             <input
//               name="address"
//               type="text"
//               value={formData.address}
//               onChange={handleInputChange}
//               placeholder="Enter address"
//               className="flex-1 px-3 py-1 border border-gray-300 rounded-sm text-sm focus:outline-none focus:ring-1 focus:ring-blue-300"
//             />
//           </div>

//           <div className="flex items-center mb-2">
//             <label className="text-zinc-900 text-sm font-medium w-1/4 min-w-[120px]">
//               Province:
//             </label>
//             <select
//               name="province"
//               value={formData.province}
//               onChange={handleSelectChange}
//               className="flex-1 px-3 py-1 border border-gray-300 rounded-sm text-sm focus:outline-none focus:ring-1 focus:ring-blue-300 bg-white"
//             >
//               {provinceOptions.map(option => (
//                 <option key={option.value} value={option.value}>
//                   {option.label}
//                 </option>
//               ))}
//             </select>
//             <div className="flex items-center ml-4 min-w-[120px]">
//               <input
//                 type="checkbox"
//                 name="status"
//                 id="statusCheckbox"
//                 checked={formData.status}
//                 onChange={handleCheckboxChange}
//                 className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
//               />
//               <label htmlFor="statusCheckbox" className="ml-2 text-sm text-zinc-900">
//                 Status
//               </label>
//             </div>
//           </div>

//           <div className="flex items-center mb-2">
//             <label className="text-zinc-900 text-sm font-medium w-1/4 min-w-[120px]">
//               Registration Type:
//             </label>
//             <select
//               name="registrationType"
//               value={formData.registrationType}
//               onChange={handleSelectChange}
//               className="flex-1 px-3 py-1 border border-gray-300 rounded-sm text-sm focus:outline-none focus:ring-1 focus:ring-blue-300 bg-white"
//             >
//               {registrationTypeOptions.map(option => (
//                 <option key={option.value} value={option.value}>
//                   {option.label}
//                 </option>
//               ))}
//             </select>
//             <div className="flex items-center ml-4 min-w-[120px]">
//               <input
//                 type="checkbox"
//                 name="carryForward"
//                 id="carryForwardCheckbox"
//                 checked={formData.carryForward}
//                 onChange={handleCheckboxChange}
//                 className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
//               />
//               <label htmlFor="carryForwardCheckbox" className="ml-2 text-sm text-zinc-900">
//                 Carry Forward
//               </label>
//             </div>
//           </div>
//         </div>
//       </div>
//     </>
//   );
// };

// export default ChartOfAccount;

import React, { useState, useEffect, useRef } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { 
  FiEdit, FiSave, FiPlus, FiRefreshCw, FiTrash2, FiXCircle, 
  FiCheckCircle, FiAlertCircle, FiUser, FiMapPin, FiFileText, FiHome
} from "react-icons/fi";
import config from "@/config";
import { getUserStatus } from "@/userUtils";
import Navbar from "@/components/Navbar";

const ChartOfAccount: React.FC = () => {
  const addButtonRef = useRef<HTMLButtonElement>(null);
  const editButtonRef = useRef<HTMLButtonElement>(null);
  const saveButtonRef = useRef<HTMLButtonElement>(null);
  const refreshButtonRef = useRef<HTMLButtonElement>(null);
  const deleteButtonRef = useRef<HTMLButtonElement>(null);
  const exitButtonRef = useRef<HTMLButtonElement>(null);
  
  const [storeState, setStoreState] = useState<string>("");
  const accountCodeInputRef = useRef<HTMLInputElement>(null);
  const [activeButton, setActiveButton] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    accountCode: 0,
    accountName: "",
    ntn: "",
    address: "",
    province: "",
    registrationType: "",
    status: true,
    carryForward: false,
  });

  const [isEditing, setIsEditing] = useState(false);

  // Province options
  const provinceOptions = [
    { value: "", label: "Select Province" },
    { value: "Punjab", label: "Punjab" },
    { value: "Sindh", label: "Sindh" },
    { value: "KPK", label: "Khyber Pakhtunkhwa" },
    { value: "Balochistan", label: "Balochistan" },
  ];

  // Registration Type options
  const registrationTypeOptions = [
    { value: "", label: "Select Registration Type" },
    { value: "Registered", label: "Registered" },
    { value: "Un Registered", label: "Un Registered" },
  ];

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prevState => ({
      ...prevState,
      [name]: name === "accountCode" ? (value === "" ? 0 : parseInt(value)) : value,
    }));
  };

  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prevState => ({
      ...prevState,
      [name]: value,
    }));
  };

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target;
    setFormData(prevState => ({
      ...prevState,
      [name]: checked,
    }));
  };

  const handleGetAccount = async () => {
    if (!formData.accountCode || formData.accountCode <= 0) {
      toast.error("Please enter a valid Account Code");
      return;
    }
    
    setIsLoading(true);
    getUserStatus("Login");
    try {
      const URL = `${config.baseURL}Login/GetAccountByCode?accountCode=${formData.accountCode}`;
      const response = await axios.get(URL);
      
      if (response.data.success) {
        const accountData = response.data.data;
        
        setFormData({
          accountCode: accountData.accountCode || formData.accountCode,
          accountName: accountData.accountName || "",
          ntn: accountData.ntn || "",
          address: accountData.address || "",
          province: accountData.province || "",
          registrationType: accountData.registrationType || "",
          status: accountData.status === "Active" ? true : false,
          carryForward: accountData.carryForward || false,
        });
        
        setIsEditing(true);
        setStoreState("Edit");
        toast.success("Account found successfully!");
        
        setTimeout(() => {
          const accountNameInput = document.querySelector('input[name="accountName"]') as HTMLInputElement;
          if (accountNameInput) {
            accountNameInput.focus();
          }
        }, 100);
      } else {
        toast.error(response.data.message || "Failed to load account");
      }
    } catch (err: any) {
      console.error("Error fetching account: ", err);
      
      if (axios.isAxiosError(err) && err.response) {
        if (err.response.status === 404) {
          toast.error(`Account with code ${formData.accountCode} not found`);
        } else {
          toast.error(err.response.data?.message || "Error loading account");
        }
      } else {
        toast.error("Network error. Please check your connection.");
      }
      
      setFormData(prev => ({
        ...prev,
        accountName: "",
        ntn: "",
        address: "",
        province: "",
        registrationType: "",
        status: true,
        carryForward: false,
      }));
    } finally {
      setIsLoading(false);
    }
  };

  const handleAdd = () => {
    setStoreState("Add");
    setIsEditing(false);
    setFormData({
      accountCode: 0,
      accountName: "",
      ntn: "",
      address: "",
      province: "",
      registrationType: "",
      status: true,
      carryForward: false,
    });
    setActiveButton("Add");
    
    setTimeout(() => {
      const accountNameInput = document.querySelector('input[name="accountName"]') as HTMLInputElement;
      if (accountNameInput) {
        accountNameInput.focus();
      }
    }, 100);
  };

  const handleSave = async () => {
    getUserStatus("Login");
    
    if (!formData.accountName || formData.accountName.trim() === "") {
      toast.error("Account name is required");
      return;
    }
    
    if (!formData.ntn || formData.ntn.trim() === "") {
      toast.error("NTN is required");
      return;
    }
    
    if (!formData.address || formData.address.trim() === "") {
      toast.error("Address is required");
      return;
    }
    
    if (!formData.province) {
      toast.error("Please select a province");
      return;
    }
    
    if (!formData.registrationType) {
      toast.error("Please select a registration type");
      return;
    }
    
    setIsLoading(true);
    try {
      const URL = `${config.baseURL}Login/SaveAccount`;
      
      const currentUser = sessionStorage.getItem("userId") || "System";
      const currentDate = new Date();
      
      const accountData = {
        accountCode: formData.accountCode,
        accountName: formData.accountName.trim(),
        ntn: formData.ntn.trim(),
        address: formData.address.trim(),
        province: formData.province,
        registrationType: formData.registrationType,
        status: formData.status ? "Active" : "Inactive",
        carryForward: formData.carryForward,
        enterBy: currentUser,
        enteryTime: currentDate,
        editBy: currentUser,
        editTime: currentDate
      };
      
      const response = await axios.post(URL, accountData, {
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      if (response.status === 200) {
        if (isEditing) {
          toast.success("Account updated successfully!");
          setIsEditing(false);
        } else {
          toast.success("Account saved successfully!");
        }
        
        handleAdd();
        setActiveButton("Save");
      } else {
        toast.error("Error saving account");
      }
    } catch (err: any) {
      console.error("Error saving account:", err);
      toast.error(err.response?.data?.message || "Error saving account");
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = () => {
    setStoreState("Edit");
    setIsEditing(false);
    setFormData({
      accountCode: 0,
      accountName: "",
      ntn: "",
      address: "",
      province: "",
      registrationType: "",
      status: true,
      carryForward: false,
    });
    setActiveButton("Edit");
    
    if (accountCodeInputRef.current) {
      accountCodeInputRef.current.focus();
    }
  };

  const handleDelete = async () => {
    if (!formData.accountCode || formData.accountCode <= 0) {
      toast.error("Please enter a valid Account Code to delete");
      return;
    }

    if (!window.confirm("Are you sure you want to delete this account?")) {
      return;
    }

    setIsLoading(true);
    try {
      const URL = `${config.baseURL}Login/DeleteAccount?accountCode=${formData.accountCode}`;
      const response = await axios.delete(URL);

      if (response.status === 200) {
        toast.success("Account deleted successfully!");
        handleRefresh();
        setActiveButton("Delete");
      }
    } catch (err: any) {
      console.error("Error deleting account:", err);
      toast.error(err.response?.data?.message || "Error deleting account");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = () => {
    setStoreState("Refresh");
    setIsEditing(false);
    setFormData({
      accountCode: 0,
      accountName: "",
      ntn: "",
      address: "",
      province: "",
      registrationType: "",
      status: true,
      carryForward: false,
    });
    setActiveButton("Refresh");
    toast.info("Form has been refreshed");
  };

  const handleExit = () => {
    navigate("/");
  };

  const handleView = async () => {
    setIsLoading(true);
    try {
      const response = await axios.get(
        `${config.baseURL}Reports/AccountList`,
        { responseType: "blob" }
      );

      const pdfBlob = new Blob([response.data], { type: "application/pdf" });
      const pdfUrl = URL.createObjectURL(pdfBlob);
      window.open(pdfUrl, "_blank");
      toast.success("Report generated successfully!");
    } catch (error) {
      console.error("Error opening PDF:", error);
      toast.error("Failed to open account list");
    } finally {
      setIsLoading(false);
    }
  };

  const buttons = [
    {
      icon: <FiPlus className="lg:text-lg" />,
      label: "Add",
      onClick: handleAdd,
      ref: addButtonRef,
      disabled: isLoading,
      color: "text-emerald-600",
      bgHover: "hover:bg-emerald-50",
      activeBg: "bg-gradient-to-r from-emerald-500 to-emerald-600"
    },
    {
      icon: <FiSave className="lg:text-lg" />,
      label: "Save",
      onClick: handleSave,
      ref: saveButtonRef,
      disabled: isLoading,
      color: "text-blue-600",
      bgHover: "hover:bg-blue-50",
      activeBg: "bg-gradient-to-r from-blue-500 to-blue-600"
    },
    {
      icon: <FiEdit className="lg:text-lg" />,
      label: "Edit",
      onClick: handleEdit,
      ref: editButtonRef,
      disabled: isLoading,
      color: "text-amber-600",
      bgHover: "hover:bg-amber-50",
      activeBg: "bg-gradient-to-r from-amber-500 to-amber-600"
    },
    {
      icon: <FiTrash2 className="lg:text-lg" />,
      label: "Delete",
      onClick: handleDelete,
      ref: deleteButtonRef,
      disabled: isLoading,
      color: "text-red-600",
      bgHover: "hover:bg-red-50",
      activeBg: "bg-gradient-to-r from-red-500 to-red-600"
    },
    {
      icon: <FiRefreshCw className={`lg:text-lg ${isLoading ? 'animate-spin' : ''}`} />,
      label: "Refresh",
      onClick: handleRefresh,
      ref: refreshButtonRef,
      disabled: isLoading,
      color: "text-teal-600",
      bgHover: "hover:bg-teal-50",
      activeBg: "bg-gradient-to-r from-teal-500 to-teal-600"
    },
    {
      icon: <FiXCircle className="lg:text-lg" />,
      label: "Exit",
      onClick: handleExit,
      ref: exitButtonRef,
      disabled: isLoading,
      color: "text-gray-600",
      bgHover: "hover:bg-gray-100",
      activeBg: "bg-gradient-to-r from-gray-500 to-gray-600"
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100">
      <ToastContainer 
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      />
      <Navbar title="Chart Of Account" />
      
      {/* Decorative Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-pink-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-indigo-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
      </div>

      {/* Loading Overlay */}
      {isLoading && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-md z-50 flex items-center justify-center">
          <div className="bg-white/90 backdrop-blur-lg rounded-2xl p-6 shadow-2xl flex flex-col items-center gap-3">
            <div className="relative">
              <div className="animate-spin rounded-full h-10 w-10 border-4 border-indigo-200 border-t-indigo-600"></div>
              <FiHome className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-indigo-600 w-4 h-4" />
            </div>
            <span className="text-gray-700 font-semibold">Processing...</span>
          </div>
        </div>
      )}
      
      {/* Button Bar - Compact Horizontal */}
      <div className="relative z-10 flex flex-wrap justify-center gap-2 mt-4 px-4">
        {buttons.map(({ icon, label, onClick, ref, disabled, color, bgHover, activeBg }) => (
          <button
            key={label}
            onClick={onClick}
            ref={ref}
            disabled={disabled}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium shadow-md border transition-all duration-200
              ${disabled
                ? "opacity-50 cursor-not-allowed bg-gray-100/80 border-gray-200"
                : activeButton === label
                  ? `${activeBg} text-white border-transparent shadow-lg transform scale-105`
                  : `bg-white/80 ${bgHover} border-white/50 text-gray-700 hover:shadow-lg hover:scale-105`
              }`}
          >
            <span className={`text-base ${disabled ? "text-gray-400" : activeButton === label ? "text-white" : color}`}>
              {icon}
            </span>
            <span className={`text-sm font-semibold ${activeButton === label ? "text-white" : "text-gray-700"}`}>
              {label}
            </span>
          </button>
        ))}
      </div>

      {/* Main Form Card - One line label and input alignment */}
      <div className="relative z-10 container mx-auto px-4 py-6 max-w-4xl">
        <div className="bg-white/90 backdrop-blur-xl rounded-2xl shadow-2xl overflow-hidden border border-white/30 transition-all duration-300">
          {/* Form Header */}
          <div className="bg-gradient-to-r from-indigo-600 via-indigo-600 to-indigo-600 px-5 py-3">
            <div className="flex items-center gap-2">
              
              <div>
                <h2 className="text-white font-bold tracking-tight text-base">Chart of Accounts</h2>
              </div>
            </div>
          </div>
          
          {/* Form Body - One line alignment */}
          <div className="p-6">
            <div className="space-y-4">
              {/* Account Code Field - One line */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <label className="text-gray-700 text-sm font-semibold w-full sm:w-32 flex items-center gap-2">
                  {/* <FiFileText className="text-indigo-500" /> */}
                  Account Code:
                </label>
                <div className="flex-1 relative">
                  <input
                    ref={accountCodeInputRef}
                    name="accountCode"
                    type="number"
                    min="1"
                    value={formData.accountCode === 0 ? "" : formData.accountCode}
                    onChange={handleInputChange}
                    onBlur={handleGetAccount}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        handleGetAccount();
                      }
                    }}
                    placeholder="Enter account code"
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all bg-white/50"
                  />
                </div>
              </div>

              {/* Account Name Field - One line */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <label className="text-gray-700 text-sm font-semibold w-full sm:w-32 flex items-center gap-2">
                  Account Name:
                </label>
                <input
                  name="accountName"
                  type="text"
                  value={formData.accountName}
                  onChange={handleInputChange}
                  placeholder="Enter account name"
                  autoFocus={storeState === "Add"}
                  className="flex-1 px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all bg-white/50"
                />
              </div>

              {/* NTN Field - One line */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <label className="text-gray-700 text-sm font-semibold w-full sm:w-32">
                  NTN:
                </label>
                <input
                  name="ntn"
                  type="text"
                  value={formData.ntn}
                  onChange={handleInputChange}
                  placeholder="Enter NTN number"
                  className="flex-1 px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all bg-white/50"
                />
              </div>

              {/* Address Field - One line */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <label className="text-gray-700 text-sm font-semibold w-full sm:w-32 flex items-center gap-2">
                  Address:
                </label>
                <input
                  name="address"
                  type="text"
                  value={formData.address}
                  onChange={handleInputChange}
                  placeholder="Enter address"
                  className="flex-1 px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all bg-white/50"
                />
              </div>

              {/* Province Field - One line with Status */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <label className="text-gray-700 text-sm font-semibold w-full sm:w-32">
                  Province:
                </label>
                <div className="flex-1 flex items-center gap-4">
                  <select
                    name="province"
                    value={formData.province}
                    onChange={handleSelectChange}
                    className="flex-1 px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all bg-white/50"
                  >
                    {provinceOptions.map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  <div className="flex items-center gap-2 min-w-[120px]">
                    <input
                      type="checkbox"
                      name="status"
                      id="statusCheckbox"
                      checked={formData.status}
                      onChange={handleCheckboxChange}
                      className="w-4 h-4 text-indigo-600 bg-indigo-600 border-indigo-600 rounded focus:ring-indigo-500 focus:ring-2"
                    />
                    <label htmlFor="statusCheckbox" className={`text-sm font-medium flex items-center gap-1 ${formData.status ? "text-indigo-600" : "text-gray-500"}`}>
                      {formData.status ? <FiCheckCircle className="w-3 h-3" /> : <FiAlertCircle className="w-3 h-3" />}
                      Status
                    </label>
                  </div>
                </div>
              </div>

              {/* Registration Type Field - One line with Carry Forward */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <label className="text-gray-700 text-sm font-semibold w-full sm:w-32">
                  Registration Type:
                </label>
                <div className="flex-1 flex items-center gap-4">
                  <select
                    name="registrationType"
                    value={formData.registrationType}
                    onChange={handleSelectChange}
                    className="flex-1 px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all bg-white/50"
                  >
                    {registrationTypeOptions.map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  <div className="flex items-center gap-2 min-w-[120px]">
                    <input
                      type="checkbox"
                      name="carryForward"
                      id="carryForwardCheckbox"
                      checked={formData.carryForward}
                      onChange={handleCheckboxChange}
                      className="w-4 h-4 text-indigo-600 bg-gray-100 border-gray-300 rounded focus:ring-indigo-500 focus:ring-2"
                    />
                    <label htmlFor="carryForwardCheckbox" className="text-sm text-gray-700 font-medium">
                      Carry Forward
                    </label>
                  </div>
                </div>
              </div>
            </div>

        
          </div>
        </div>
      </div>

    
    </div>
  );
};

export default ChartOfAccount;
