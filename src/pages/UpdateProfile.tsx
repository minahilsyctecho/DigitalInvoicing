// import React, { useRef, useState, useEffect } from "react";
// import config from "../config";
// import axios from "axios";
// import { ToastContainer, toast } from "react-toastify";
// import "react-toastify/dist/ReactToastify.css";
// import imageCompression from "browser-image-compression";
// import { FiImage } from "react-icons/fi";
// import { getUserStatus } from "../userUtils";
// import { useNavigate } from "react-router-dom";
// import Navbar from "@/components/Navbar";

// interface UserSoftware {
//   userNo: number;
//   site: string;
//   softwareName: string;
//   serialNo: number;
// }

// interface SoftwareItem {
//   softwareNo: number;
//   site: string;
//   softwareName: string;
// }
// const UpdateProfile: React.FC = () => {
//   const navigate = useNavigate();
//   const [newPassword, setNewPassword] = useState<string>("");
//   const [confirmPassword, setConfirmPassword] = useState<string>("");
//   // const [selectedSoftware, setSelectedSoftware] = useState<string>("");
//   const [selectedImage, setSelectedImage] = useState<string | null>(null);
//   const fileInputRef = useRef<HTMLInputElement>(null);
//   const [selectedSoftwares, setSelectedSoftwares] = useState<string[]>([""]);

//   const [softwareNames, setSoftwareNames] = useState<
//     { softwareNo: number; site: string; softwareName: string }[]
//   >([]);
//   const [formData, setFormData] = useState({
//     userNo: 0,
//     site: "",
//     userId: "",
//     userName: "",
//     userPassward: "",
//     userLevel: "",
//     userPicture: "",
//     existingPassword: "",
//     existPassword: "",
//     enterBy: "",
//     enteryTime: null,
//     editBy: "",
//     editTime: null,
//   });

//   const [formDataUserSoftwares, setFormDataUserSoftwares] = useState<
//     UserSoftware[]
//   >([
//     {
//       userNo: 0,
//       site: "",
//       softwareName: "",
//       serialNo: 0,
//     },
//   ]);

//   useEffect(() => {
//     handleGetUserData();
//     handleGetSoftwares();
//   }, []);

//   const handleGetSoftwares = async () => {
//     getUserStatus("Login");
//     try {
//       const URL = `${config.baseURL}Login/GetSoftwaresList`;
//       const response = await axios.get(URL);
//       if (response.status == 200) {
//         setSoftwareNames(response.data);
//         console.log("SoftwareList", response.data);
//       }
//     } catch (err) {
//       console.log("Error in handleGetSoftwares :", err);
//     }
//   };
//   const handleGetUserData = async () => {
//     getUserStatus("Login");
//     try {
//       const URL = `${config.baseURL}Login/GetSessionsUserData`;
//       const response = await axios.get(URL);
//       if (response.status == 200) {
//         const user = response.data;
//         setFormData((prevState) => ({
//           ...prevState,
//           userNo: user._userNo,
//           userName: user._userName,
//           userId: user._userId,
//           userPicture: `data:image/png;base64,${user._userPicture}`,
//           existingPassword: user._deccryptPass,
//         }));
//         setSelectedImage(`data:image/png;base64,${user._userPicture}`);

//         const softwareList: SoftwareItem[] = user._softwares.map(
//           (item: { serialNo: any; site: any; softwareName: any }) => ({
//             softwareNo: item.serialNo,
//             site: item.site,
//             softwareName: item.softwareName,
//           })
//         );

//         const uniqueSoftwareList: SoftwareItem[] = Array.from(
//           new Map(
//             softwareList.map((item) => [item.softwareName, item])
//           ).values()
//         );

//         // setSoftwareNames(uniqueSoftwareList);
//         // console.log(uniqueSoftwareList);

//         setSelectedSoftwares(
//           uniqueSoftwareList.map((item) => item.softwareName)
//         );
//       }
//     } catch (err) {
//       console.log("Error in handleGetUserData :", err);
//     }
//   };

//   useEffect(() => {
//     console.log("selectedSoftwares", selectedSoftwares);

