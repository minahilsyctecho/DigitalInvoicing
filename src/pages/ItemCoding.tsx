
// import React, { useState, useEffect, useRef } from "react";
// import { ToastContainer, toast } from "react-toastify";
// import "react-toastify/dist/ReactToastify.css";
// import axios from "axios";
// import { useNavigate } from "react-router-dom";
// import { FiEdit, FiSave, FiPlus, FiRefreshCw, FiTrash2, FiXCircle } from "react-icons/fi";
// import config from "@/config";
// import { getUserStatus } from "@/userUtils";
// import Navbar from "@/components/Navbar";

// const ItemCoding: React.FC = () => {
//   const addButtonRef = useRef<HTMLButtonElement>(null);
//   const editButtonRef = useRef<HTMLButtonElement>(null);
//   const saveButtonRef = useRef<HTMLButtonElement>(null);
//   const refreshButtonRef = useRef<HTMLButtonElement>(null);
//   const deleteButtonRef = useRef<HTMLButtonElement>(null);
//   const exitButtonRef = useRef<HTMLButtonElement>(null);
  
//   const [storeState, setStoreState] = useState<string>("");
//   const itemCodeInputRef = useRef<HTMLInputElement>(null);
//   const [activeButton, setActiveButton] = useState<string>("");
//   const navigate = useNavigate();

//   const [formData, setFormData] = useState({
//     itemCode: "",
//     itemName: "",
//     contactPerson: "",
//     hsCode: "",
//     status: true, // true = Active, false = Inactive
//   });

//   const [isEditing, setIsEditing] = useState(false);
//   const [isDisabled, setIsDisabled] = useState<boolean>(true);
//   const [site, setSite] = useState<string>("");

//   // Get site from session storage on component mount
//   useEffect(() => {
//     const userSite = sessionStorage.getItem("site") || "PowerSoft";
//     setSite(userSite);
//   }, []);

//   const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     const { name, value } = e.target;
//     setFormData(prevState => ({
//       ...prevState,
//       [name]: value,
//     }));
//   };

//   const handleToggleChange = () => {
//     setFormData(prevState => ({
//       ...prevState,
//       status: !prevState.status,
//     }));
//   };

//   // API Call: Get item by code
//   const handleGetItem = async () => {
//     if (!formData.itemCode || formData.itemCode === "") {
//       toast.error("Please enter a valid Item Code");
//       return;
//     }
    
//     getUserStatus("Login");
//     try {
//       const URL = `${config.baseURL}DigitalInvoicing/GetItemByCode?itemCode=${formData.itemCode}&site=${site}`;
//       const response = await axios.get(URL);
      
//       if (response.data.success) {
//         const itemData = response.data.data;
        
//         setFormData({
//           itemCode: itemData.itemCode || formData.itemCode,
//           itemName: itemData.itemName || "",
//           contactPerson: itemData.contactPerson || "",
//           hsCode: itemData.hsCode || "",
//           status: itemData.status === true || itemData.status === "Active" ? true : false,
//         });
        
//         setIsEditing(true);
//         setStoreState("Edit");
        
//         setTimeout(() => {
//           const itemNameInput = document.querySelector('input[name="itemName"]') as HTMLInputElement;
//           if (itemNameInput) {
//             itemNameInput.focus();
//           }
//         }, 100);
//       } else {
//         toast.error(response.data.message || "Failed to load item");
//       }
//     } catch (err: any) {
//       console.error("Error fetching item: ", err);
      
//       if (axios.isAxiosError(err) && err.response) {
//         if (err.response.status === 404) {
//           toast.error(`Item with code ${formData.itemCode} not found`);
//         } else {
//           toast.error(err.response.data?.message || "Error loading item");
//         }
//       } else {
//         toast.error("Network error. Please check your connection.");
//       }
      
//       setFormData(prev => ({
//         ...prev,
//         itemName: "",
//         contactPerson: "",
//         hsCode: "",
//         status: true,
//       }));
//     }
//   };

//   // API Call: Get next item code
//   const getNextItemCode = async () => {
//     try {
//       const URL = `${config.baseURL}DigitalInvoicing/GetNextItemCode?site=${site}`;
//       const response = await axios.get(URL);
      
