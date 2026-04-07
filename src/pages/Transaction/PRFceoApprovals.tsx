import React, { useState, useEffect, useRef } from "react";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { FiEdit, FiSave, FiPlus, FiRefreshCw, FiSearch } from "react-icons/fi";
import config from "../../config";
import { getUserStatus } from "../../userUtils";
import DatePicker from "react-datepicker";
import { toast } from "react-toastify";
import Navbar from "@/components/Navbar";
import UseMenuRights from "@/UserRights/UseMenuRights";


interface UserData {
  UserName: string;
  UserId: string;
  Designation: string;
  UserLevel: string;
  Manager: string;
  [key: string]: any;
}

interface Campus {
  id: number;
  name: string;
}

interface TableRow {
  id: number;
  description: string;
  brand: string;
  model: string;
  qty: string;
  date: string;
  supplier: string;
  unitPrize: string;
  totalPrize: string;
}

interface TableRow2 {
  id: number;
  prfNo: number;      
  prfDate: string;    
  campus: string;     
  approvalStatus?: string; 
  CeoApproval?: string;
}

interface ApprovalRow {
  id: number;
  name: string;
  designation: string;
  signature: string;
}

const PRFceoApprovals: React.FC = () => {
  const addButtonRef = useRef<HTMLButtonElement>(null);
  const editButtonRef = useRef<HTMLButtonElement>(null);
  const saveButtonRef = useRef<HTMLButtonElement>(null);
  const refreshButtonRef = useRef<HTMLButtonElement>(null);
  const [storeState, setStoreState] = useState<string>("");
  const [cityID, setCityID] = useState<number | null>(null);
  const cityIdInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState<UserData | null>(null);
  const [prfSearchNo, setPrfSearchNo] = useState<string>(""); 
  const [campuses, setCampuses] = useState<Campus[]>([]);
  const [showApproveConfirmation, setShowApproveConfirmation] = useState<boolean>(false);
const [approvedPrfNo, setApprovedPrfNo] = useState<number | null>(null);
  const { rights, isLoading: rightsLoading, refetch } = UseMenuRights("PRF CEO Approval");
  const [hasCheckedPermission, setHasCheckedPermission] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  const [formData, setFormData] = useState({
    prfdate: null as Date | null,
    location: "",
    paymentType: "",
    PrfType:"",
    prfNo: 0,
    requiredByDate: null as Date | null,
  });
  const [isDisabled, setIsDisabled] = useState<boolean>(true);

  // Table state
  const [rows, setRows] = useState<TableRow[]>([
    {
      id: 1,
      description: "",
      brand: "",
      model: "",
      qty: "",
      date: "",
      supplier: "",
      unitPrize: "",
      totalPrize: "",
    },
  ]);

  // Format dates nicely
  const formatDisplayDate = (dateString: string) => {
    if (!dateString) return "";
    
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return dateString;
      
      const day = String(date.getDate()).padStart(2, '0');
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const year = date.getFullYear();
      
      return `${day}/${month}/${year}`;
    } catch (error) {
      return dateString;
    }
  };

  const [nextId, setNextId] = useState<number>(2);
  const [table2Rows, setTable2Rows] = useState<TableRow2[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [nextId2, setNextId2] = useState<number>(2);
  const inputRefs = useRef<Record<string, HTMLInputElement>>({});

  // Approval table state
  const [approvalRows, setApprovalRows] = useState<ApprovalRow[]>([
    { id: 1, name: "", designation: "", signature: "" },
    { id: 2, name: "", designation: "", signature: "" },
    { id: 3, name: "", designation: "", signature: "" },
  ]);

  // Form state for the header
  const [headerData, setHeaderData] = useState({
    prfDate: new Date().toISOString().split("T")[0],
    location: "",
    PrfType:"",
    paymentType: "",
    creditDays:"",
    prfNo: "",
  });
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
    let isMounted = true;
    
    const initializeData = async () => {
      setStoreState("Add");
      await fetchCampuses();
      await loadCurrentUser();
      if (isMounted) {
        await fetchPRFSummary();
      }
    };
    
    initializeData();
    
    return () => {
      isMounted = false;
    };
  }, []);

  const fetchPRFSummary = async () => {
  let isActive = true;
  
  setIsLoading(true);
  try {
    const URL = `${config.baseURL}PRF/GetAllPRFsCeo`;
    const response = await axios.get(URL);
    
    if (isActive) {
      const prfData = response.data.map((item: any, index: number) => ({
        id: index + 1,
        prfNo: item.prfNo || item.PRFNo || 0,
        prfDate: item.prfDate || item.PRFDate || item.PRFdate || "",
        campus: item.campus || item.Campus || item.location || "",
        approvalStatus: item.approvalStatus || item.ApprovalStatus || "Pending",
        ceoApproval: item.ceoApproval || item.ceoApproval || "Pending",
      }));
      
      setTable2Rows(prfData);
      setIsLoading(false);
    }
  } catch (error: any) {
    console.error("Error fetching PRF summary:", error);
    if (isActive) {
      toast.error(`Failed to load PRF summary: ${error.response?.data || error.message}`);
      setIsLoading(false);
      setTable2Rows([]);
    }
  }
  return () => {
    isActive = false;
  };
};

  const fetchCampuses = async () => {
    try {
      const response = await axios.get(
        `${config.baseURL}Login/GetAllCampusNames`,
      );

      let campusNames: string[] = [];

      if (Array.isArray(response.data)) {
        campusNames = response.data;
      } else if (response.data && typeof response.data === "object") {
        campusNames =
          response.data.data ||
          response.data ||
          response.data ||
          Object.values(response.data);
      }

      campusNames = campusNames
        .filter((name) => name != null && name !== "")
        .map((name) => String(name).trim());
      const campusArray = campusNames.map(
        (campusName: string, index: number) => ({
          id: index + 1,
          name: campusName,
        }),
      );

      setCampuses(campusArray);
    } catch (error) {
    }
  };
  
  const getMaxPRFNo = async () => {
    getUserStatus("Login");
    try {
      const URL = `${config.baseURL}PRF/GetMaxPrfNo`;
      const response = await axios.get(URL);
      const newPRFNo = response.data;
      setFormData((prevState) => ({
        ...prevState,
        prfNo: newPRFNo,
      }));
      setHeaderData((prev) => ({
        ...prev,
        prfNo: newPRFNo.toString(),
      }));
    } catch (err) {
      const defaultPRFNo = 1000;
      setFormData((prevState) => ({
        ...prevState,
        prfNo: defaultPRFNo,
      }));
      setHeaderData((prev) => ({
        ...prev,
        prfNo: defaultPRFNo.toString(),
      }));
    }
  };

  const loadCurrentUser = async () => {
    try {
      const userResponse = await getUserStatus("Login");
      
      if (userResponse) {
        let userData: UserData;
        
        if (userResponse.data) {
          userData = {
            UserName: userResponse.data.UserName || "",
            UserId: userResponse.data.UserId || "",
            Designation: userResponse.data.Designation || "",
            UserLevel: userResponse.data.UserLevel || "",
            Manager: userResponse.data.Manager || "",
          };
        } else {
          userData = {
            UserName: userResponse.UserName || "",
            UserId: userResponse.UserId || "",
            Designation: userResponse.Designation || "",
            UserLevel: userResponse.UserLevel || "",
            Manager: userResponse.Manager || "",
          };
        }
        
        setCurrentUser(userData);
      }
    } catch (error) {
      console.error("Failed to load user data:", error);
      toast.error("Failed to load user information");
    }
  };