//     const validSoftwares = selectedSoftwares.filter(
//       (software) => software !== ""
//     );

//     const updatedUserSoftwares = validSoftwares.map((softwareName) => ({
//       userNo: formData.userNo,
//       site: "",
//       softwareName: softwareName,
//       serialNo: 0,
//     }));

//     if (updatedUserSoftwares.length === 0) {
//       updatedUserSoftwares.push({
//         userNo: 0,
//         site: "",
//         softwareName: "",
//         serialNo: 0,
//       });
//     }

//     setFormDataUserSoftwares(updatedUserSoftwares);
//     console.log(formDataUserSoftwares);
//   }, [selectedSoftwares]);

//   const handleImageSelect = () => {
//     fileInputRef.current?.click();
//   };

//   const handleFileChange = async (event: any) => {
//     const file = event.target.files?.[0];
//     if (!file) return;

//     try {
//       const options = {
//         maxSizeMB: 0.3,
//         maxWidthOrHeight: 800,
//         useWebWorker: true,
//       };

//       const compressedFile = await imageCompression(file, options);

//       const reader = new FileReader();
//       reader.onloadend = (e) => {
//         const imageData = reader.result;
//         if (typeof imageData === "string") {
//           const cleanedImageData = imageData.replace(
//             /^data:image\/[a-zA-Z]+;base64,/,
//             ""
//           );
//           setSelectedImage(e.target?.result as string);
//           setFormData((prevState) => ({
//             ...prevState,
//             userPicture: cleanedImageData,
//           }));
//         }
//       };

//       reader.readAsDataURL(compressedFile);
//     } catch (error) {
//       console.error("Error compressing image:", error);
//     }
//   };


//   const handleInputChange = (e: any) => {
//     const { name, value } = e.target;

//     setFormData((prevState) => ({
//       ...prevState,
//       [name]: value,
//     }));
//   };

//   const handleSave = async () => {
//     getUserStatus("Login");
//     if (formData.existPassword != formData.existingPassword) {
//       toast.error("Incorrect existing password!");
//       return;
//     }
//     if (newPassword != confirmPassword) {
//       toast.error("Passwords do not match!");
//       return;
//     }

//     formData.userPicture = formData.userPicture.replace(
//       /^data:image\/[a-zA-Z]+;base64,/,
//       ""
//     );
//     const updatedFormData = {
//       ...formData,
//       userPassward: newPassword,
//     };

//     console.log("FormData", updatedFormData);
//     try {
//       const URL = `${config.baseURL}Login/SaveUser`;
//       const response = await axios.post(URL, updatedFormData);
//       if (response.status == 200) {
//         setFormData({
//           userNo: 0,
//           site: "",
//           userId: "",
//           userName: "",
//           userPassward: "",
//           userLevel: "",
//           userPicture: "",
//           existingPassword: "",
//           existPassword: "",
//           enterBy: "",
//           enteryTime: null,
//           editBy: "",
//           editTime: null,
//         });
//         setFormDataUserSoftwares([
//           {
//             userNo: 0,
//             site: "",
//             softwareName: "",
//             serialNo: 0,
//           },
//         ]);

//         setSelectedSoftwares([""]);
//         setSelectedImage(null);
//         setNewPassword("");
//         setConfirmPassword("");

//         console.log("User Edited Successfully");
//         toast.success("User Edited Successfully");
//       }
//     } catch (err) {
//       console.log("Error in Handle save", err);
//     }
//   };

//   useEffect(() => {
//     console.log("FormData", formData);
//   }, [formData]);