//       if (response.data.success) {
//         return response.data.nextItemCode;
//       } else {
//         console.error("Failed to get next item code:", response.data.message);
//         return "1";
//       }
//     } catch (error) {
//       console.error("Error getting next item code:", error);
//       return "1";
//     }
//   };

//   // API Call: Add new item
//   const handleAdd = async () => {
//     setStoreState("Add");
//     setIsEditing(false);
//     setIsDisabled(true);
    
//     // Get next item code from backend
//     const nextCode = await getNextItemCode();
    
//     setFormData({
//       itemCode: nextCode,
//       itemName: "",
//       contactPerson: "",
//       hsCode: "",
//       status: true,
//     });
    
//     setActiveButton("Add");
    
//     setTimeout(() => {
//       const itemNameInput = document.querySelector('input[name="itemName"]') as HTMLInputElement;
//       if (itemNameInput) {
//         itemNameInput.focus();
//       }
//     }, 100);
//   };

//   // API Call: Save item (create or update)
//   const handleSave = async () => {
//     getUserStatus("Login");
    
//     if (!formData.itemName || formData.itemName.trim() === "") {
//       toast.error("Item name is required");
//       return;
//     }
    
//     if (!formData.contactPerson || formData.contactPerson.trim() === "") {
//       toast.error("Contact person is required");
//       return;
//     }
    
//     if (!formData.hsCode || formData.hsCode.trim() === "") {
//       toast.error("HS Code is required");
//       return;
//     }
    
//     try {
//       const URL = `${config.baseURL}DigitalInvoicing/SaveItem`;
      
//       const currentUser = sessionStorage.getItem("userId") || "System";
//       const currentDate = new Date();
      
//       const itemData = {
//         itemCode: formData.itemCode,
//         site: site,
//         itemName: formData.itemName.trim(),
//         contactPerson: formData.contactPerson.trim(),
//         hsCode: formData.hsCode.trim(),
//         status: formData.status,
//         enterBy: currentUser,
//         enteryTime: currentDate,
//         editBy: currentUser,
//         editTime: currentDate
//       };
      
//       const response = await axios.post(URL, itemData, {
//         headers: {
//           'Content-Type': 'application/json'
//         }
//       });
      
//       if (response.data.success) {
//         if (isEditing) {
//           toast.success("Item updated successfully!");
//           setIsEditing(false);
//         } else {
//           toast.success("Item saved successfully!");
//         }
        
//         // After successful save, refresh to add mode with next item code
//         await handleAdd();
        
//         setStoreState("Add");
//         setActiveButton("Save");
//       } else {
//         toast.error(response.data.message || "Error saving item");
//       }
//     } catch (err: any) {
//       console.error("Error saving item:", err);
//       toast.error(err.response?.data?.message || "Error saving item");
//     }
//   };

//   // API Call: Edit mode
//   const handleEdit = () => {
//     setStoreState("Edit");
//     setIsEditing(false);
//     setIsDisabled(false);
//     setFormData({
//       itemCode: "",
//       itemName: "",
//       contactPerson: "",
//       hsCode: "",
//       status: true,
//     });
//     setActiveButton("Edit");
    
//     if (itemCodeInputRef.current) {
//       itemCodeInputRef.current.focus();
//     }
//   };

//   // API Call: Delete item
//   const handleDelete = async () => {
//     if (!formData.itemCode || formData.itemCode === "") {
//       toast.error("Please enter a valid Item Code to delete");
//       return;
//     }

//     if (!window.confirm("Are you sure you want to delete this item?")) {
//       return;
//     }

//     try {
//       const URL = `${config.baseURL}DigitalInvoicing/DeleteItem?itemCode=${formData.itemCode}&site=${site}`;
//       const response = await axios.delete(URL);

//       if (response.data.success) {
//         toast.success("Item deleted successfully!");
//         await handleAdd(); // Refresh to get next item code
//         setActiveButton("Delete");
//       } else {
//         toast.error(response.data.message || "Error deleting item");
//       }
//     } catch (err: any) {
//       console.error("Error deleting item:", err);
//       toast.error(err.response?.data?.message || "Error deleting item");
//     }
//   };

