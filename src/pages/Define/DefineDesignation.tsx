import React, { useState, useEffect, useRef } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { FiEdit, FiSave, FiPlus, FiRefreshCw } from "react-icons/fi";
import config from "../../config";
import { getUserStatus } from "../../userUtils";
import Navbar from "@/components/Navbar";
import UseMenuRights from "@/UserRights/UseMenuRights";
import { number } from "zod";

const DefineDesignation: React.FC = () => {
  const addButtonRef = useRef<HTMLButtonElement>(null);
  const editButtonRef = useRef<HTMLButtonElement>(null);
  const saveButtonRef = useRef<HTMLButtonElement>(null);
  const refreshButtonRef = useRef<HTMLButtonElement>(null);
  
  const [storeState, setStoreState] = useState<string>("");
  const nameInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    DesignationID: null,
    Designation: ""
  });
  const [isDisabled, setIsDisabled] = useState<boolean>(true);
  const [hasCheckedPermission, setHasCheckedPermission] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const { rights, isLoading, refetch } = UseMenuRights("Define Designation");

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
    const buttonRefs = [addButtonRef, editButtonRef, saveButtonRef, refreshButtonRef];

    buttonRefs.forEach(ref => {
      if (ref.current) {
        ref.current.style.backgroundColor = "";
        ref.current.style.color = "";
        ref.current.style.borderColor = "";
      }
    });

    if (storeState === "Add" && addButtonRef.current) {
      addButtonRef.current.style.backgroundColor = "#f9a51a";
      addButtonRef.current.style.color = "white";
      addButtonRef.current.style.borderColor = "#f9a51a";
    } else if (storeState === "Edit" && editButtonRef.current) {
      editButtonRef.current.style.backgroundColor = "#f9a51a";
      editButtonRef.current.style.color = "white";
      editButtonRef.current.style.borderColor = "#f9a51a";
    } else if (storeState === "Save" && saveButtonRef.current) {
      saveButtonRef.current.style.backgroundColor = "#f9a51a";
      saveButtonRef.current.style.color = "white";
      saveButtonRef.current.style.borderColor = "#f9a51a";
    } else if (storeState === "Refresh" && refreshButtonRef.current) {
      refreshButtonRef.current.style.backgroundColor = "#f9a51a";
      refreshButtonRef.current.style.color = "white";
      refreshButtonRef.current.style.borderColor = "#f9a51a";
    }
  }, [storeState]);

  const getMaxDesignationID = async () => {
    getUserStatus("Login");
    try {
      const URL = `${config.baseURL}Login/GetMaxDsignationNo`;
      const response = await axios.get(URL);
      const maxDesignationID = response.data;
      setFormData(prevState => ({
        ...prevState,
        DesignationID: maxDesignationID
      }));
    } catch (err) {
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prevState => ({
      ...prevState,
      [name]: value
    }));
  };

  const handleGetDesignation = async () => {
    if (!formData.DesignationID || formData.DesignationID === 0) {
      return;
    }
    
    getUserStatus("Login");
    
    try {
      const URL = `${config.baseURL}Login/GetDesignation?designationId=${encodeURIComponent(formData.DesignationID)}`;
      
      const response = await axios.get(URL);
      
      if (response.status === 200) {
        const responseData = response.data;
        
        if (responseData.success && responseData.data) {
          const designationData = responseData.data;
          
          const designation = designationData.designation || designationData.Designation || "";
          const DesignationID = designationData.DesignationID || "";
          
          setFormData(prevState => ({
            ...prevState,
            DesignationID: DesignationID || prevState.DesignationID,
            Designation: designation
          }));
          
          setStoreState("Edit");
          
          setTimeout(() => {
            const designationInput = document.querySelector('[name="Designation"]') as HTMLInputElement;
            if (designationInput) designationInput.focus();
          }, 100);
        } else {
          setFormData(prevState => ({
            ...prevState,
            Designation: ""
          }));
        }
      }
    } catch (err: any) {
      
      if (err.response?.status === 404) {
        setFormData(prevState => ({
          ...prevState,
          Designation: ""
        }));
      }
    }
  };

  const handleAdd = () => {
    if (!rights?.canAdd) {
      toast.error("You don't have permission to add");
      return;
    }
    setStoreState("Add");
    setIsDisabled(true);
    getMaxDesignationID();
    setFormData(prevState => ({
      ...prevState,
      Designation: ""
    }));
    // setTimeout(() => {
    //   const designationInput = document.querySelector('[name="Designation"]') as HTMLInputElement;
    //   if (designationInput) designationInput.focus();
    // }, 100);
  };

  const handleSave = async () => {
    if (!rights?.canAdd && !rights?.canEdit) {
      toast.error("You don't have permission to save");
      return;
    }

    getUserStatus("Login");
    
    if (!formData.Designation || formData.Designation.trim() === "") {
      toast.error("Designation is required");
      return;
    }
    
    const trimmedData = {
      DesignationID: formData.DesignationID,
      Designation: formData.Designation.trim()
    };
    
    try {
      const URL = `${config.baseURL}Login/SaveDesignation`;
      
      const response = await axios.post(URL, trimmedData, {
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      if (response.status === 200) {
        const responseData = response.data;
        
        if (responseData.success) {
          toast.success(responseData.message || "Designation saved successfully!");
          
          if (storeState === "Add") {
            getMaxDesignationID();
            setFormData(prevState => ({
              ...prevState,
              Designation: ""
            }));
          }
          
          setStoreState("Save");
        } else {
          toast.error(responseData.message || "Failed to save designation");
        }
      } else {
        toast.error(`Failed to save designation. Status: ${response.status}`);
      }
      
    } catch (err: any) {
      console.error("Error saving designation:", err);
      toast.error("Error saving designation");
    }
  };

  const handleEdit = () => {
    if (!rights?.canEdit) {
      toast.error("You don't have permission to edit");
      return;
    }
    setStoreState("Edit");
    setIsDisabled(false);
    setFormData({
      DesignationID: "",
      Designation: ""
    });
    if (nameInputRef.current) {
      nameInputRef.current.focus();
    }
  };

  const handleRefresh = () => {
    setStoreState("Refresh");
    setIsDisabled(true);
    // getMaxDesignationID();
    // setFormData(prevState => ({
    //   ...prevState,
    //   Designation: ""
    // }));
    setFormData(
      {
        DesignationID:"",
        Designation: ""
      }
    )
  };

  const handleExit = () => {
    navigate("/");
  };

  const handleView = async () => {
    // if (!rights?.visibility) {
    //   toast.error("You don't have permission to view");
    //   return;
    // }

    try {
      const response = await axios.get(
        `${config.baseURL}Reports/DesignationList`,
        {
          responseType: "blob",
        },
      );

      const pdfBlob = new Blob([response.data], { type: "application/pdf" });
      const pdfUrl = URL.createObjectURL(pdfBlob);
      window.open(pdfUrl, "_blank");
    } catch (error: any) {
      console.error("Error opening PDF:", error);
      toast.error("Failed to generate report");
    }
  };

  const getButtonClass = (index: number, isActive: boolean = false): string => {
    const baseClass = "flex flex-col items-center justify-center w-[60px] 2xl:w-[70px] m-1 py-1 text-sm rounded font-medium shadow-md border group";
    const activeClass = "bg-[#f9a51a] text-white";
    const isDisabled = 
      (index === 0 && !rights?.canAdd) ||
      (index === 1 && !rights?.canAdd && !rights?.canEdit) || 
      (index === 3 && !rights?.canEdit); // Edit button

    if (isDisabled) {
      return `${baseClass} opacity-50 cursor-not-allowed bg-gray-100 text-gray-400 border-gray-200`;
    }

    const hoverClass = {
      0: "hover:bg-[#f9a51a]",
      1: "hover:bg-[#f9a51a]",
      2: "hover:bg-[#f9a51a]",
      3: "hover:bg-[#f9a51a]",
    }[index];

    return `${baseClass} ${
      isActive
        ? activeClass
        : `${hoverClass} hover:text-white bg-white text-zinc-900`
    } active:shadow-inner transform active:translate-y-0.5`;
  };

  const getIconClass = (index: number, isActive: boolean = false): string => {
    const defaultColors = [
      "text-yellow-600",
      "text-blue-800",
      "text-green-500",
      "text-blue-800",
    ];
    const isDisabled = 
      (index === 0 && !rights?.canAdd) ||
      (index === 1 && !rights?.canAdd && !rights?.canEdit) ||
      (index === 3 && !rights?.canEdit);

    if (isDisabled) {
      return `lg:text-lg text-gray-300`;
    }

    return `lg:text-lg ${
      isActive ? "text-white" : defaultColors[index]
    } group-hover:text-white transition-colors duration-200`;
  };

  
  if (!rights || rights.visibility === false) {
    return null;
  }

  return (
    <>
      <ToastContainer />
      <Navbar title="Define Designation" />
      <div className="m-auto pb-2 pt-4">
        <div className="flex flex-wrap sm:gap-1 justify-center">
          <button
            ref={addButtonRef}
            className={getButtonClass(0, storeState === "Add")}
            onClick={handleAdd}
            disabled={!rights?.canAdd}
            title={!rights?.canAdd ? "You don't have permission to add" : "Add"}
          >
            <FiPlus className={getIconClass(0, storeState === "Add")} />
            <span>Add</span>
          </button>
          
          <button
            ref={saveButtonRef}
            className={getButtonClass(1, storeState === "Save")}
            onClick={handleSave}
            disabled={!rights?.canAdd && !rights?.canEdit}
            title={(!rights?.canAdd && !rights?.canEdit) ? "You don't have permission to save" : "Save"}
          >
            <FiSave className={getIconClass(1, storeState === "Save")} />
            <span>Save</span>
          </button>
          
          <button
            ref={refreshButtonRef}
            className={getButtonClass(2, storeState === "Refresh")}
            onClick={handleRefresh}
            title="Refresh"
          >
            <FiRefreshCw className={getIconClass(2, storeState === "Refresh")} />
            <span>Refresh</span>
          </button>
          
          <button
            ref={editButtonRef}
            className={getButtonClass(3, storeState === "Edit")}
            onClick={handleEdit}
            disabled={!rights?.canEdit}
            title={!rights?.canEdit ? "You don't have permission to edit" : "Edit"}
          >
            <FiEdit className={getIconClass(3, storeState === "Edit")} />
            <span>Edit</span>
          </button>
        </div>
      </div>

      {/* Form */}
      <div className="rounded bg-[#facf89] w-full max-w-[90%] sm:max-w-[95%] md:max-w-[80%] lg:max-w-[60%] xl:max-w-[50%] 2xl:max-w-[40%] m-auto p-3 sm:p-4 mt-5">
        <div className="bg-[#ffefd6] rounded p-4 shadow-md">
          {/* Designation ID */}
          <div className="flex items-center mb-1">
            <label className="text-zinc-900 text-sm font-medium w-1/4 min-w-[100px]">
              ID: 
            </label>
            <input
              ref={nameInputRef}
              name="DesignationID"
              type="text"
              value={formData.DesignationID}
              onChange={handleInputChange}
              // onBlur={handleGetDesignation}
              onKeyDown={(e) => {
                if (e.key === "Tab" ||e.key === "Enter" ) {
                  handleGetDesignation();
                }
              }}
              placeholder={storeState === "Edit" ? "Enter ID to search" : "Auto-generated"}
              disabled={isDisabled}
              readOnly={storeState === "Add"}
              className="w-[40%] sm:w-32 px-3 py-1 border border-gray-300 rounded-sm text-sm focus:outline-none focus:ring-1 focus:ring-blue-300"
            />
          </div>

          {/* Designation */}
          <div className="flex items-center mb-24">
            <label className="text-zinc-900 text-sm font-medium w-1/4 min-w-[100px]">
              Designation: 
            </label>
            <input
              name="Designation"
              type="text"
              value={formData.Designation}
              onChange={handleInputChange}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleSave();
                }
              }}
              placeholder="Enter designation"
              disabled={!rights?.canAdd && !rights?.canEdit}
              autoFocus={storeState === "Add"}
              className="flex-1 px-3 py-1 border border-gray-300 rounded-sm text-sm focus:outline-none focus:ring-1 focus:ring-blue-300 w-[90%]"
            />
          </div>
        </div>

        {/* Action Buttons at Bottom */}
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

export default DefineDesignation;