//   return (
//     <>
//       <ToastContainer />
//       <div className="m-auto">
//        <Navbar title="Update Profile" />
//         <div className="p-5">
//           <div className="border border-customBlue rounded bg-[#facf89] xl:max-w-[70%] m-auto p-8">
//             <div className="flex xl:flex-row flex-col gap-4">
//               <div className="xl:w-[60%] border border-customBlue bg-[#ffefd6] rounded p-4">
//                 <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-2 2xl:grid-cols-3 gap-3">
//                   <div className="col-span-1 flex items-center UpdPro:flex-col UpdPro:items-start">
//                     <label className="text-zinc-900 text-xs lg:text-sm 2xl:text-base md:font-medium UpdPro:w-auto w-[35%]">
//                       User No:
//                     </label>
//                     <input
//                       name="userNo"
//                       className="UpdPro:w-full flex-grow lg:px-2 px-1 2xl:p-1 border border-customBlue rounded focus:outline-none active:border-blue-500 focus:bg-gray-200 w-3/4"
//                       type="text"
//                       value={formData.userNo}
//                       disabled={true}
//                     />
//                   </div>
//                   <div className="col-span-1 flex items-center UpdPro:flex-col UpdPro:items-start">
//                     <label className="text-zinc-900 text-xs lg:text-sm 2xl:text-base md:font-medium UpdPro:w-auto w-[35%]">
//                       User ID:
//                     </label>
//                     <input
//                       name="userId"
//                       className="UpdPro:w-full flex-grow lg:px-2 px-1 2xl:p-1 border border-customBlue rounded focus:outline-none active:border-blue-500 focus:bg-gray-200 w-3/4"
//                       type="text"
//                       value={formData.userId}
//                       disabled={true}
//                     />
//                   </div>
//                   <div className="col-span-1 flex items-center UpdPro:flex-col UpdPro:items-start">
//                     <label className="text-zinc-900 text-xs lg:text-sm 2xl:text-base md:font-medium UpdPro:w-auto w-[35%]">
//                       Full Name:
//                     </label>
//                     <input
//                       name="userName"
//                       className="UpdPro:w-full flex-grow lg:px-2 px-1 2xl:p-1 border border-customBlue rounded focus:outline-none active:border-blue-500 focus:bg-gray-200 w-3/4"
//                       type="text"
//                       value={formData.userName}
//                       readOnly={true}
//                       // onChange={handleInputChange}
//                     />
//                   </div>
//                   <div className="col-span-1 flex items-center UpdPro:flex-col UpdPro:items-start">
//                     <label className="text-zinc-900 text-xs lg:text-sm 2xl:text-base md:font-medium UpdPro:w-auto w-[35%]">
//                       Existing Pass:
//                     </label>
//                     <input
//                       name="existPassword"
//                       className="UpdPro:w-full flex-grow lg:px-2 px-1 2xl:p-1 border border-customBlue rounded focus:outline-none active:border-blue-500 focus:bg-gray-200 w-3/4"
//                       type="password"
//                       value={formData.existPassword}
//                       onChange={handleInputChange}
//                     />
//                   </div>
//                   <div className="col-span-1 flex items-center UpdPro:flex-col UpdPro:items-start">
//                     <label className="text-zinc-900 text-xs lg:text-sm 2xl:text-base md:font-medium UpdPro:w-auto w-[35%]">
//                       New Password:
//                     </label>
//                     <input
//                       name="newPassword"
//                       className="UpdPro:w-full flex-grow lg:px-2 px-1 2xl:p-1 border border-customBlue rounded focus:outline-none active:border-blue-500 focus:bg-gray-200 w-3/4"
//                       type="password"
//                       value={newPassword}
//                       onChange={(e) => setNewPassword(e.target.value)}
//                     />
//                   </div>
//                   <div className="col-span-1 flex items-center UpdPro:flex-col UpdPro:items-start">
//                     <label className="text-zinc-900 text-xs lg:text-sm 2xl:text-base md:font-medium UpdPro:w-auto w-[35%]">
//                       Confirm Pass:
//                     </label>
//                     <input
//                       name="confirmPassword"
//                       className="UpdPro:w-full flex-grow lg:px-2 px-1 2xl:p-1 border border-customBlue rounded focus:outline-none active:border-blue-500 focus:bg-gray-200 w-3/4"
//                       type="password"
//                       value={confirmPassword}
//                       onChange={(e) => setConfirmPassword(e.target.value)}
//                     />
//                   </div>
//                 </div>
              