//   // API Call: Refresh form
//   const handleRefresh = async () => {
//     setStoreState("Refresh");
//     setIsEditing(false);
//     setIsDisabled(true);
    
//     // Get next item code for refresh
//     const nextCode = await getNextItemCode();
    
//     setFormData({
//       itemCode: nextCode,
//       itemName: "",
//       contactPerson: "",
//       hsCode: "",
//       status: true,
//     });
//     setActiveButton("Refresh");
//   };

//   // API Call: Exit
//   const handleExit = () => {
//     navigate("/");
//   };

//   // API Call: View item list (PDF)
//   const handleView = async () => {
//     try {
//       const response = await axios.get(
//         `${config.baseURL}Reports/ItemList?site=${site}`,
//         { responseType: "blob" }
//       );

//       const pdfBlob = new Blob([response.data], { type: "application/pdf" });
//       const pdfUrl = URL.createObjectURL(pdfBlob);
//       window.open(pdfUrl, "_blank");
//     } catch (error) {
//       console.error("Error opening PDF:", error);
//       toast.error("Failed to open item list");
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
//       <Navbar title="Item Coding" />
      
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

//       <div className="rounded bg-[#ececec] w-full max-w-[90%] sm:max-w-[95%] md:max-w-[80%] lg:max-w-[60%] xl:max-w-[50%] 2xl:max-w-[40%] m-auto p-3 sm:p-4 mt-5">
//         <div className="bg-[#cfcfcf] rounded p-4 shadow-md">
//           <div className="flex items-center mb-4">
//             <label className="text-zinc-900 text-sm font-medium w-1/4 min-w-[100px]">
//               Item Code:
//             </label>
//             <input
//               ref={itemCodeInputRef}
//               name="itemCode"
//               type="text"
//               value={formData.itemCode}
//               onChange={handleInputChange}
//               onBlur={handleGetItem}
//               onKeyDown={(e) => {
//                 if (e.key === "Enter") {
//                   handleGetItem();
//                 }
//               }}
//               disabled={storeState === "Add"}
//               className="w-[40%] sm:w-32 px-3 py-1 border border-gray-300 rounded-sm text-sm focus:outline-none focus:ring-1 focus:ring-blue-300 disabled:bg-gray-100"
//             />
//           </div>

//           <div className="flex items-center mb-4">
//             <label className="text-zinc-900 text-sm font-medium w-1/4 min-w-[100px]">
//               Item Name:
//             </label>
//             <input
//               name="itemName"
//               type="text"
//               value={formData.itemName}
//               onChange={handleInputChange}
//               placeholder="Enter item name"
//               autoFocus={storeState === "Add"}
//               className="flex-1 px-3 py-1 border border-gray-300 rounded-sm text-sm focus:outline-none focus:ring-1 focus:ring-blue-300"
//             />
//           </div>

//           <div className="flex items-center mb-4">
//             <label className="text-zinc-900 text-sm font-medium w-1/4 min-w-[100px]">
//               Contact Person:
//             </label>
//             <input
//               name="contactPerson"
//               type="text"
//               value={formData.contactPerson}
//               onChange={handleInputChange}
//               placeholder="Enter contact person"
//               className="flex-1 px-3 py-1 border border-gray-300 rounded-sm text-sm focus:outline-none focus:ring-1 focus:ring-blue-300"
//             />
//           </div>

//           <div className="flex items-center mb-4">
//             <label className="text-zinc-900 text-sm font-medium w-1/4 min-w-[100px]">
//               HS Code:
//             </label>
//             <input
//               name="hsCode"
//               type="text"
//               value={formData.hsCode}
//               onChange={handleInputChange}
//               placeholder="Enter HS code"
//               className="flex-1 px-3 py-1 border border-gray-300 rounded-sm text-sm focus:outline-none focus:ring-1 focus:ring-blue-300"
//             />
//           </div>