const handlePRFSummaryClick = async (prfNo: number) => {
  if (!rights?.canEdit && !rights?.canAdd) {
    toast.error("You don't have permission to view details");
    return;
  }

  try {
    setStoreState("Edit");
    setIsDisabled(true); 
    
    setPrfSearchNo(prfNo.toString());
    
    setHeaderData(prev => ({
      ...prev,
      prfNo: prfNo.toString()
    }));
    
    setFormData(prev => ({
      ...prev,
      prfNo: prfNo
    }));
    
    toast.info(`Loading PRF No: ${prfNo}...`);
    
    await loadPRFData(prfNo);
    setIsDisabled(true);
    
  } catch (error) {
    console.error("Error loading PRF from summary:", error);
    toast.error(`Failed to load PRF No: ${prfNo}`);
  }
};



const loadPRFData = async (prfNo: number) => {
  try {
    const parentResponse = await axios.get(`${config.baseURL}PRF/GetPRFsData`, {
      params: { PRFNo: prfNo },
    });

    const parentData = parentResponse.data;

    if (!parentData || parentData.length === 0) {
      toast.error(`No PRF found with No: ${prfNo}`);
      return;
    }

    const prfData = parentData[0];

    setFormData({
      prfdate: prfData.prfDate ? new Date(prfData.prfDate) : null,
      location: prfData.location || "",
      PrfType: prfData.prfType || prfData.PrfType || "",
      paymentType: prfData.paymentType || "",
      prfNo: prfData.prfNo || prfNo,
      requiredByDate: prfData.requiredByDate
        ? new Date(prfData.requiredByDate)
        : null,
    });

    setHeaderData({
      prfDate: prfData.prfDate
        ? new Date(prfData.prfDate).toISOString().split("T")[0]
        : "",
      location: prfData.location || "",
      PrfType: prfData.prfType || prfData.PrfType || "",
      paymentType: prfData.paymentType || "",
      creditDays: prfData.credit_Days?.toString() || "",
      prfNo: prfData.prfNo?.toString() || prfNo.toString(),
    });
    try {
      const childResponse = await axios.get(
        `${config.baseURL}PRF/GetPrfChildByPrfNo`,
        {
          params: { prfNo: prfNo }
        }
      );

      if (childResponse.data && childResponse.data.success && childResponse.data.data) {
        const childItems = childResponse.data.data;
        
        if (childItems.length > 0) {
          const tableRows = childItems.map((item: any, index: number) => ({
            id: index + 1,
            description: item.itemDescription || "",
            brand: item.brand || "",
            model: item.model || "",
            qty: item.quantity?.toString() || "0",
            date: item.requiredByDate
              ? new Date(item.requiredByDate).toISOString().split("T")[0]
              : "",
            supplier: item.recommendedSupplier || "",
            unitPrize: item.unitPrize?.toString() || "0",
            totalPrize: item.totalPrize?.toString() || "0",
          }));
          
          setRows(tableRows);
          setNextId(tableRows.length + 1);
        }
      }
    } catch (childError) {
    }
    setApprovalRows([
      {
        id: 1,
        name: prfData.requistionerName || prfData.requisitionerName || "",
        designation: prfData.requistionerDesignation || prfData.requisitionerDesignation || "",
        signature: prfData.requisitionerSignature || prfData.requistionerSignature || "",
      },
      {
        id: 2,
        name: prfData.recommendedName || "",
        designation: prfData.recommendedDesignation || "Manager",
        signature: prfData.recommendedSignature || "",
      },
      {
        id: 3,
        name: prfData.approvedByName || currentUser?.UserId || "",
        designation: prfData.approvedByDesignation || currentUser?.Designation || "",
        signature: prfData.approvedBySignature || "",
      },
    ]);

    toast.success(`PRF No ${prfNo} loaded successfully`);
    
  } catch (error: any) {
    console.error("Error loading PRF:", error);
    toast.error(`Failed to load PRF: ${error.response?.data?.message || error.message}`);
  }
};

  const handleSearchPRF = async () => {
    if (!rights?.canEdit && !rights?.canAdd) {
      toast.error("You don't have permission to search");
      return;
    }

    let prfNoToSearch = "";
    
    prfNoToSearch = headerData.prfNo;
    
    if (!prfNoToSearch || prfNoToSearch.trim() === "") {
      toast.error("Please enter a PRF No to search");
      
      const prfInput = document.querySelector('input[name="prfNo"]') as HTMLInputElement;
      if (prfInput) {
        prfInput.focus();
        prfInput.select();
      }
      return;
    }

    const prfNo = parseInt(prfNoToSearch);
    if (isNaN(prfNo)) {
      toast.error("Please enter a valid PRF number");
      return;
    }

    await loadPRFData(prfNo);
  };

  const handleDateChange = (date: Date | null, fieldName: string) => {
    setFormData((prev) => ({ ...prev, [fieldName]: date }));
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prevState) => ({
      ...prevState,
      [name]: value,
    }));
    if (name === "cityId") {
      setCityID(Number(value));
    }
  };

  const handleHeaderChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setHeaderData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSaveClick = async () => {
    if (!rights?.canAdd && !rights?.canEdit) {
      toast.error("You don't have permission to save");
      return;
    }

    try {
      if (!formData.prfdate) {
        toast.error("Please select PRF Date");
        return;
      }

      if (!headerData.location) {
        toast.error("Please enter Location/Campus");
        return;
      }

      if (!headerData.paymentType) {
        toast.error("Please select Payment Type");
        return;
      }

      if (!headerData.PrfType) {
        toast.error("Please select PRF Type");
        return;
      }

      const validItems = rows.filter(
        (row) =>
          row.description.trim() !== "" &&
          row.qty.trim() !== "" &&
          row.unitPrize.trim() !== "",
      );

      if (validItems.length === 0) {
        toast.error(
          "Please add at least one item with description, quantity, and unit price",
        );
        return;
      }

      const itemsData = rows
        .filter((row) => row.description.trim() !== "")
        .map((row, index) => ({
          itemDescription: row.description,
          brand: row.brand,
          model: row.model,
          quantity: parseFloat(row.qty) || 0,
          requiredByDate: row.date
            ? new Date(row.date).toISOString().split("T")[0]
            : null,
          recommendedSupplier: row.supplier,
          unitPrize: parseFloat(row.unitPrize) || 0,
          totalPrize: parseFloat(row.totalPrize) || 0,
          itemNo: index + 1,
        }));
      const firstItem = itemsData[0];

      const requestData = {
        prfNo: headerData.prfNo ? parseInt(headerData.prfNo) : 0,
        prfDate: formData.prfdate ? formatDate(formData.prfdate) : null,
        location: headerData.location,
        paymentType: headerData.paymentType,
        prfType: headerData.PrfType,
        itemDescription: firstItem.itemDescription,
        brand: firstItem.brand,
        model: firstItem.model,
        quantity: firstItem.quantity,
        requiredByDate: firstItem.requiredByDate,
        recommendedSupplier: firstItem.recommendedSupplier,
        unitPrize: firstItem.unitPrize,
        totalPrize: firstItem.totalPrize,
        requistionerName: approvalRows[0]?.name || "",
        requistionerDesignation: approvalRows[0]?.designation || "",
        requisitionerSignature: approvalRows[0]?.signature || "",
        recommendedName: approvalRows[1]?.name || "",
        recommendedDesignation: approvalRows[1]?.designation || "",
        recommendedSignature: approvalRows[1]?.signature || "",
        approvedByName: approvalRows[2]?.name || "",
        approvedByDesignation: approvalRows[2]?.designation || "",
        approvedBySignature: approvalRows[2]?.signature || "",
        storeState: storeState,
      };


      const response = await axios.post(
        `${config.baseURL}PRF/SavePRFData`,
        requestData,
        {
          headers: {
            "Content-Type": "application/json",
          },
        },
      );

      if (response.status === 200) {
        toast.success("PRF Data saved successfully!");
        setIsDisabled(true);

        if (storeState === "Add") {
          setTimeout(() => {
            resetForm();
          }, 2000);
        }
      } else {
        throw new Error("Failed to save data");
      }
    } catch (error: any) {
      console.error("Save error:", error);

      if (error.response) {
        toast.error(
          `Save failed: ${error.response.data || error.response.statusText}`,
        );
      } else if (error.request) {
        toast.error("No response from server. Please check your connection.");
      } else {
        toast.error(`Error: ${error.message}`);
      }
    }
  };

  const handleResetClick = () => {
    setIsDisabled(true);
    setStoreState("Add");
    setPrfSearchNo("");
    resetForm();
  };

  const handleAdd = () => {
    if (!rights?.canAdd) {
      toast.error("You don't have permission to add");
      return;
    }
    setStoreState("Add");
    setPrfSearchNo("");
    setIsDisabled(false);
    resetForm();
    getMaxPRFNo();
  };


  const handleApprovePRF = async (prfNo: number) => {
  if (!rights?.canEdit) {
    toast.error("You don't have permission to approve");
    return;
  }

  try {
    const confirmApprove = window.confirm(`Are you sure you want to approve PRF No: ${prfNo}?`);
    if (!confirmApprove) return;



    const approvedByName = currentUser?.UserId || approvalRows[2]?.name || "";
    const approvedByDesignation = currentUser?.Designation || approvalRows[2]?.designation || "";


    const requestBody = {
      prfNo: prfNo,
      approvedByName: approvedByName,
      approvedByDesignation: approvedByDesignation,
      ceoApproval: true,
      prfDate: formData.prfdate ? formatDate(formData.prfdate) : null,
      location: headerData.location,
      paymentType: headerData.paymentType,
      prfType: headerData.PrfType,
      requisitionerName: approvalRows[0]?.name || "",
      requisitionerDesignation: approvalRows[0]?.designation || "",
      recommendedName: approvalRows[1]?.name || "",
      recommendedDesignation: approvalRows[1]?.designation || "",
      credit_Days: headerData.paymentType === "credit" && headerData.creditDays 
        ? parseInt(headerData.creditDays) 
        : null,
      site: "PRF1"
    };


    const apiUrl = `${config.baseURL}PRF/ApprovalCeoPRF`;


    const response = await axios.post(apiUrl, requestBody, {
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      timeout: 10000
    });

    if (response.data && response.data.success === true) {
      setShowApproveConfirmation(true);
      setApprovedPrfNo(prfNo);
      fetchPRFSummary();
      
    } else {
      console.error("12. API returned failure:", response.data);
      if (response.data && response.data.message) {
        toast.error(`Approval failed: ${response.data.message}`);
      } else {
        toast.error("Approval failed: Unknown error");
      }
    }
    
  } catch (error: any) {
    console.error("=== CATCH ERROR ===", error);

    if (error.response) {
      console.error("Error response:", error.response.data);
      console.error("Error status:", error.response.status);
      
      if (error.response.data.errors) {
        console.error("Validation errors:", error.response.data.errors);
      }

      toast.error(
        `Approval failed: ${error.response.data?.message || error.response.statusText}`,
      );
    } else if (error.request) {
      console.error("No response received:", error.request);
      toast.error("No response from server. Please check your connection.");
    } else {
      console.error("Error setting up request:", error.message);
      toast.error(`Error: ${error.message}`);
    }
  }
};



