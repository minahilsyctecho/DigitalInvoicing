import React, { useState, useEffect, useRef } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { FiEdit, FiSave, FiPlus, FiRefreshCw, FiTrash2, FiXCircle } from "react-icons/fi";
import config from "../../config";
import { getUserStatus } from "../../userUtils";
import Navbar from "@/components/Navbar";
import UseMenuRights from "@/UserRights/UseMenuRights";

const DefineCampus: React.FC = () => {
  const addButtonRef = useRef<HTMLButtonElement>(null);
  const editButtonRef = useRef<HTMLButtonElement>(null);
  const saveButtonRef = useRef<HTMLButtonElement>(null);
  const refreshButtonRef = useRef<HTMLButtonElement>(null);
  
  const [storeState, setStoreState] = useState<string>("");
  const [campusID, setCampusID] = useState<number | null>(null);
  const campusIdInputRef = useRef<HTMLInputElement>(null);
  const [activeButton, setActiveButton] = useState<string>("");
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    campusId: 0,
    site: "",
    campusName: "",
    enterBy: "",
    editBy: "",
    editTime: null,
    enteryTime: null,
  });

  const [isEditing, setIsEditing] = useState(false);
  const [hasCheckedPermission, setHasCheckedPermission] = useState(false);
   const [isDisabled, setIsDisabled] = useState<boolean>(true);
  const [retryCount, setRetryCount] = useState(0);
  const { rights, isLoading, refetch } = UseMenuRights("Define Campus");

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

  

  const getMaxCampusID = async () => {
    getUserStatus("Login");
    try {
      const URL = `${config.baseURL}Login/GetMaxCampusNo`;
      const response = await axios.get(URL);
      const newCampusID = response.data;
      setCampusID(newCampusID);
      setFormData(prevState => ({
        ...prevState,
        campusId: newCampusID,
      }));
    } catch (err) {
      toast.error("Failed to get next campus ID");
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prevState => ({
      ...prevState,
      [name]: value,
    }));
    if (name === "campusId") {
      setCampusID(Number(value));
    }
  };

  const handleGetCampus = async () => {
    if (!formData.campusId || formData.campusId <= 0) {
      toast.error("Please enter a valid Campus ID");
      return;
    }
    
    getUserStatus("Login");
    try {
      const URL = `${config.baseURL}Login/GetCampusById?campusId=${formData.campusId}`;
      
      const response = await axios.get(URL);
      
      if (response.data.success) {
        const campusData = response.data.data;
        
        
        setFormData(prevState => ({
          ...prevState,
          campusId: campusData.campusId || formData.campusId,
          campusName: campusData.campusName || "",
          site: campusData.site || "",
          enterBy: campusData.enterBy || "",
          editBy: campusData.editBy || "",
          editTime: campusData.editTime || null,
          enteryTime: campusData.enteryTime || null,
        }));
        
        setIsEditing(true);
        setStoreState("Edit");
        
        setTimeout(() => {
          const campusNameInput = document.querySelector('input[name="campusName"]') as HTMLInputElement;
          if (campusNameInput) {
            campusNameInput.focus();
          }
        }, 100);
      } else {
        toast.error(response.data.message || "Failed to load campus");
      }
    } catch (err: any) {
      console.error("Error fetching campus: ", err);
      
      if (axios.isAxiosError(err) && err.response) {
        if (err.response.status === 404) {
          toast.error(`Campus with ID ${formData.campusId} not found`);
        } else {
          toast.error(err.response.data?.message || "Error loading campus");
        }
      } else {
        toast.error("Network error. Please check your connection.");
      }
      
      setFormData(prev => ({
        ...prev,
        campusName: "",
        site: "",
        enterBy: "",
        editBy: "",
        editTime: null,
        enteryTime: null,
      }));
    }
  };

  const handleAdd = () => {
    if (!rights?.canAdd) {
      toast.error("You don't have permission to add");
      return;
    }
    setStoreState("Add");
    setIsEditing(false);
    setIsDisabled(true);
    setFormData({
      campusId: 0,
      site: "",
      campusName: "",
      enterBy: "",
      editBy: "",
      editTime: null,
      enteryTime: null,
    });
    getMaxCampusID();
    
    setTimeout(() => {
      const campusNameInput = document.querySelector('input[name="campusName"]') as HTMLInputElement;
      if (campusNameInput) {
        campusNameInput.focus();
      }
    }, 100);
  };

  const handleSave = async () => {
    if (!rights?.canAdd && !rights?.canEdit) {
      toast.error("You don't have permission to save");
      return;
    }

    getUserStatus("Login");
    
    if (!formData.campusName || formData.campusName.trim() === "") {
      toast.error("Campus name is required");
      return;
    }
    
    if (isEditing && formData.campusId <= 0) {
      toast.error("Invalid Campus ID. Please enter a valid Campus ID for editing.");
      return;
    }
    
    try {
      const URL = `${config.baseURL}Login/SaveCampus`;
      
      const currentUser = sessionStorage.getItem("userId") || "System";
      const currentDate = new Date();
      
      const campusData = {
        campusId: formData.campusId,
        campusName: formData.campusName.trim(),
        site: formData.site || "",
        enterBy: isEditing ? formData.enterBy : currentUser,
        enteryTime: isEditing ? formData.enteryTime : currentDate,
        editBy: currentUser,
        editTime: currentDate
      };
      
      const response = await axios.post(URL, campusData, {
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      if (response.status === 200) {
        if (isEditing) {
          toast.success("Campus updated successfully!");
          setIsEditing(false);
        } else {
          toast.success("Campus saved successfully!");
          getMaxCampusID();
        }
        
        setFormData({
          campusId: isEditing ? 0 : campusID || 0,
          site: "",
          campusName: "",
          enterBy: "",
          editBy: "",
          editTime: null,
          enteryTime: null,
        });
        
        setStoreState("Add");
         setActiveButton("Save");
      }
    } catch (err: any) {
      console.error("Error saving campus:", err);
      toast.error("Error saving campus");
    }
  };

  const handleEdit = () => {
    if (!rights?.canEdit) {
      toast.error("You don't have permission to edit");
      return;
    }
    setStoreState("Edit");
    setIsEditing(false);
    setIsDisabled(false);
    setFormData(prev => ({
      ...prev,
      campusId: 0,
      campusName: "",
      site: "",
    }));
    
    if (campusIdInputRef.current) {
      campusIdInputRef.current.focus();
    }
  };

  const handleRefresh = () => {
    setStoreState("Refresh");
    setIsEditing(false);
     setIsDisabled(true);
    setFormData({
      campusId: 0,
      site: "",
      campusName: "",
      enterBy: "",
      editBy: "",
      editTime: null,
      enteryTime: null,
    });
    setActiveButton("Refresh");
  };

  const handleExit = () => {
    navigate("/");
  };

  const handleView = async () => {

    try {
      const response = await axios.get(
        `${config.baseURL}Reports/CampusList`,
        { responseType: "blob" }
      );

      const pdfBlob = new Blob([response.data], { type: "application/pdf" });
      const pdfUrl = URL.createObjectURL(pdfBlob);
      window.open(pdfUrl, "_blank");
    } catch (error) {
      console.error("Error opening PDF:", error);
      toast.error("Failed to open campus list");
    }
  };

 

  if (!rights || rights.visibility === false) {
    return null;
  }

  const buttons = [
    {
      icon: <FiPlus className="lg:text-lg" />,
      label: "Add",
        onClick: () => {
      handleAdd();
      setActiveButton("Add");
    },
      ref: addButtonRef,
      disabled: !rights?.canAdd,
      color: "text-yellow-600"
    },
    {
      icon: <FiSave className="lg:text-lg" />,
      label: "Save",
      onClick: handleSave,
      ref: saveButtonRef,
      disabled: !rights?.canAdd && !rights?.canEdit,
      color: "text-blue-800"
    },
    {
      icon: <FiRefreshCw className="lg:text-lg" />,
      label: "Refresh",
      onClick: handleRefresh,
      ref: refreshButtonRef,
      disabled: false,
      color: "text-green-500"
    },
    {
      icon: <FiEdit className="lg:text-lg" />,
      label: "Edit",
      onClick: handleEdit,
      ref: editButtonRef,
      disabled: !rights?.canEdit,
      color: "text-blue-800"
    },
  ];

  return (
    <>
      <ToastContainer />
      <Navbar title="Define Campus" />
      
      <div className="flex flex-wrap justify-center gap-4 mt-5">
         {buttons.map(({ icon, label, onClick, ref, disabled, color }) => (
        <button
          key={label}
          onClick={onClick}
          ref={ref}
          disabled={disabled}
          className={`flex flex-col items-center justify-center w-[70px] h-[50px] m-1 px-2 py-1 text-sm rounded font-medium shadow-lg border group transition-colors
            ${disabled
              ? "opacity-50 cursor-not-allowed bg-gray-100 text-gray-400"
              : activeButton === label
                ? "bg-[#f9a51a] text-white" 
                : "bg-white text-zinc-900 hover:bg-[#f9a51a] hover:text-white"
            }`}
        >
          <span className={disabled ? "text-gray-300" : activeButton === label ? "text-white" : color}>
            {icon}
          </span>
          <span className={disabled ? "text-gray-300" : ""}>{label}</span>
        </button>
      ))}
      </div>

      <div className="rounded bg-[#facf89] w-full max-w-[90%] sm:max-w-[95%] md:max-w-[80%] lg:max-w-[60%] xl:max-w-[50%] 2xl:max-w-[40%] m-auto p-3 sm:p-4 mt-5">
        <div className="bg-[#ffefd6] rounded p-4 shadow-md">
          <div className="flex items-center mb-1">
            <label className="text-zinc-900 text-sm font-medium w-1/4 min-w-[100px]">
              ID:
            </label>
            <input
              ref={campusIdInputRef}
              name="campusId"
              type="numbers"
              min="1"
              value={formData.campusId === 0 ? "" : formData.campusId}
              onChange={handleInputChange}
              onBlur={handleGetCampus}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleGetCampus();
                }
              }}
              disabled={isDisabled}
              className="w-[40%] sm:w-32 px-3 py-1 border border-gray-300 rounded-sm text-sm focus:outline-none focus:ring-1 focus:ring-blue-300"
            />
          </div>

          <div className="flex items-center mb-24">
            <label className="text-zinc-900 text-sm font-medium w-1/4 min-w-[100px]">
              Campus Name:
            </label>
            <input
              name="campusName"
              type="text"
              value={formData.campusName}
              onChange={handleInputChange}
              placeholder="Enter campus name"
              autoFocus={storeState === "Add"}
              disabled={!rights?.canAdd && !rights?.canEdit}
              className="flex-1 px-3 py-1 border border-gray-300 rounded-sm text-sm focus:outline-none focus:ring-1 focus:ring-blue-300 w-[90%]"
            />
          </div>
        </div>

         <div className="flex items-center justify-end gap-2 mt-4">
    <button
      className="py-1 w-[80px] text-xs lg:text-sm border border-customBlue rounded font-medium shadow hover:bg-[#f9a51a] hover:text-white bg-white active:shadow-inner"
      onClick={handleView}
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

export default DefineCampus;