//           <div className="flex items-center mb-4 justify-between">
//             <label className="text-zinc-900 text-sm font-medium min-w-[100px]">
//               Status:
//             </label>
//             <div className="flex items-center mr-4">
//               {/* Toggle Switch */}
//               <button
//                 type="button"
//                 onClick={handleToggleChange}
//                 className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
//                   formData.status ? "bg-blue-600" : "bg-gray-300"
//                 }`}
//                 role="switch"
//                 aria-checked={formData.status}
//               >
//                 <span
//                   className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
//                     formData.status ? "translate-x-6" : "translate-x-1"
//                   }`}
//                 />
//               </button>
//               <span className="ml-2 text-sm text-gray-600">
//                 {formData.status ? "Active" : "Inactive"}
//               </span>
//             </div>
//           </div>
//         </div>
//       </div>
//     </>
//   );
// };

// export default ItemCoding;

import React, { useState, useEffect, useRef } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { 
  FiEdit, FiSave, FiPlus, FiRefreshCw, FiTrash2, FiXCircle, 
  FiSearch, FiCheckCircle, FiAlertCircle, FiPackage
} from "react-icons/fi";
import config from "@/config";
import { getUserStatus } from "@/userUtils";
import Navbar from "@/components/Navbar";

const ItemCoding: React.FC = () => {
  const addButtonRef = useRef<HTMLButtonElement>(null);
  const editButtonRef = useRef<HTMLButtonElement>(null);
  const saveButtonRef = useRef<HTMLButtonElement>(null);
  const refreshButtonRef = useRef<HTMLButtonElement>(null);
  const deleteButtonRef = useRef<HTMLButtonElement>(null);
  const exitButtonRef = useRef<HTMLButtonElement>(null);
  const viewButtonRef = useRef<HTMLButtonElement>(null);
  
  const [storeState, setStoreState] = useState<string>("");
  const itemCodeInputRef = useRef<HTMLInputElement>(null);
  const [activeButton, setActiveButton] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    itemCode: "",
    itemName: "",
    contactPerson: "",
    hsCode: "",
    status: true,
  });

  const [isEditing, setIsEditing] = useState(false);
  const [site, setSite] = useState<string>("");

  useEffect(() => {
    const userSite = sessionStorage.getItem("site") || "PowerSoft";
    setSite(userSite);
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prevState => ({
      ...prevState,
      [name]: value,
    }));
  };

  const handleToggleChange = () => {
    setFormData(prevState => ({
      ...prevState,
      status: !prevState.status,
    }));
  };

  const handleGetItem = async () => {
    if (!formData.itemCode || formData.itemCode === "") {
      toast.error("Please enter a valid Item Code");
      return;
    }
    
    setIsLoading(true);
    getUserStatus("Login");
    try {
      const URL = `${config.baseURL}DigitalInvoicing/GetItemByCode?itemCode=${formData.itemCode}&site=${site}`;
      const response = await axios.get(URL);
      
      if (response.data.success) {
        const itemData = response.data.data;
        
        setFormData({
          itemCode: itemData.itemCode || formData.itemCode,
          itemName: itemData.itemName || "",
          contactPerson: itemData.contactPerson || "",
          hsCode: itemData.hsCode || "",
          status: itemData.status === true || itemData.status === "Active" ? true : false,
        });
        
        setIsEditing(true);
        setStoreState("Edit");
        toast.success("Item found successfully!");
        
        setTimeout(() => {
          const itemNameInput = document.querySelector('input[name="itemName"]') as HTMLInputElement;
          if (itemNameInput) {
            itemNameInput.focus();
          }
        }, 100);
      } else {
        toast.error(response.data.message || "Failed to load item");
      }
    } catch (err: any) {
      console.error("Error fetching item: ", err);
      
      if (axios.isAxiosError(err) && err.response) {
        if (err.response.status === 404) {
          toast.error(`Item with code ${formData.itemCode} not found`);
        } else {
          toast.error(err.response.data?.message || "Error loading item");
        }
      } else {
        toast.error("Network error. Please check your connection.");
      }
      
      setFormData(prev => ({
        ...prev,
        itemName: "",
        contactPerson: "",
        hsCode: "",
        status: true,
      }));
    } finally {
      setIsLoading(false);
    }
  };

  const getNextItemCode = async () => {
    try {
      const URL = `${config.baseURL}DigitalInvoicing/GetNextItemCode?site=${site}`;
      const response = await axios.get(URL);
      
      if (response.data.success) {
        return response.data.nextItemCode;
      } else {
        console.error("Failed to get next item code:", response.data.message);
        return "1";
      }
    } catch (error) {
      console.error("Error getting next item code:", error);
      return "1";
    }
  };

  const handleAdd = async () => {
    setIsLoading(true);
    setStoreState("Add");
    setIsEditing(false);
    
    const nextCode = await getNextItemCode();
    
    setFormData({
      itemCode: nextCode,
      itemName: "",
      contactPerson: "",
      hsCode: "",
      status: true,
    });
    
    setActiveButton("Add");
    setIsLoading(false);
    
    setTimeout(() => {
      const itemNameInput = document.querySelector('input[name="itemName"]') as HTMLInputElement;
      if (itemNameInput) {
        itemNameInput.focus();
      }
    }, 100);
  };

  const handleSave = async () => {
    getUserStatus("Login");
    
    if (!formData.itemName || formData.itemName.trim() === "") {
      toast.error("Item name is required");
      return;
    }
    
    if (!formData.contactPerson || formData.contactPerson.trim() === "") {
      toast.error("Contact person is required");
      return;
    }
    
    if (!formData.hsCode || formData.hsCode.trim() === "") {
      toast.error("HS Code is required");
      return;
    }
    
    setIsLoading(true);
    try {
      const URL = `${config.baseURL}DigitalInvoicing/SaveItem`;
      
      const currentUser = sessionStorage.getItem("userId") || "System";
      const currentDate = new Date();
      
      const itemData = {
        itemCode: formData.itemCode,
        site: site,
        itemName: formData.itemName.trim(),
        contactPerson: formData.contactPerson.trim(),
        hsCode: formData.hsCode.trim(),
        status: formData.status,
        enterBy: currentUser,
        enteryTime: currentDate,
        editBy: currentUser,
        editTime: currentDate
      };
      
      const response = await axios.post(URL, itemData, {
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      if (response.data.success) {
        if (isEditing) {
          toast.success("Item updated successfully!");
          setIsEditing(false);
        } else {
          toast.success("Item saved successfully!");
        }
        
        await handleAdd();
        setStoreState("Add");
        setActiveButton("Save");
      } else {
        toast.error(response.data.message || "Error saving item");
      }
    } catch (err: any) {
      console.error("Error saving item:", err);
      toast.error(err.response?.data?.message || "Error saving item");
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = () => {
    setStoreState("Edit");
    setIsEditing(false);
    setFormData({
      itemCode: "",
      itemName: "",
      contactPerson: "",
      hsCode: "",
      status: true,
    });
    setActiveButton("Edit");
    
    if (itemCodeInputRef.current) {
      itemCodeInputRef.current.focus();
    }
  };

  const handleDelete = async () => {
    if (!formData.itemCode || formData.itemCode === "") {
      toast.error("Please enter a valid Item Code to delete");
      return;
    }

    if (!window.confirm("Are you sure you want to delete this item?")) {
      return;
    }

    setIsLoading(true);
    try {
      const URL = `${config.baseURL}DigitalInvoicing/DeleteItem?itemCode=${formData.itemCode}&site=${site}`;
      const response = await axios.delete(URL);

      if (response.data.success) {
        toast.success("Item deleted successfully!");
        await handleAdd();
        setActiveButton("Delete");
      } else {
        toast.error(response.data.message || "Error deleting item");
      }
    } catch (err: any) {
      console.error("Error deleting item:", err);
      toast.error(err.response?.data?.message || "Error deleting item");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = async () => {
    setIsLoading(true);
    setStoreState("Refresh");
    setIsEditing(false);
    
    const nextCode = await getNextItemCode();
    
    setFormData({
      itemCode: nextCode,
      itemName: "",
      contactPerson: "",
      hsCode: "",
      status: true,
    });
    setActiveButton("Refresh");
    toast.info("Form has been refreshed");
    setIsLoading(false);
  };

  const handleExit = () => {
    navigate("/");
  };

  const handleView = async () => {
    setIsLoading(true);
    try {
      const response = await axios.get(
        `${config.baseURL}Reports/ItemList?site=${site}`,
        { responseType: "blob" }
      );

      const pdfBlob = new Blob([response.data], { type: "application/pdf" });
      const pdfUrl = URL.createObjectURL(pdfBlob);
      window.open(pdfUrl, "_blank");
      toast.success("Report generated successfully!");
    } catch (error) {
      console.error("Error opening PDF:", error);
      toast.error("Failed to open item list");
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
      <Navbar title="Item Coding" />
      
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
              <FiPackage className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-indigo-600 w-4 h-4" />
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
                <h2 className="text-white font-bold tracking-tight text-base">Item Coding</h2>
              </div>
            </div>
          </div>
          
          {/* Form Body - One line alignment */}
          <div className="p-6">
            <div className="space-y-4">
              {/* Item Code Field - One line */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <label className="text-gray-700 text-sm font-semibold w-full sm:w-32 flex items-center gap-2">
                  {/* <FiSearch className="text-indigo-500" /> */}
                  Item Code:
                </label>
                <div className="flex-1 relative">
                  <input
                    ref={itemCodeInputRef}
                    name="itemCode"
                    type="text"
                    value={formData.itemCode}
                    onChange={handleInputChange}
                    onBlur={handleGetItem}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        handleGetItem();
                      }
                    }}
                    disabled={storeState === "Add"}
                    placeholder="Enter or scan item code"
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all disabled:bg-gray-50 disabled:text-gray-500 bg-white/50"
                  />
                  {storeState !== "Add" && (
                    <button
                      onClick={handleGetItem}
                      className="absolute right-2 top-1/2 transform -translate-y-1/2 text-indigo-500 hover:text-indigo-700"
                    >
                      {/* <FiSearch className="w-4 h-4" /> */}
                    </button>
                  )}
                </div>
              </div>

              {/* Item Name Field - One line */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <label className="text-gray-700 text-sm font-semibold w-full sm:w-32">
                  Item Name:
                </label>
                <input
                  name="itemName"
                  type="text"
                  value={formData.itemName}
                  onChange={handleInputChange}
                  placeholder="Enter item name"
                  className="flex-1 px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all bg-white/50"
                />
              </div>

              {/* Contact Person Field - One line */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <label className="text-gray-700 text-sm font-semibold w-full sm:w-32">
                  Contact Person:
                </label>
                <input
                  name="contactPerson"
                  type="text"
                  value={formData.contactPerson}
                  onChange={handleInputChange}
                  placeholder="Enter contact person name"
                  className="flex-1 px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all bg-white/50"
                />
              </div>

              {/* HS Code Field - One line */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <label className="text-gray-700 text-sm font-semibold w-full sm:w-32">
                  HS Code:
                </label>
                <input
                  name="hsCode"
                  type="text"
                  value={formData.hsCode}
                  onChange={handleInputChange}
                  placeholder="Enter HS code (e.g., 8471.30)"
                  className="flex-1 px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all bg-white/50"
                />
              </div>

              {/* Status Field - One line */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <label className="text-gray-700 text-sm font-semibold w-full sm:w-32">
                  Status:
                </label>
                <div className="flex-1 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handleToggleChange}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                      formData.status ? "bg-gradient-to-r from-indigo-600 to-indigo-600" : "bg-gray-300"
                    }`}
                    role="switch"
                    aria-checked={formData.status}
                  >
                    <span
                      className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform duration-300 ${
                        formData.status ? "translate-x-5" : "translate-x-0.5"
                      }`}
                    />
                  </button>
                  <span className={`text-xs font-semibold flex items-center gap-1 px-2 py-0.5 rounded-full ${
                    formData.status ? "bg-indigo-100 text-indigo-600" : "bg-gray-100 text-gray-600"
                  }`}>
                    {formData.status ? (
                      <>
                        <FiCheckCircle className="w-3 h-3" />
                        Active
                      </>
                    ) : (
                      <>
                        <FiAlertCircle className="w-3 h-3" />
                        Inactive
                      </>
                    )}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ItemCoding;