//                 <div className="flex justify-end mt-5 gap-3">
//                   <button
//                     onClick={handleSave}
//                     className="py-1 w-[100px] text-sm 2xl:text-base border border-customBlue rounded lg:font-medium shadow-md hover:bg-blue-800 text-zinc-900 hover:text-white bg-white active:shadow-inner transform active:translate-y-0.5"
//                   >
//                     Update
//                   </button>
//                   <button
//                     onClick={() => {
//                       navigate("/");
//                     }}
//                     className="py-1 w-[100px] text-sm 2xl:text-base border border-customBlue rounded lg:font-medium shadow-md hover:bg-blue-800 text-zinc-900 hover:text-white bg-white active:shadow-inner transform active:translate-y-0.5"
//                   >
//                     Exit
//                   </button>
//                 </div>
//               </div>
//               <div className="xl:w-[40%] border border-customBlue bg-[#ffefd6] rounded p-4">
//                 <div className="flex flex-col items-center">
//                   <div className="sm:w-[350px] sm:h-[315px] w-[250px] h-[250px] rounded border border-customBlue bg-white mb-4 flex items-center justify-center overflow-hidden">
//                     {selectedImage ? (
//                       <img
//                         src={selectedImage}
//                         alt="Selected image"
//                         className="w-full h-full object-contain"
//                       />
//                     ) : (
//                       <div className="text-center text-gray-500">
//                         <FiImage className="mx-auto text-4xl mb-2" />
//                         <p>No image selected</p>
//                       </div>
//                     )}
//                   </div>
//                   <input
//                     type="file"
//                     ref={fileInputRef}
//                     className="hidden"
//                     accept="image/*"
//                     onChange={handleFileChange}
//                   />
//                   <button
//                     onClick={handleImageSelect}
//                     className="py-1 w-[110px] text-sm 2xl:text-base border border-customBlue rounded lg:font-medium shadow-md hover:bg-[#f9a51a] text-zinc-900 hover:text-white bg-white active:shadow-inner transform active:translate-y-0.5"
//                   >
//                     Select Picture
//                   </button>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </>
//   );
// };

// export default UpdateProfile;