const handleViewReport = async (prfNo?: number) => { 
  try {
    const reportPrfNo = prfNo || approvedPrfNo || headerData.prfNo;
    
    if (!reportPrfNo || reportPrfNo.toString().trim() === "") {
      toast.error("No PRF number available for report");
      return;
    }
    
    getUserStatus("Login");
    const loadingToast = toast.loading(`Generating report for PRF No: ${reportPrfNo}...`);
    
    const response = await axios.get(
      `${config.baseURL}PRF/ProcurementRequestForm?prfno=${reportPrfNo}`,
      { responseType: "blob", timeout: 300000 }
    );

    toast.dismiss(loadingToast);

    if (response.status === 200) {
      const pdfBlob = new Blob([response.data], { type: "application/pdf" });
      const pdfUrl = URL.createObjectURL(pdfBlob);
      window.open(pdfUrl, "_blank");
      return true;
    } else {
      return false;
    }
  } catch (error: any) {
    console.error("Error opening PDF:", error);
    
    if (error.response?.status === 404) {
      toast.error(`PRF No ${prfNo || approvedPrfNo || headerData.prfNo} not found`);
    } else if (error.response?.data?.message) {
      toast.error(error.response.data.message);
    } else {
      toast.error("Failed to generate report");
    }
    return false;
  }
};
  const formatDate = (date: Date): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

