import React, { useRef, useState, useEffect } from "react";
import {
  FiPlus,
  FiSave,
  FiRefreshCw,
  FiEdit,
  FiTrash2,
  FiXCircle,
  FiImage,
} from "react-icons/fi";
import config from "@/config";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import imageCompression from "browser-image-compression";
import { getUserStatus } from "@/userUtils";
import Navbar from "@/components/Navbar";
import UseMenuRights from "@/UserRights/UseMenuRights";
import { useNavigate } from "react-router-dom";

interface UserSoftware {
  userNo: number;
  site: string;
  softwareName: string;
  serialNo: number;
}

interface SoftwareItem {
  softwareNo: number;
  site: string;
  softwareName: string;
}

const DefineUser: React.FC = () => {
  const [activeButton, setActiveButton] = useState<number | null>(0);
  const [isActive, setIsActive] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [selectedImage1, setSelectedImage1] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef1 = useRef<HTMLInputElement>(null);
  const [storeState, setStoreState] = useState<string>("Add");
  const [userLevel, setUserLevel] = useState([]);
  const [isDisableUserLevel, setIsDisableUserLevel] = useState(false);
  const [isDisabled, setIsDisabled] = useState<boolean>(true);
  const [managerList, setManagerList] = useState<string[]>([]);
  const [loadingManagers, setLoadingManagers] = useState(false);
  const [designationList, setDesignationList] = useState<string[]>([]);
  const [loadingDesignations, setLoadingDesignations] = useState(false);
  const userNoInputRef = useRef<HTMLInputElement>(null);
    const navigate = useNavigate();
  const { rights } = UseMenuRights("Define User");

  useEffect(() => {
    if (!rights || rights.visibility === false) {
      navigate("/");
    }
  }, [rights, navigate]);

  const [softwareNames, setSoftwareNames] = useState<
    { softwareNo: number; site: string; softwareName: string }[]
  >([]);
  const [formData, setFormData] = useState({
    userNo: null,
    site: "",
    userId: "",
    userName: "",
    userPassward: "",
    userLevel: "",
    userPicture: "",
    userSignatureimage: "",
    email: "",
    isManager: false,
    manager: "",
    designation: "",
    enterBy: "",
    enteryTime: null,
    editBy: "",
    editTime: null,
  });

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target;

    setFormData((prev) => {
      const newData = {
        ...prev,
        [name]: checked,
      };

      if (name === "isManager" && checked) {
        newData.manager = "";
      }

      return newData;
    });
  };

  const [formDataUserSoftwares, setFormDataUserSoftwares] = useState<
    UserSoftware[]
  >([
    {
      userNo: 0,
      site: "",
      softwareName: "",
      serialNo: 0,
    },
  ]);

  useEffect(() => {
    handleGetUserTypes();
    handleGetManagers();
    handleGetDesignations();
    setActiveButton(0);
  }, []);

  const handleGetManagers = async () => {
    getUserStatus("Login");
    setLoadingManagers(true);
    try {
      const URL = `${config.baseURL}Login/GetManagerUserIdsAsync`;
      const response = await axios.get(URL);
      if (response.status === 200) {
        setManagerList(response.data);
      }
    } catch (err) {
      toast.error("Failed to load manager list");
    } finally {
      setLoadingManagers(false);
    }
  };

  const handleGetDesignations = async () => {
    getUserStatus("Login");
    setLoadingDesignations(true);
    try {
      const URL = `${config.baseURL}Login/GetAllDesignationNames`;
      const response = await axios.get(URL);
      if (response.status === 200) {
        setDesignationList(response.data);
      }
    } catch (err) {
      toast.error("Failed to load designation list");
    } finally {
      setLoadingDesignations(false);
    }
  };

  const handleAdd = () => {
    setStoreState("Add");
    setIsDisabled(true);
    setFormData({
      userNo: null,
      site: "",
      userId: "",
      userName: "",
      userPassward: "",
      userLevel: "",
      userPicture: "",
      userSignatureimage: "",
      email: "",
      isManager: false,
      manager: "",
      designation: "",
      enterBy: "",
      enteryTime: null,
      editBy: "",
      editTime: null,
    });
    setFormDataUserSoftwares([
      {
        userNo: null,
        site: "",
        softwareName: "",
        serialNo: 0,
      },
    ]);
    setIsActive(false);
    setSelectedImage(null);
    setSelectedImage1(null);
    setUserLevel([]);

    handleGetMaxNo();
    handleGetUserTypes();
    handleGetManagers();
    handleGetDesignations();
  };

  const handleGetMaxNo = async () => {
    getUserStatus("Login");
    try {
      const URL = `${config.baseURL}Login/GetUserMaxNo`;
      const response = await axios.get(URL);
      if (response.status == 200) {
        const maxNo = response.data;
        setFormData((prevState) => ({
          ...prevState,
          userNo: maxNo,
        }));
      }
    } catch (err) {
    }
  };

  const handleGetUserTypes = async () => {
    getUserStatus("Login");
    try {
      const URL = `${config.baseURL}Login/GetUserType`;
      const response = await axios.get(URL);
      if (response.status == 200) {
        const userlevels = response.data;
        setUserLevel(userlevels);
      }
    } catch (err) {
    }
  };

  const handleImageSelect = () => {
    fileInputRef.current?.click();
  };

  const handleImageSelect1 = () => {
    fileInputRef1.current?.click();
  };

  const processImage = async (file: File): Promise<string> => {
    try {
      const options = {
        maxSizeMB: 0.3,
        maxWidthOrHeight: 800,
        useWebWorker: true,
      };

      const compressedFile = await imageCompression(file, options);

      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = (e) => {
          const imageData = reader.result;
          if (typeof imageData === "string") {
            resolve(imageData);
          } else {
            reject(new Error("Failed to read image"));
          }
        };
        reader.onerror = reject;
        reader.readAsDataURL(compressedFile);
      });
    } catch (error) {
      console.error("Error compressing image:", error);
      throw error;
    }
  };

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const imageData = await processImage(file);
      setSelectedImage(imageData);

      const cleanedImageData = imageData.replace(
        /^data:image\/[a-zA-Z]+;base64,/,
        "",
      );
      setFormData((prevState) => ({
        ...prevState,
        userPicture: cleanedImageData,
      }));
    } catch (error) {
      console.error("Error processing image 1:", error);
    }
  };

  const handleFileChange1 = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const imageData = await processImage(file);
      setSelectedImage1(imageData);

      const cleanedImageData = imageData.replace(
        /^data:image\/[a-zA-Z]+;base64,/,
        "",
      );
      setFormData((prevState) => ({
        ...prevState,
        userSignatureimage: cleanedImageData,
      }));
    } catch (error) {
      console.error("Error processing image 2:", error);
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value, type } = e.target;
    const checked =
      type === "checkbox" ? (e.target as HTMLInputElement).checked : undefined;

    setFormData((prevState) => ({
      ...prevState,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const getButtonClass = (index: number): string => {
    const baseClass =
      "flex flex-col items-center justify-center w-[60px] 2xl:w-[70px] m-1 py-1 text-sm rounded font-medium shadow-md border group";
    const activeClass = "bg-[#f9a51a] text-white";
    
    const isDisabled = 
      (index === 0 && !rights?.canAdd) || 
      (index === 1 && !rights?.canAdd && !rights?.canEdit) || 
      (index === 3 && !rights?.canEdit) || 
      (index === 4 && !rights?.canDelete); 

    if (isDisabled) {
      return `${baseClass} opacity-50 cursor-not-allowed bg-gray-100 text-gray-400 border-gray-200`;
    }

    const hoverClass = {
      0: "hover:bg-yellow-700",
      1: "hover:bg-[#f9a51a]",
      2: "hover:bg-[#f9a51a]",
      3: "hover:bg-[#f9a51a]",
      4: "hover:bg-[#f9a51a]",
      5: "hover:bg-[#f9a51a]",
    }[index];

    return `${baseClass} ${
      activeButton === index
        ? activeClass
        : `${hoverClass} hover:text-white bg-white text-zinc-900`
    } active:shadow-inner transform active:translate-y-0.5`;
  };

  const getIconClass = (index: number): string => {
    const defaultColors = [
      "text-yellow-600",
      "text-blue-800",
      "text-green-500",
      "text-blue-800",
      "text-red-500",
      "text-gray-500",
    ];

    const isDisabled = 
      (index === 0 && !rights?.canAdd) ||
      (index === 1 && !rights?.canAdd && !rights?.canEdit) ||
      (index === 3 && !rights?.canEdit) ||
      (index === 4 && !rights?.canDelete);

    if (isDisabled) {
      return `lg:text-lg text-gray-300`;
    }

    return `lg:text-lg ${
      activeButton === index ? "text-white" : defaultColors[index]
    } group-hover:text-white transition-colors duration-200`;
  };

 
const handleSave = async () => {
  getUserStatus("Login");

  if (!rights?.canAdd && !rights?.canEdit) {
    toast.error("You don't have permission to save");
    return;
  }
  if (formData.isManager && formData.manager) {
    toast.error("Manager users cannot have a manager assigned");
    return;
  }

  if (storeState == "Add") {
    try {
      if (formData.userPicture) {
        formData.userPicture = formData.userPicture.replace(
          /^data:image\/[a-zA-Z]+;base64,/,
          "",
        );
      }
      if (formData.userSignatureimage) {
        formData.userSignatureimage = formData.userSignatureimage.replace(
          /^data:image\/[a-zA-Z]+;base64,/,
          "",
        );
      }

      const URL = `${config.baseURL}Login/SaveUser`;
      const response = await axios.post(URL, formData);
      if (response.status == 200) {
        toast.success("User Created Successfully");
        handleAdd(); 
      }
    } catch (err) {
      toast.error("Failed to save user");
    }
  } else if (storeState == "Edit") {
    try {
      if (formData.userPicture) {
        formData.userPicture = formData.userPicture.replace(
          /^data:image\/[a-zA-Z]+;base64,/,
          "",
        );
      }
      if (formData.userSignatureimage) {
        formData.userSignatureimage = formData.userSignatureimage.replace(
          /^data:image\/[a-zA-Z]+;base64,/,
          "",
        );
      }
      
      const URL = `${config.baseURL}Login/SaveUser`;
      const response = await axios.post(URL, formData);
      if (response.status == 200) {
        if (formData.userNo) {
          try {
            const delURL = `${config.baseURL}Login/DeleteUserSoftwares?userNo=${formData.userNo}`;
            await axios.delete(delURL);
          } catch (delErr) {
          }
        }
        toast.success("User Updated Successfully");
        resetForm();
        setActiveButton(0);
      }
    } catch (err) {
      toast.error("Failed to update user");
    }
  }
};
const resetForm = () => {
  setStoreState("Add");
  setIsDisabled(true);
  setFormData({
    userNo: "",
    site: "",
    userId: "",
    userName: "",
    userPassward: "",
    userLevel: "",
    userPicture: "",
    userSignatureimage: "",
    email: "",
    isManager: false,
    manager: "",
    designation: "",
    enterBy: "",
    enteryTime: null,
    editBy: "",
    editTime: null,
  });
  setFormDataUserSoftwares([
    {
      userNo: null,
      site: "",
      softwareName: "",
      serialNo: 0,
    },
  ]);
  setIsActive(false);
  setSelectedImage(null);
  setSelectedImage1(null);
  setUserLevel([]);
  handleGetUserTypes();
  handleGetManagers();
  handleGetDesignations();
};
  const handleRefresh = () => {
    setStoreState("Refresh");
    setIsDisabled(true);
    setFormData({
      userNo: null,
      site: "",
      userId: "",
      userName: "",
      userPassward: "",
      userLevel: "",
      userPicture: "",
      userSignatureimage: "",
      email: "",
      isManager: false,
      manager: "",
      designation: "",
      enterBy: "",
      enteryTime: null,
      editBy: "",
      editTime: null,
    });
    setFormDataUserSoftwares([
      {
        userNo: null,
        site: "",
        softwareName: "",
        serialNo: 0,
      },
    ]);
    setIsActive(false);
    setSelectedImage(null);
    setSelectedImage1(null);
    setUserLevel([]);

    if (userNoInputRef.current) {
    userNoInputRef.current.value = "";
  }

    
  };

  const handleEdit = () => {
    if (!rights?.canEdit) {
      toast.error("You don't have permission to edit");
      return;
    }
    setStoreState("Edit");
    setIsDisabled(false);
       setFormData(prev => ({
    ...prev,
    userNo: "", 
  }));
    setTimeout(() => {
      if (userNoInputRef.current) {
        userNoInputRef.current.focus();
      }
    }, 100);
  };

  const handleGetUserData = async () => {
    getUserStatus("Login");
    try {
      if (!formData.userNo || formData.userNo === 0) {
        toast.error("Please enter a valid User No");
        return;
      }

      const URL = `${config.baseURL}Login/GetUserData?userNo=${formData.userNo}`;
      const response = await axios.get(URL);

      if (response.status === 200 && response.data) {
        if (response.data.user) {
          const user = response.data.user;
          const software = response.data.software || [];
          const decryptedPassword = user.userPassward || "";
          
          setFormData((prevState) => ({
            ...prevState,
            userNo: user.userNo || 0,
            userId: user.userId || "",
            userName: user.userName || "",
            userPassward: decryptedPassword,
            userLevel: user.userLevel || "",
            userPicture: user.userPicture 
              ? `data:image/png;base64,${user.userPicture}` 
              : "",
            userSignatureimage: user.userSignatureimage 
              ? `data:image/png;base64,${user.userSignatureimage}` 
              : "",
            email: user.email || "",
            isManager: user.isManager || false,
            manager: user.manager || "",
            designation: user.designation || "",
          }));
          if (user.userPicture) {
            setSelectedImage(`data:image/png;base64,${user.userPicture}`);
          }
          if (user.userSignatureimage) {
            setSelectedImage1(`data:image/png;base64,${user.userSignatureimage}`);
          }
          try {
            const userTypeURL = `${config.baseURL}Login/GetUserType`;
            const userTypeResponse = await axios.get(userTypeURL);
            
            if (userTypeResponse.status === 200) {
              const userTypes = userTypeResponse.data || [];
              
              if (user.userLevel) {
                const reorderedUserTypes = [
                  user.userLevel,
                  ...userTypes.filter((level: string) => level !== user.userLevel),
                ];
                setUserLevel(reorderedUserTypes);
              } else {
                setUserLevel(userTypes);
              }
              setIsDisableUserLevel(true);
            }
          } catch (err) {
          }

          toast.success(`User ${user.userNo} loaded successfully`);
          
        } else {
          toast.error(`No user found with No: ${formData.userNo}`);
          handleRefresh();
        }
      } else {
        toast.error(`No user found with No: ${formData.userNo}`);
        handleRefresh();
      }
    } catch (err: any) {
      
      if (err.response?.status === 404) {
        toast.error(`User No ${formData.userNo} not found`);
      } else if (err.response?.data?.message) {
        toast.error(err.response.data.message);
      } else {
        toast.error("Failed to load user data");
      }
      
      handleRefresh();
    }
  };

  const handleExit = () => {
    navigate("/");
  };
  const buttons = [
    {
      icon: <FiPlus />,
      label: "Add",
      onClick: () => {
        setActiveButton(0);
        handleAdd();
      },
      disabled: !rights?.canAdd,
      color: "text-yellow-600"
    },
    {
      icon: <FiSave />,
      label: "Save",
      onClick: () => {
        setActiveButton(1);
        handleSave();
      },
      disabled: !rights?.canAdd && !rights?.canEdit,
      color: "text-blue-800"
    },
    {
      icon: <FiRefreshCw />,
      label: "Refresh",
      onClick: () => {
        setActiveButton(2);
        handleRefresh();
      },
      disabled: false,
      color: "text-green-500"
    },
    {
      icon: <FiEdit />,
      label: "Edit",
      onClick: () => {
        setActiveButton(3);
        handleEdit();
      },
      disabled: !rights?.canEdit,
      color: "text-blue-800"
    },
    {
      icon: <FiTrash2 />,
      label: "Delete",
      onClick: () => setActiveButton(4),
      disabled: !rights?.canDelete,
      color: "text-red-500"
    },
    {
      icon: <FiXCircle />,
      label: "Exit",
      onClick: () => {
        setActiveButton(5);
        handleExit();
      },
      disabled: false,
      color: "text-gray-500"
    }
  ];

  return (
    <>
      <ToastContainer />
      <div className="m-auto">
        <Navbar title="Create User" />
        
        {/* Action Buttons */}
        <div className="m-auto pb-2 mt-4">
          <div className="flex flex-wrap sm:gap-1 justify-center">
            {buttons.map((button, index) => (
              <button
                key={button.label}
                className={getButtonClass(index)}
                onClick={button.onClick}
                disabled={button.disabled}
                title={button.disabled ? `You don't have permission to ${button.label}` : button.label}
              >
                <span className={button.disabled ? "text-gray-300" : getIconClass(index)}>
                  {button.icon}
                </span>
                <span className={button.disabled ? "text-gray-300" : ""}>{button.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="">
          <div className="rounded bg-[#facf89] w-[96%] md:w-[85%] xl:max-w-[75%] m-auto p-2 pt-2">
            {/* Form section */}
            <div className="bg-[#ffefd6] w-full shadow-md rounded p-4 mb-2">
              <div className="grid grid-cols-1 sm:grid-cols-1 lg:grid-cols-2 xl:grid-cols-2 2xl:grid-cols-2 gap-2">
                {/* User No */}
                <div className="flex sm:items-center space-y-1 sm:space-y-0 sm:space-x-2 flex-col sm:flex-row">
                  <label className="text-zinc-900 text-xs lg:text-sm 2xl:text-base md:font-medium min-w-[100px]">
                    User No:
                  </label>
                  <input
                    ref={userNoInputRef}
                    name="userNo"
                    className="flex-1 px-2 py-0.5 border border-customBlue rounded focus:outline-none focus:border-blue-500 focus:bg-gray-200"
                    type="text"
                    value={formData.userNo}
                    onChange={handleInputChange}
                    disabled={isDisabled}
                    onKeyDown={(e) => {
                      if (e.key == "Enter" || e.key == "Tab") {
                        handleGetUserData();
                      }
                    }}
                  />
                </div>

                {/* User Login ID */}
                <div className="flex sm:items-center space-y-1 sm:space-y-0 sm:space-x-2 flex-col sm:flex-row">
                  <label className="text-zinc-900 text-xs lg:text-sm 2xl:text-base md:font-medium min-w-[100px]">
                    User Login ID:
                  </label>
                  <input
                    name="userId"
                    className="flex-1 px-2 py-0.5 border border-customBlue rounded focus:outline-none focus:border-blue-500 focus:bg-gray-200"
                    type="text"
                    value={formData.userId}
                    onChange={handleInputChange}
                    disabled={!rights?.canAdd && !rights?.canEdit}
                  />
                </div>

                {/* Full Name */}
                <div className="flex sm:items-center space-y-1 sm:space-y-0 sm:space-x-2 flex-col sm:flex-row">
                  <label className="text-zinc-900 text-xs lg:text-sm 2xl:text-base md:font-medium min-w-[100px]">
                    Full Name:
                  </label>
                  <input
                    name="userName"
                    className="flex-1 px-2 py-0.5 border border-customBlue rounded focus:outline-none focus:border-blue-500 focus:bg-gray-200"
                    type="text"
                    value={formData.userName}
                    onChange={handleInputChange}
                    disabled={!rights?.canAdd && !rights?.canEdit}
                  />
                </div>

                {/* Password */}
                <div className="flex sm:items-center space-y-1 sm:space-y-0 sm:space-x-2 flex-col sm:flex-row">
                  <label className="text-zinc-900 text-xs lg:text-sm 2xl:text-base md:font-medium min-w-[100px]">
                    Password:
                  </label>
                  <input
                    name="userPassward"
                    className="flex-1 px-2 py-0.5 border border-customBlue rounded focus:outline-none focus:border-blue-500 focus:bg-gray-200"
                    type="password"
                    value={formData.userPassward}
                    onChange={handleInputChange}
                    disabled={!rights?.canAdd && !rights?.canEdit}
                  />
                </div>

                {/* User Type */}
                <div className="flex sm:items-center space-y-1 sm:space-y-0 sm:space-x-2 flex-col sm:flex-row">
                  <label className="text-zinc-900 text-xs lg:text-sm 2xl:text-base md:font-medium min-w-[100px]">
                    User Type:
                  </label>
                  <select
                    name="userLevel"
                    className="flex-1 px-2 py-0.5 border border-customBlue rounded focus:outline-none focus:border-blue-500 focus:bg-gray-200"
                    onChange={handleInputChange}
                    value={formData.userLevel}
                    disabled={!rights?.canAdd && !rights?.canEdit}
                  >
                    {storeState == "Edit" && isDisableUserLevel ? null : (
                      <option value="">Select Type</option>
                    )}
                    {userLevel.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Email */}
                <div className="flex sm:items-center space-y-1 sm:space-y-0 sm:space-x-2 flex-col sm:flex-row">
                  <label className="text-zinc-900 text-xs lg:text-sm 2xl:text-base md:font-medium min-w-[100px]">
                    Email:
                  </label>
                  <input
                    name="email"
                    className="flex-1 px-2 py-0.5 border border-customBlue rounded focus:outline-none focus:border-blue-500 focus:bg-gray-200"
                    type="text"
                    value={formData.email}
                    onChange={handleInputChange}
                    disabled={!rights?.canAdd && !rights?.canEdit}
                  />
                </div>

                {/* Designation */}
                <div className="flex sm:items-center space-y-1 sm:space-y-0 sm:space-x-2 flex-col sm:flex-row">
                  <label className="text-zinc-900 text-xs lg:text-sm 2xl:text-base md:font-medium min-w-[100px]">
                    Designation:
                  </label>
                  <select
                    name="designation"
                    value={formData.designation}
                    onChange={handleInputChange}
                    className="flex-1 px-2 py-0.5 border border-customBlue rounded focus:outline-none focus:border-blue-500 focus:bg-gray-200"
                    disabled={!rights?.canAdd && !rights?.canEdit}
                  >
                    <option value="">Select Designation</option>
                    {loadingDesignations ? (
                      <option value="" disabled>
                        Loading designations...
                      </option>
                    ) : designationList.length > 0 ? (
                      designationList.map((designationName) => (
                        <option key={designationName} value={designationName}>
                          {designationName}
                        </option>
                      ))
                    ) : (
                      <option value="" disabled>
                        No designations found
                      </option>
                    )}
                  </select>
                </div>

                {/* Manager Dropdown */}
                <div className="flex sm:items-center space-y-1 sm:space-y-0 sm:space-x-2 flex-col sm:flex-row">
                  <label className="text-zinc-900 text-xs lg:text-sm 2xl:text-base md:font-medium min-w-[100px]">
                    Manager:
                  </label>
                  <div className="flex-1 flex items-center space-x-2">
                    <select
                      name="manager"
                      value={formData.manager}
                      onChange={handleInputChange}
                      className="flex-1 px-2 py-0.5 border border-customBlue rounded focus:outline-none focus:border-blue-500 focus:bg-gray-200"
                      disabled={loadingManagers || formData.isManager || (!rights?.canAdd && !rights?.canEdit)}
                      required={!formData.isManager}
                    >
                      <option value="">Select Manager</option>
                      {loadingManagers ? (
                        <option value="" disabled>
                          Loading managers...
                        </option>
                      ) : managerList.length > 0 ? (
                        managerList.map((managerId) => (
                          <option key={managerId} value={managerId}>
                            {managerId}
                          </option>
                        ))
                      ) : (
                        <option value="" disabled>
                          No managers found
                        </option>
                      )}
                    </select>

                    <div className="flex items-center space-x-1 ml-2">
                      <label className="text-zinc-900 text-xs lg:text-sm 2xl:text-base md:font-medium whitespace-nowrap">
                        Is Manager:
                      </label>
                      <input
                        name="isManager"
                        className="h-5 w-5 text-customBlue focus:ring-customBlue border-gray-300 rounded"
                        type="checkbox"
                        checked={formData.isManager}
                        onChange={handleCheckboxChange}
                        disabled={!rights?.canAdd && !rights?.canEdit}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Images section */}
            <div className="bg-[#ffefd6] shadow-md rounded p-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Profile Picture */}
                <div className="flex flex-col items-center">
                  <div className="sm:w-[265px] sm:h-[250px] w-full h-[250px] rounded border border-orange-300 bg-white mb-4 flex items-center justify-center overflow-hidden">
                    {selectedImage ? (
                      <img
                        src={selectedImage}
                        alt="Selected image"
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <div className="text-center text-gray-500">
                        <FiImage className="mx-auto text-4xl mb-2" />
                        <p>No image selected</p>
                      </div>
                    )}
                  </div>
                  <input
                    type="file"
                    ref={fileInputRef}
                    className="hidden"
                    accept="image/*"
                    onChange={handleFileChange}
                    disabled={!rights?.canAdd && !rights?.canEdit}
                  />
                  <button
                    onClick={handleImageSelect}
                    disabled={!rights?.canAdd && !rights?.canEdit}
                    className={`py-1 w-[110px] text-sm 2xl:text-base rounded lg:font-medium shadow-md 
                      ${(!rights?.canAdd && !rights?.canEdit)
                        ? "opacity-50 cursor-not-allowed bg-gray-200 text-gray-500"
                        : "hover:bg-[#f9a51a] text-zinc-900 hover:text-white bg-white active:shadow-inner transform active:translate-y-0.5"
                      }`}
                  >
                    Select Picture
                  </button>
                </div>

                {/* Signature Image */}
                <div className="flex flex-col items-center">
                  <div className="sm:w-[265px] sm:h-[250px] w-full h-[200px] rounded border border-orange-300 bg-white mb-4 flex items-center justify-center overflow-hidden">
                    {selectedImage1 ? (
                      <img
                        src={selectedImage1}
                        alt="Selected image"
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <div className="text-center text-gray-500">
                        <FiImage className="mx-auto text-4xl mb-2" />
                        <p>No image selected</p>
                      </div>
                    )}
                  </div>
                  <input
                    type="file"
                    ref={fileInputRef1}
                    className="hidden"
                    accept="image/*"
                    onChange={handleFileChange1}
                    disabled={!rights?.canAdd && !rights?.canEdit}
                  />
                  <button
                    onClick={handleImageSelect1}
                    disabled={!rights?.canAdd && !rights?.canEdit}
                    className={`py-1 w-[110px] text-sm 2xl:text-base rounded lg:font-medium shadow-md 
                      ${(!rights?.canAdd && !rights?.canEdit)
                        ? "opacity-50 cursor-not-allowed bg-gray-200 text-gray-500"
                        : "hover:bg-[#f9a51a] text-zinc-900 hover:text-white bg-white active:shadow-inner transform active:translate-y-0.5"
                      }`}
                  >
                    Signature
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default DefineUser;