import React, { useRef, useState, useEffect } from "react";
import config from "../config";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import imageCompression from "browser-image-compression";
import { FiImage } from "react-icons/fi";
import { getUserStatus } from "../userUtils";
import { useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import UseMenuRights from "@/UserRights/UseMenuRights";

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

const UpdateProfile: React.FC = () => {
  const navigate = useNavigate();
  const [newPassword, setNewPassword] = useState<string>("");
  const [confirmPassword, setConfirmPassword] = useState<string>("");
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedSoftwares, setSelectedSoftwares] = useState<string[]>([""]);

  // Rights management states
  const { rights, isLoading: rightsLoading, refetch } = UseMenuRights("Update Profile");
  const [hasCheckedPermission, setHasCheckedPermission] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  const [softwareNames, setSoftwareNames] = useState<
    { softwareNo: number; site: string; softwareName: string }[]
  >([]);
  
  const [formData, setFormData] = useState({
    userNo: 0,
    site: "",
    userId: "",
    userName: "",
    userPassward: "",
    userLevel: "",
    userPicture: "",
    existingPassword: "",
    existPassword: "",
    enterBy: "",
    enteryTime: null,
    editBy: "",
    editTime: null,
  });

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

  // // Check permission with retry mechanism
  // useEffect(() => {
  //   let timeoutId: NodeJS.Timeout;
  //   let retryTimeoutId: NodeJS.Timeout;

  //   const checkPermission = () => {
  //     if (!rightsLoading) {
  //       if (rights && rights.visibility === true) {
  //         console.log("Permission granted for Update Profile");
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
    // Only load data if user has permission
    if (hasCheckedPermission && rights?.visibility) {
      handleGetUserData();
      handleGetSoftwares();
    }
  }, [hasCheckedPermission, rights]);

  const handleGetSoftwares = async () => {
    if (!rights?.visibility) return;
    
    getUserStatus("Login");
    try {
      const URL = `${config.baseURL}Login/GetSoftwaresList`;
      const response = await axios.get(URL);
      if (response.status == 200) {
        setSoftwareNames(response.data);
        console.log("SoftwareList", response.data);
      }
    } catch (err) {
      console.log("Error in handleGetSoftwares :", err);
    }
  };

  const handleGetUserData = async () => {
    if (!rights?.visibility) return;
    
    getUserStatus("Login");
    try {
      const URL = `${config.baseURL}Login/GetSessionsUserData`;
      const response = await axios.get(URL);
      if (response.status == 200) {
        const user = response.data;
        setFormData((prevState) => ({
          ...prevState,
          userNo: user._userNo,
          userName: user._userName,
          userId: user._userId,
          userPicture: `data:image/png;base64,${user._userPicture}`,
          existingPassword: user._deccryptPass,
        }));
        setSelectedImage(`data:image/png;base64,${user._userPicture}`);

        const softwareList: SoftwareItem[] = user._softwares.map(
          (item: { serialNo: any; site: any; softwareName: any }) => ({
            softwareNo: item.serialNo,
            site: item.site,
            softwareName: item.softwareName,
          })
        );

        const uniqueSoftwareList: SoftwareItem[] = Array.from(
          new Map(
            softwareList.map((item) => [item.softwareName, item])
          ).values()
        );

        setSelectedSoftwares(
          uniqueSoftwareList.map((item) => item.softwareName)
        );
      }
    } catch (err) {
      console.log("Error in handleGetUserData :", err);
    }
  };

  useEffect(() => {
    console.log("selectedSoftwares", selectedSoftwares);

    const validSoftwares = selectedSoftwares.filter(
      (software) => software !== ""
    );

    const updatedUserSoftwares = validSoftwares.map((softwareName) => ({
      userNo: formData.userNo,
      site: "",
      softwareName: softwareName,
      serialNo: 0,
    }));

    if (updatedUserSoftwares.length === 0) {
      updatedUserSoftwares.push({
        userNo: 0,
        site: "",
        softwareName: "",
        serialNo: 0,
      });
    }

    setFormDataUserSoftwares(updatedUserSoftwares);
    console.log(formDataUserSoftwares);
  }, [selectedSoftwares]);

  const handleImageSelect = () => {
    if (!rights?.canEdit) {
      toast.error("You don't have permission to change picture");
      return;
    }
    fileInputRef.current?.click();
  };

  const handleFileChange = async (event: any) => {
    if (!rights?.canEdit) {
      toast.error("You don't have permission to change picture");
      return;
    }

    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const options = {
        maxSizeMB: 0.3,
        maxWidthOrHeight: 800,
        useWebWorker: true,
      };

      const compressedFile = await imageCompression(file, options);

      const reader = new FileReader();
      reader.onloadend = (e) => {
        const imageData = reader.result;
        if (typeof imageData === "string") {
          const cleanedImageData = imageData.replace(
            /^data:image\/[a-zA-Z]+;base64,/,
            ""
          );
          setSelectedImage(e.target?.result as string);
          setFormData((prevState) => ({
            ...prevState,
            userPicture: cleanedImageData,
          }));
        }
      };

      reader.readAsDataURL(compressedFile);
    } catch (error) {
      console.error("Error compressing image:", error);
    }
  };

  const handleInputChange = (e: any) => {
    if (!rights?.canEdit) {
      toast.error("You don't have permission to edit");
      return;
    }
    
    const { name, value } = e.target;
    setFormData((prevState) => ({
      ...prevState,
      [name]: value,
    }));
  };

  const handleSave = async () => {
    if (!rights?.canEdit) {
      toast.error("You don't have permission to update profile");
      return;
    }

    getUserStatus("Login");
    
    if (formData.existPassword != formData.existingPassword) {
      toast.error("Incorrect existing password!");
      return;
    }
    
    if (newPassword != confirmPassword) {
      toast.error("Passwords do not match!");
      return;
    }

    // Show loading toast
    const loadingToast = toast.loading("Updating profile...");

    formData.userPicture = formData.userPicture.replace(
      /^data:image\/[a-zA-Z]+;base64,/,
      ""
    );
    
    const updatedFormData = {
      ...formData,
      userPassward: newPassword,
    };

    console.log("FormData", updatedFormData);
    
    try {
      const URL = `${config.baseURL}Login/SaveUser`;
      const response = await axios.post(URL, updatedFormData);
      
      toast.dismiss(loadingToast);
      
      if (response.status == 200) {
        setFormData({
          userNo: 0,
          site: "",
          userId: "",
          userName: "",
          userPassward: "",
          userLevel: "",
          userPicture: "",
          existingPassword: "",
          existPassword: "",
          enterBy: "",
          enteryTime: null,
          editBy: "",
          editTime: null,
        });
        setFormDataUserSoftwares([
          {
            userNo: 0,
            site: "",
            softwareName: "",
            serialNo: 0,
          },
        ]);

        setSelectedSoftwares([""]);
        setSelectedImage(null);
        setNewPassword("");
        setConfirmPassword("");

        console.log("User Edited Successfully");
        toast.success("Profile Updated Successfully");
        
        // Reload user data after successful update
        setTimeout(() => {
          handleGetUserData();
        }, 1000);
      }
    } catch (err: any) {
      toast.dismiss(loadingToast);
      console.log("Error in Handle save", err);
      toast.error(err.response?.data?.message || "Failed to update profile");
    }
  };

  useEffect(() => {
    console.log("FormData", formData);
  }, [formData]);

  // Show loading state while checking permissions
  if (rightsLoading || !hasCheckedPermission) {
    return (
      <>
        <Navbar title="Update Profile" />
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
      <div className="m-auto">
        <Navbar title="Update Profile" />
        <div className="p-5">
          <div className="border border-customBlue rounded bg-[#facf89] xl:max-w-[70%] m-auto p-8">
            <div className="flex xl:flex-row flex-col gap-4">
              <div className="xl:w-[60%] border border-customBlue bg-[#ffefd6] rounded p-4">
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-2 2xl:grid-cols-3 gap-3">
                  <div className="col-span-1 flex items-center UpdPro:flex-col UpdPro:items-start">
                    <label className="text-zinc-900 text-xs lg:text-sm 2xl:text-base md:font-medium UpdPro:w-auto w-[35%]">
                      User No:
                    </label>
                    <input
                      name="userNo"
                      className="UpdPro:w-full flex-grow lg:px-2 px-1 2xl:p-1 border border-customBlue rounded focus:outline-none active:border-blue-500 focus:bg-gray-200 w-3/4"
                      type="text"
                      value={formData.userNo}
                      disabled={true}
                    />
                  </div>
                  
                  <div className="col-span-1 flex items-center UpdPro:flex-col UpdPro:items-start">
                    <label className="text-zinc-900 text-xs lg:text-sm 2xl:text-base md:font-medium UpdPro:w-auto w-[35%]">
                      User ID:
                    </label>
                    <input
                      name="userId"
                      className="UpdPro:w-full flex-grow lg:px-2 px-1 2xl:p-1 border border-customBlue rounded focus:outline-none active:border-blue-500 focus:bg-gray-200 w-3/4"
                      type="text"
                      value={formData.userId}
                      disabled={true}
                    />
                  </div>
                  
                  <div className="col-span-1 flex items-center UpdPro:flex-col UpdPro:items-start">
                    <label className="text-zinc-900 text-xs lg:text-sm 2xl:text-base md:font-medium UpdPro:w-auto w-[35%]">
                      Full Name:
                    </label>
                    <input
                      name="userName"
                      className="UpdPro:w-full flex-grow lg:px-2 px-1 2xl:p-1 border border-customBlue rounded focus:outline-none active:border-blue-500 focus:bg-gray-200 w-3/4"
                      type="text"
                      value={formData.userName}
                      readOnly={true}
                      disabled={!rights?.canEdit}
                    />
                  </div>
                  
                  <div className="col-span-1 flex items-center UpdPro:flex-col UpdPro:items-start">
                    <label className="text-zinc-900 text-xs lg:text-sm 2xl:text-base md:font-medium UpdPro:w-auto w-[35%]">
                      Existing Pass:
                    </label>
                    <input
                      name="existPassword"
                      className="UpdPro:w-full flex-grow lg:px-2 px-1 2xl:p-1 border border-customBlue rounded focus:outline-none active:border-blue-500 focus:bg-gray-200 w-3/4"
                      type="password"
                      value={formData.existPassword}
                      onChange={handleInputChange}
                      disabled={!rights?.canEdit}
                     // placeholder={!rights?.canEdit ? "No permission to edit" : ""}
                    />
                  </div>
                  
                  <div className="col-span-1 flex items-center UpdPro:flex-col UpdPro:items-start">
                    <label className="text-zinc-900 text-xs lg:text-sm 2xl:text-base md:font-medium UpdPro:w-auto w-[35%]">
                      New Password:
                    </label>
                    <input
                      name="newPassword"
                      className="UpdPro:w-full flex-grow lg:px-2 px-1 2xl:p-1 border border-customBlue rounded focus:outline-none active:border-blue-500 focus:bg-gray-200 w-3/4"
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      disabled={!rights?.canEdit}
                      // placeholder={!rights?.canEdit ? "No permission to edit" : ""}
                    />
                  </div>
                  
                  <div className="col-span-1 flex items-center UpdPro:flex-col UpdPro:items-start">
                    <label className="text-zinc-900 text-xs lg:text-sm 2xl:text-base md:font-medium UpdPro:w-auto w-[35%]">
                      Confirm Pass:
                    </label>
                    <input
                      name="confirmPassword"
                      className="UpdPro:w-full flex-grow lg:px-2 px-1 2xl:p-1 border border-customBlue rounded focus:outline-none active:border-blue-500 focus:bg-gray-200 w-3/4"
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      disabled={!rights?.canEdit}
                      // placeholder={!rights?.canEdit ? "No permission to edit" : ""}
                    />
                  </div>
                </div>
              
                <div className="flex justify-end mt-5 gap-3">
                  <button
                    onClick={handleSave}
                    disabled={!rights?.canEdit}
                    className={`py-1 w-[100px] text-sm 2xl:text-base border border-customBlue rounded lg:font-medium shadow-md 
                      ${!rights?.canEdit 
                        ? 'opacity-50 cursor-not-allowed bg-gray-100 text-gray-500' 
                        : 'hover:bg-blue-800 text-zinc-900 hover:text-white bg-white active:shadow-inner transform active:translate-y-0.5'
                      }`}
                    title={!rights?.canEdit ? "You don't have permission to update" : "Update Profile"}
                  >
                    Update
                  </button>
                  
                  <button
                    onClick={() => {
                      navigate("/");
                    }}
                    className="py-1 w-[100px] text-sm 2xl:text-base border border-customBlue rounded lg:font-medium shadow-md hover:bg-blue-800 text-zinc-900 hover:text-white bg-white active:shadow-inner transform active:translate-y-0.5"
                  >
                    Exit
                  </button>
                </div>
              </div>
              
              <div className="xl:w-[40%] border border-customBlue bg-[#ffefd6] rounded p-4">
                <div className="flex flex-col items-center">
                  <div className="sm:w-[350px] sm:h-[315px] w-[200px] h-[200px] rounded border border-customBlue bg-white mb-4 flex items-center justify-center overflow-hidden">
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
                    disabled={!rights?.canEdit}
                  />
                  
                  <button
                    onClick={handleImageSelect}
                    disabled={!rights?.canEdit}
                    className={`py-1 w-[110px] text-sm 2xl:text-base border border-customBlue rounded lg:font-medium shadow-md 
                      ${!rights?.canEdit 
                        ? 'opacity-50 cursor-not-allowed bg-gray-100 text-gray-500' 
                        : 'hover:bg-[#f9a51a] text-zinc-900 hover:text-white bg-white active:shadow-inner transform active:translate-y-0.5'
                      }`}
                    title={!rights?.canEdit ? "You don't have permission to change picture" : "Select Picture"}
                  >
                    Select Picture
                  </button>
                  
                  {!rights?.canEdit && (
                    <p className="text-xs text-gray-500 mt-2">
                      View-only mode. Contact admin for edit permissions.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    
    </>
  );
};

export default UpdateProfile;