const resetForm = () => {
  setFormData({
    prfdate: new Date(),
    location: "",
    paymentType: "",
    PrfType: "",
    prfNo: 0,
    requiredByDate: null,
  });

  setHeaderData({
    prfDate: new Date().toISOString().split("T")[0],
    location: "",
    PrfType: "",
    paymentType: "",
    creditDays: "",
    prfNo: "",
  });

  setRows([
    {
      id: 1,
      description: "",
      brand: "",
      model: "",
      qty: "",
      date: "",
      supplier: "",
      unitPrize: "",
      totalPrize: "",
    },
  ]);
  setNextId(2);
  setApprovalRows([
    { id: 1, name: "", designation: "", signature: "" },
    { id: 2, name: "", designation: "", signature: "" },
    { 
      id: 3,  
      name: currentUser?.UserId || "", 
      designation: currentUser?.Designation || "", 
      signature: ""  
    },
  ]);
};

  const handleItemDateChange = (rowId: number, date: Date | null) => {
    setRows(
      rows.map((row) => {
        if (row.id === rowId) {
          return {
            ...row,
            date: date ? formatDate(date) : "",
          };
        }
        return row;
      }),
    );
  };

  const addNewRow = () => {
    if (!rights?.canAdd && !rights?.canEdit) {
      return;
    }
    const newRow: TableRow = {
      id: nextId,
      description: "",
      brand: "",
      model: "",
      qty: "",
      date: "",
      supplier: "",
      unitPrize: "",
      totalPrize: "",
    };
    setRows([...rows, newRow]);
    setNextId(nextId + 1);

    setTimeout(() => {
      const firstInput = inputRefs.current[`description-${nextId}`];
      if (firstInput) firstInput.focus();
    }, 0);
  };

  const handleTabPress = (
    rowId: number,
    fieldName: keyof TableRow,
    e: React.KeyboardEvent<HTMLElement>,
  ) => {
    if (e.key === "Tab" && !e.shiftKey) {
      e.preventDefault();

      const rowIndex = rows.findIndex((row) => row.id === rowId);
      const isLastRow = rowIndex === rows.length - 1;
      const isLastField = fieldName === "totalPrize";

      const fieldOrder: (keyof TableRow)[] = [
        "description",
        "brand",
        "model",
        "qty",
        "date",
        "supplier",
        "unitPrize",
        "totalPrize",
      ];
      const currentIndex = fieldOrder.indexOf(fieldName);

      if (isLastRow && isLastField) {
        addNewRow();
      } else if (isLastField) {
        const nextRowId = rows[rowIndex + 1].id;
        const nextInput = inputRefs.current[`description-${nextRowId}`];
        if (nextInput) nextInput.focus();
      } else {
        const nextField = fieldOrder[currentIndex + 1];

        if (nextField === "date") {
          const datePickerWrapper = document.querySelector(
            `[data-rowid="${rowId}"] .react-datepicker-wrapper`,
          );
          if (datePickerWrapper) {
            const datePickerInput = datePickerWrapper.querySelector("input");
            if (datePickerInput) {
              datePickerInput.focus();
              setTimeout(() => {
                datePickerInput.click();
              }, 10);
            }
          }
        } else {
          const nextInput = inputRefs.current[`${String(nextField)}-${rowId}`];
          if (nextInput) nextInput.focus();
        }
      }
    }

    if (e.key === "Tab" && e.shiftKey) {
      e.preventDefault();

      const rowIndex = rows.findIndex((row) => row.id === rowId);
      const fieldOrder: (keyof TableRow)[] = [
        "description",
        "brand",
        "model",
        "qty",
        "date",
        "supplier",
        "unitPrize",
        "totalPrize",
      ];
      const currentIndex = fieldOrder.indexOf(fieldName);

      if (currentIndex === 0 && rowIndex > 0) {
        const prevRowId = rows[rowIndex - 1].id;
        const prevInput = inputRefs.current[`totalPrize-${prevRowId}`];
        if (prevInput) prevInput.focus();
      } else if (currentIndex > 0) {
        const prevField = fieldOrder[currentIndex - 1];

        if (fieldName === "date") {
          const prevInput = inputRefs.current[`qty-${rowId}`];
          if (prevInput) prevInput.focus();
        } else {
          const prevInput = inputRefs.current[`${String(prevField)}-${rowId}`];
          if (prevInput) prevInput.focus();
        }
      }
    }
  };

  const handleTableInputChange = (
    rowId: number,
    fieldName: keyof TableRow,
    value: string,
  ) => {
    setRows(
      rows.map((row) => {
        if (row.id === rowId) {
          const updatedRow = { ...row, [fieldName]: value };

          if (fieldName === "qty" || fieldName === "unitPrize") {
            const qty =
              fieldName === "qty"
                ? parseFloat(value) || 0
                : parseFloat(row.qty) || 0;
            const unitPrize =
              fieldName === "unitPrize"
                ? parseFloat(value) || 0
                : parseFloat(row.unitPrize) || 0;
            updatedRow.totalPrize = (qty * unitPrize).toFixed(2);
          }

          return updatedRow;
        }
        return row;
      }),
    );
  };

  const handleApprovalInputChange = (
    rowId: number,
    fieldName: keyof ApprovalRow,
    value: string,
  ) => {
    setApprovalRows(
      approvalRows.map((row) => {
        if (row.id === rowId) {
          return { ...row, [fieldName]: value };
        }
        return row;
      }),
    );
  };
  if (!rights || rights.visibility === false) {
    return null;
  }

  return (
    <>
      <ToastContainer />
      <Navbar title="Procurement Request Form CEO Approvals" />

      <div className="rounded bg-[#facf89] w-[90%] m-auto p-3 sm:p-4 mt-5">
     <div className="flex flex-col xl:flex xl:flex-row xl:flex-wrap xl:items-center gap-4 xl:gap-12 bg-[#ffefd6] mb-4 p-3 shadow-md rounded">  {/* PRF No - Full width on mobile, auto on desktop */}
       <div className="flex items-center w-full xl:w-auto">
         <label className="text-zinc-900 text-sm font-medium w-24 xl:w-auto xl:mr-3 whitespace-nowrap">
           PRF No:
         </label>
         <input
           type="text"
           name="prfNo"
           value={storeState === "Edit" ? headerData.prfNo : formData.prfNo}
           onChange={handleHeaderChange}
           onKeyDown={(e) => {
             if (e.key === 'Enter' && storeState === "Edit") {
               e.preventDefault();
               handleSearchPRF();
             }
           }}
           onBlur={(e) => {
             if (storeState === "Edit" && headerData.prfNo.trim() !== "") {
               handleSearchPRF();
             }
           }}
           className="px-2 py-1 border border-gray-300 rounded-sm text-sm focus:outline-none focus:ring-1 focus:ring-blue-300 w-32 xl:w-20"
           readOnly={storeState === "Add" || (storeState === "Edit" && isDisabled)}
           disabled={storeState === "Add" || (!rights?.canAdd && !rights?.canEdit)}
           placeholder={storeState === "Edit" ? "Enter" : ""}
           autoFocus={storeState === "Edit"}
         />
       </div>
     
       {/* PRF Date - Full width on mobile, auto on desktop */}
       <div className="flex items-center w-full xl:w-auto">
         <label className="text-zinc-900 text-sm font-medium w-32 xl:w-auto xl:mr-3 whitespace-nowrap">
           Date:
         </label>
         <DatePicker
           selected={formData.prfdate}
           onChange={(date: Date | null) => handleDateChange(date, "prfdate")}
           dateFormat="dd/MM/yyyy"
           placeholderText="dd/mm/yyyy"
           className="px-2 py-1 border border-gray-300 rounded-sm text-sm focus:outline-none focus:ring-1 focus:ring-blue-300 w-32 xl:w-30"
           showYearDropdown
           dropdownMode="select"
           disabled
         />
       </div>
     
       <div className="flex items-center w-full xl:w-auto">
         <label className="text-zinc-900 text-sm font-medium w-24 xl:w-auto xl:mr-3 whitespace-nowrap">
           Campus:
         </label>
         <select
           name="location"
           value={headerData.location}
           onChange={handleHeaderChange}
           className="px-2 py-1 border border-gray-300 rounded-sm text-sm focus:outline-none focus:ring-1 focus:ring-blue-300 w-32 xl:w-32"
           disabled={isDisabled || (!rights?.canAdd && !rights?.canEdit)}
         >
           <option value="">Select</option>
           {campuses.map((campus) => (
             <option key={campus.id} value={campus.name}>
               {campus.name}
             </option>
           ))}
         </select>
       </div>
     
       {/* PRF Type - Full width on mobile, auto on desktop */}
       <div className="flex items-center w-full xl:w-auto">
         <label className="text-zinc-900 text-sm font-medium w-24 xl:w-auto xl:mr-3 whitespace-nowrap">
           Type:
         </label>
         <select
           name="PrfType"
           value={headerData.PrfType}
           onChange={handleHeaderChange}
           className="px-2 py-1 border border-gray-300 rounded-sm text-sm focus:outline-none focus:ring-1 focus:ring-blue-300 w-32 xl:w-28"
           disabled={isDisabled || (!rights?.canAdd && !rights?.canEdit)}
         >
           <option value="">Select</option>
           <option value="IT">IT</option>
           <option value="Admin">Admin</option>    
         </select>
       </div>
     
       {/* Payment Type - Full width on mobile, auto on desktop */}
       <div className="flex items-center w-full xl:w-auto">
         <label className="text-zinc-900 text-sm font-medium w-24 xl:w-auto xl:mr-3 whitespace-nowrap">
           Payment:
         </label>
         <select
           name="paymentType"
           value={headerData.paymentType}
           onChange={handleHeaderChange}
           className="px-2 py-1 border border-gray-300 rounded-sm text-sm focus:outline-none focus:ring-1 focus:ring-blue-300 w-32 xl:w-32"
           disabled={isDisabled || (!rights?.canAdd && !rights?.canEdit)}
         >
           <option value="">Select</option>
           <option value="cash">Cash</option>
           <option value="credit">Credit</option>
         </select>
       </div>
     
       {/* Credit Days - Show only when Payment Type is Credit */}
      
         <div className="flex items-center w-full xl:w-auto">
           <label className="text-zinc-900 text-sm font-medium w-24 xl:w-auto xl:mr-3 whitespace-nowrap">
             Credit Days:
           </label>
           <input
             type="number"
             name="creditDays"
             value={headerData.creditDays || ""}
             onChange={handleHeaderChange}
             className="px-2 py-1 border border-gray-300 rounded-sm text-sm focus:outline-none focus:ring-1 focus:ring-blue-300 w-32 xl:w-28"
             disabled={isDisabled || (!rights?.canAdd && !rights?.canEdit)}
             min="1"
             max="365"
             placeholder="Days"
           />
         </div>
     
     </div>

        {/* Items Table Section */}
        <div className="mb-2 shadow-md bg-white rounded overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-[#ffefd6]">
                <tr>
                  <th className="px-3 py-2 text-left text-xs font-medium text-zinc-900 uppercase tracking-wider w-12">
                    S.No
                  </th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-zinc-900 uppercase tracking-wider min-w-[200px]">
                    Item Description
                  </th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-zinc-900 uppercase tracking-wider min-w-[120px]">
                    Brand
                  </th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-zinc-900 uppercase tracking-wider min-w-[120px]">
                    Model
                  </th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-zinc-900 uppercase tracking-wider w-[100px]">
                    Qty
                  </th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-zinc-900 uppercase tracking-wider min-w-[140px]">
                    Required By Date
                  </th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-zinc-900 uppercase tracking-wider min-w-[180px]">
                    Recommended Supplier
                  </th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-zinc-900 uppercase tracking-wider min-w-[100px]">
                    Unit Price
                  </th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-zinc-900 uppercase tracking-wider min-w-[120px]">
                    Total Price
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {rows.map((row, index) => (
                  <tr key={row.id}>
                    <td className="px-3 py-2">
                      <div className="text-sm font-medium text-center">
                        {index + 1}
                      </div>
                    </td>

                    <td className="px-3 py-2">
                      <input
                        ref={(el) => {
                          if (el) inputRefs.current[`description-${row.id}`] = el;
                        }}
                        type="text"
                        className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-300 focus:border-blue-300"
                        value={row.description}
                        onChange={(e) => handleTableInputChange(row.id, "description", e.target.value)}
                        onKeyDown={(e) => handleTabPress(row.id, "description", e)}
                        disabled={isDisabled || (!rights?.canEdit && !rights?.canAdd)}
                      />
                    </td>

                    <td className="px-3 py-2">
                      <input
                        ref={(el) => {
                          if (el) inputRefs.current[`brand-${row.id}`] = el;
                        }}
                        type="text"
                        className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-300 focus:border-blue-300"
                        value={row.brand}
                        onChange={(e) => handleTableInputChange(row.id, "brand", e.target.value)}
                        onKeyDown={(e) => handleTabPress(row.id, "brand", e)}
                        disabled={isDisabled || (!rights?.canEdit && !rights?.canAdd)}
                      />
                    </td>

                    <td className="px-3 py-2">
                      <input
                        ref={(el) => {
                          if (el) inputRefs.current[`model-${row.id}`] = el;
                        }}
                        type="text"
                        className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-300 focus:border-blue-300"
                        value={row.model}
                        onChange={(e) => handleTableInputChange(row.id, "model", e.target.value)}
                        onKeyDown={(e) => handleTabPress(row.id, "model", e)}
                        disabled={isDisabled || (!rights?.canEdit && !rights?.canAdd)}
                      />
                    </td>

                    <td className="px-3 py-2">
                      <input
                        ref={(el) => {
                          if (el) inputRefs.current[`qty-${row.id}`] = el;
                        }}
                        type="numbers"
                        className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-300 focus:border-blue-300 text-right"
                        value={row.qty}
                        onChange={(e) => handleTableInputChange(row.id, "qty", e.target.value)}
                        onKeyDown={(e) => handleTabPress(row.id, "qty", e)}
                        disabled={isDisabled || (!rights?.canEdit && !rights?.canAdd)}
                      />
                    </td>

                    <td className="px-3 py-2" data-rowid={row.id}>
                      <DatePicker
                        selected={row.date ? new Date(row.date) : null}
                        onChange={(date: Date | null) => handleItemDateChange(row.id, date)}
                        dateFormat="dd/MM/yyyy"
                        placeholderText="dd/mm/yyyy"
                        className="flex-1 px-3 py-1 border border-gray-300 rounded-sm text-sm focus:outline-none focus:ring-1 focus:ring-blue-300 w-full"
                        showYearDropdown
                        dropdownMode="select"
                        onKeyDown={(e: React.KeyboardEvent<HTMLElement>) => {
                          handleTabPress(row.id, "date", e);
                        }}
                        disabled={isDisabled || (!rights?.canEdit && !rights?.canAdd)}
                        autoFocus={false}
                      />
                    </td>

                    <td className="px-3 py-2">
                      <input
                        ref={(el) => {
                          if (el) inputRefs.current[`supplier-${row.id}`] = el;
                        }}
                        type="text"
                        className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-300 focus:border-blue-300"
                        value={row.supplier}
                        onChange={(e) => handleTableInputChange(row.id, "supplier", e.target.value)}
                        onKeyDown={(e) => handleTabPress(row.id, "supplier", e)}
                        disabled={isDisabled || (!rights?.canEdit && !rights?.canAdd)}
                      />
                    </td>

                    <td className="px-3 py-2">
                      <div className="relative">
                        <input
                          ref={(el) => {
                            if (el) inputRefs.current[`unitPrize-${row.id}`] = el;
                          }}
                          type="numbers"
                          step="0.01"
                          min="0"
                          className="w-full pl-6 pr-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-300 focus:border-blue-300 text-right"
                          value={row.unitPrize}
                          onChange={(e) => handleTableInputChange(row.id, "unitPrize", e.target.value)}
                          onKeyDown={(e) => handleTabPress(row.id, "unitPrize", e)}
                          disabled={isDisabled || (!rights?.canEdit && !rights?.canAdd)}
                        />
                      </div>
                    </td>

                    <td className="px-3 py-2">
                      <div className="relative">
                        <input
                          ref={(el) => {
                            if (el) inputRefs.current[`totalPrize-${row.id}`] = el;
                          }}
                          type="text"
                          className="w-full pl-6 pr-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-300 focus:border-blue-300 text-right bg-gray-50"
                          value={row.totalPrize}
                          readOnly
                          onKeyDown={(e) => handleTabPress(row.id, "totalPrize", e)}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Approval Table Section */}
        <div className="mb-2 shadow-md bg-white rounded overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-[#ffefd6]">
                <tr>
                  <th className="px-3 py-2 text-left text-xs font-medium text-zinc-900 uppercase tracking-wider w-24">
                  </th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-zinc-900 uppercase tracking-wider min-w-[200px]">
                    Requisitioner
                  </th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-zinc-900 uppercase tracking-wider min-w-[200px]">
                    Recommended
                  </th>
                  {/* <th className="px-3 py-2 text-left text-xs font-medium text-zinc-900 uppercase tracking-wider min-w-[200px]">
                    Approved By
                  </th> */}
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {/* Name Row */}
                <tr>
                  <td className="px-3 py-2 bg-[#ffefd6]">
                    <div className="text-sm font-medium text-gray-700">
                      Name:
                    </div>
                  </td>
                   {approvalRows.slice(0, 2).map((row, index) => (
                    <td key={`name-${row.id}`} className="px-3 py-2">
                      <input
                        type="text"
                        className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-300 focus:border-blue-300"
                        value={row.name}
                        onChange={(e) => handleApprovalInputChange(row.id, "name", e.target.value)}
                        placeholder="Enter name"
                        disabled={isDisabled || (!rights?.canEdit && !rights?.canAdd)}
                      />
                    </td>
                  ))}
                </tr>

                {/* Designation Row */}
                <tr>
                  <td className="px-3 py-2 bg-[#ffefd6]">
                    <div className="text-sm font-medium text-gray-700">
                      Designation:
                    </div>
                  </td>
                  {approvalRows.slice(0, 2).map((row, index) => (
                    <td key={`designation-${row.id}`} className="px-3 py-2">
                      <input
                        type="text"
                        className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-300 focus:border-blue-300"
                        value={row.designation}
                        onChange={(e) => handleApprovalInputChange(row.id, "designation", e.target.value)}
                        placeholder="Enter designation"
                        disabled={isDisabled || (!rights?.canEdit && !rights?.canAdd)}
                      />
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="rounded bg-[#facf89] w-[90%] m-auto p-3 sm:p-4 mt-5">
        <div className="flex flex-col md:flex-row gap-4 flex-wrap">
          {/* Table on the left */}
          <div className="flex-1 bg-white rounded overflow-hidden">
            <div className="p-3 border-b border-gray-300 bg-[#ffefd6]">
              <h2 className="text-lg font-semibold bg-[#ffefd6]">
                Pending PRFs
              </h2>
              <p className="text-sm text-gray-600">
                Click any row to view details
              </p>
            </div>
            
            {isLoading ? (
              <div className="p-8 text-center">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <p className="mt-2 text-gray-600">Loading PRF ...</p>
              </div>
            ) : table2Rows.length === 0 ? (

                <div className="p-8 text-center">
          <p className="text-gray-600">No PRF records found.</p>
          <button
            onClick={fetchPRFSummary}
            className="mt-2 px-4 py-1  text-white rounded bg-[#f9a51a] hover:opacity-90 text-sm"
          >
            Refresh
          </button>
        </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-700 uppercase tracking-wider w-[150px]">
                        PRF.No
                      </th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-700 uppercase tracking-wider min-w-[200px]">
                        PRF.Date
                      </th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-700 uppercase tracking-wider min-w-[120px]">
                        Location/Campus
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {table2Rows.map((row, index) => (
                      <tr 
                        key={row.id}
                        className={`hover:bg-blue-50 transition-colors cursor-pointer ${headerData.prfNo === row.prfNo.toString() ? 'bg-blue-100 border-l-4 border-l-blue-600' : ''}`}
                        onClick={() => {
                          if (rights?.canEdit || rights?.canAdd) {
                            handlePRFSummaryClick(row.prfNo);
                          } else {
                            toast.error("You don't have permission to view details");
                          }
                        }}
                        title={(!rights?.canEdit && !rights?.canAdd) ? "You don't have permission to view details" : ""}
                      >
                        <td className="px-3 py-2 whitespace-nowrap">
                          <div className="text-sm font-medium text-blue-600 hover:text-blue-800">
                            {row.prfNo}
                          </div>
                        </td>
                        <td className="px-3 py-2 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {formatDisplayDate(row.prfDate)}
                          </div>
                        </td>
                        <td className="px-3 py-2 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {row.campus}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="bg-gray-50">
                    <tr>
                      <td colSpan={3} className="px-3 py-2 text-xs text-gray-500 text-right">
                        Total Records: {table2Rows.length}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            )}
            
            {/* Refresh button at bottom */}
          <div className="p-3 border-t border-gray-200 bg-gray-50">
        <button
          onClick={fetchPRFSummary}
          className="px-3 py-1 text-sm  text-white rounded bg-[#f9a51a] hover:opacity-90 transition-colors flex items-center"
        >
          <svg
            className="w-4 h-4 mr-1"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
            />
          </svg>
          Refresh Table
        </button>
      </div>
          </div>
          
          {/* Buttons on the right side */}
          <div className="w-48 flex flex-col gap-3">
            <div className="bg-[#ffefd6] rounded p-4">
              <h3 className="text-md font-semibold text-gray-800 mb-3">Actions</h3>
              <div className="space-y-3">
                <button
                  onClick={() => {
                    if (headerData.prfNo) {
                      if (!rights?.canEdit) {
                        toast.error("You don't have permission to approve");
                        return;
                      }
                      handleApprovePRF(parseInt(headerData.prfNo));
                    } else {
                      toast.warning("Please select a PRF first");
                    }
                  }}
                  className={`w-full px-4 py-2 text-white rounded transition-colors flex items-center justify-center gap-2 text-sm font-medium
                    ${!rights?.canEdit 
                      ? 'opacity-50 cursor-not-allowed bg-gray-400' 
                      : 'bg-green-600 hover:bg-green-700'
                    }`}
                  disabled={!rights?.canEdit}
                  title={!rights?.canEdit ? "You don't have permission to approve" : "Approve"}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  Approve
                </button>
                <button
                  onClick={handleResetClick}
                  className="w-full px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 transition-colors flex items-center justify-center gap-2 text-sm font-medium"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                  Exit
                </button>
              </div>
              <div className="mt-4 pt-3 border-t border-gray-200">
                <p className="text-xs text-gray-500">
                  <strong>Selected PRF:</strong><br />
                  {headerData.prfNo ? `No: ${headerData.prfNo}` : "None selected"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Approval Confirmation Dialog */}
{showApproveConfirmation && (
  <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
    <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4 shadow-xl">
      <div className="text-center">
        <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100 mb-4">
          <svg
            className="h-6 w-6 text-green-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M5 13l4 4L19 7"
            />
          </svg>
        </div>
        
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          PRF Approved Successfully!
        </h3>
        
        <p className="text-sm text-gray-500 mb-4">
          PRF No: <span className="font-bold text-[#f9a51a]">{approvedPrfNo}</span>
        </p>
        
        <p className="text-sm text-gray-600 mb-6">
          Would you like to view the report?
        </p>
        
        <div className="flex justify-center gap-3">
          <button
            onClick={() => {
               handleViewReport(approvedPrfNo || undefined);
              setShowApproveConfirmation(false);
              setApprovedPrfNo(null);
              
              if (headerData.prfNo === approvedPrfNo?.toString()) {
                handleResetClick();
              }
            }}
            className="px-4 py-2 bg-[#f9a51a] text-white text-sm font-medium rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            View Report
          </button>
          
          <button
            onClick={() => {
              setShowApproveConfirmation(false);
              setApprovedPrfNo(null);
              
              if (headerData.prfNo === approvedPrfNo?.toString()) {
                handleResetClick();
              }
              
              toast.info("PRF approved successfully");
            }}
            className="px-4 py-2 bg-gray-200 text-gray-800 text-sm font-medium rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  </div>
)}
    </>
  );
};

export default PRFceoApprovals;