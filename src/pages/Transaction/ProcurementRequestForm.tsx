import React, { useState, useEffect, useRef } from "react";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { FiEdit, FiSave, FiPlus, FiRefreshCw } from "react-icons/fi";
import config from "../../config";
import { getUserStatus } from "../../userUtils";
import DatePicker from "react-datepicker";
import { toast } from "react-toastify";
import Navbar from "@/components/Navbar";
import UseMenuRights from "@/UserRights/UseMenuRights";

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

interface UserData {
  UserName: string;
  UserId: string;
  Designation: string;
  UserLevel: string;
  Manager: string;
  [key: string]: any;
}

interface ApprovalRow {
  id: number;
  name: string;
  designation: string;
  signature: string;
}

interface Campus {
  id: number;
  name: string;
}

const ProcurementRequestForm: React.FC = () => {
  const addButtonRef = useRef<HTMLButtonElement>(null);
  const editButtonRef = useRef<HTMLButtonElement>(null);
  const saveButtonRef = useRef<HTMLButtonElement>(null);
  const refreshButtonRef = useRef<HTMLButtonElement>(null);
  const [storeState, setStoreState] = useState<string>("");
  const [cityID, setCityID] = useState<number | null>(null);
  const cityIdInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const [prfSearchNo, setPrfSearchNo] = useState<string>(""); 
  const [currentUser, setCurrentUser] = useState<UserData | null>(null);
  const [campuses, setCampuses] = useState<Campus[]>([]);
  const [activeButton, setActiveButton] = useState<string>("");
  const [showSaveConfirmation, setShowSaveConfirmation] = useState<boolean>(false);
  const [savedPrfNo, setSavedPrfNo] = useState<number | null>(null);
  // const { rights, isLoading, refetch } = UseMenuRights("Procurement Request Form");
  const [hasCheckedPermission, setHasCheckedPermission] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  const [formData, setFormData] = useState({
    prfdate: null as Date | null,
    location: "",
    PrfType: "",
    paymentType: "",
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
  const [nextId, setNextId] = useState<number>(2);
  const inputRefs = useRef<Record<string, HTMLInputElement>>({});

  // Approval table state
  const [approvalRows, setApprovalRows] = useState<ApprovalRow[]>([
    { id: 1, name: "", designation: "", signature: "" },
    { id: 2, name: "", designation: "", signature: "" },
  ]);

  // Form state for the header
  const [headerData, setHeaderData] = useState({
    prfDate: new Date().toISOString().split("T")[0],
    location: "",
    PrfType: "",
    paymentType: "",
    creditDays: "",
    prfNo: "",
  });

      //  useEffect(()=>
      // {
      //   if(rights)
      //   {
      //      setHasCheckedPermission(true);
      //   }
      //   else
      //   {
      //     navigate("/");
      //   }
    
    
      // },[])

  useEffect(() => {
    setStoreState("Add");
    loadCurrentUser();
    fetchCampuses();
  }, []);

  const fetchCampuses = async () => {
    try {
      const response = await axios.get(`${config.baseURL}Login/GetAllCampusNames`);
      
      const campusArray = response.data.map((campusName: string, index: number) => ({
        id: index + 1,
        name: campusName
      }));
      
      setCampuses(campusArray);
    } catch (error) {
      console.error("Error fetching campuses:", error);
    }
  };

  const handleGetProcurementRequestForm = async (TransactionNoParam?: string | number) => {
    // if (!rights?.visibility) {
    //   toast.error("You don't have permission to view");
    //   return;
    // }

    try {
      const prfNumber = TransactionNoParam || headerData.TransactionNo || formData.TransactionNo;
      
      if (!prfNumber || prfNumber.toString().trim() === "") {
        toast.error("Please enter or select a PRF No first");
        return;
      }
      
      getUserStatus("Login");
      const response = await axios.get(
        `${config.baseURL}DigitalInvoicing/SalesInvoice?invoiceno=${prfNumber}`,
        { responseType: "blob", timeout: 300000 }
      );

      if (response.status === 200) {
        const pdfBlob = new Blob([response.data], { type: "application/pdf" });
        const pdfUrl = URL.createObjectURL(pdfBlob);
        window.open(pdfUrl, "_blank");
        toast.success(`PDF generated for PRF No: ${prfNumber}`);
        return true;
      } else {
        toast.error(`Failed to generate PDF. Status: ${response.status}`);
        return false;
      }
    } catch (error: any) {
      console.error("Error opening PDF:", error);
      
      if (error.response?.status === 404) {
        toast.error(`PRF No ${prfNoParam || headerData.prfNo || formData.prfNo} not found`);
      } else if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else if (error.code === 'ECONNABORTED') {
        toast.error("Request timeout. Please try again.");
      } else {
        toast.error("Failed to generate PDF");
      }
      return false;
    }
  };

  const handleExit = () => {
    navigate("/");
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
          UserId: userResponse.data?.UserId || "",
          Designation: userResponse.Designation || "",
          UserLevel: userResponse.UserLevel || "",
          Manager: userResponse.Manager || "",
        };
      }
      
      setCurrentUser(userData);
      const isRequisitionerManager = userData.Designation?.toLowerCase() === "manager";
      const recommendedName = !isRequisitionerManager ? (userData.Manager || "") : "";
      const recommendedDesignation = !isRequisitionerManager && userData.Manager ? "Manager" : "";
      
      setApprovalRows(prevRows => 
        prevRows.map((row) => {
          if (row.id === 1) {
            return {
              ...row,
              name: userData.UserId,
              designation: userData.Designation 
            };
          } else if (row.id === 2) {
            return {
              ...row,
              name: recommendedName,
              designation: recommendedDesignation,
              signature: row.signature 
            };
          }
          return row;
        })
      );
    }
  } catch (error) {
    console.error("Failed to load user data:", error);
    toast.error("Failed to load user information");
  }
};


  const handleEdit = async () => {
    if (!rights?.canEdit) {
      toast.error("You don't have permission to edit");
      return;
    }
    setStoreState("Edit");
    setIsDisabled(false);
    setActiveButton("Edit");
    resetFormForEdit();
  };

  const handleSearchPRF = async () => {
    let prfNoToSearch = "";
    
    if (storeState === "Edit") {
      prfNoToSearch = headerData.prfNo;
    }
    
    if (!prfNoToSearch || prfNoToSearch.trim() === "") {
      const prfInput = document.querySelector('input[name="prfNo"]') as HTMLInputElement;
      if (prfInput) {
        prfInput.focus();
        prfInput.select();
      }
      return;
    }

    try {
      
      const parentResponse = await axios.get(`${config.baseURL}PRF/GetPRFsData`, {
        params: { PRFNo: parseInt(prfNoToSearch) },
      });

      const parentData = parentResponse.data;

      if (!parentData || parentData.length === 0) {
        toast.error(`No PRF found with No: ${prfNoToSearch}`);
        const prfInput = document.querySelector('input[name="prfNo"]') as HTMLInputElement;
        if (prfInput) {
          prfInput.focus();
          prfInput.select();
        }
        return;
      }

      const prfData = parentData[0];

      setFormData({
        prfdate: prfData.prfDate ? new Date(prfData.prfDate) : null,
        location: prfData.location || "",
        PrfType: prfData.prfType || prfData.PrfType || "",
        paymentType: prfData.paymentType || "",
        prfNo: prfData.prfNo || 0,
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
        prfNo: prfNoToSearch.toString(),
      });

      try {
        const childResponse = await axios.get(
          `${config.baseURL}PRF/GetPrfChildByPrfNo`,
          {
            params: {
              prfNo: parseInt(prfNoToSearch)
            }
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
        if (prfData.itemDescription) {
          setRows([
            {
              id: 1,
              description: prfData.itemDescription || "",
              brand: prfData.brand || "",
              model: prfData.model || "",
              qty: prfData.quantity?.toString() || "0",
              date: prfData.requiredByDate
                ? new Date(prfData.requiredByDate).toISOString().split("T")[0]
                : "",
              supplier: prfData.recommendedSupplier || "",
              unitPrize: prfData.unitPrize?.toString() || "0",
              totalPrize: prfData.totalPrize?.toString() || "0",
            },
          ]);
          setNextId(2);
        }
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
    designation: prfData.recommendedName ? (prfData.recommendedDesignation || "Manager") : "",
    signature: prfData.recommendedSignature || "",
  },
]);

      setIsDisabled(false);
      
    } catch (error: any) {
      console.error("Error loading PRF:", error);
    }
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
    
    if (name === "prfNo") {
      const numericValue = value.replace(/[^0-9]/g, '');
      setHeaderData((prev) => ({
        ...prev,
        [name]: numericValue,
      }));
    } else {
      setHeaderData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

const resetFormForEdit = () => {
  setFormData({
    prfdate: null,
    location: "",
    PrfType: "",
    paymentType: "",
    prfNo: 0,
    requiredByDate: null,
  });

  setHeaderData(prev => ({
    ...prev,
    prfDate: "",
    location: "",
    PrfType: "",
    paymentType: "",
    prfNo: "",
  }));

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
  const isRequisitionerManager = currentUser?.Designation?.toLowerCase() === "manager";
  const recommendedName = !isRequisitionerManager ? (currentUser?.Manager || "") : "";
  const recommendedDesignation = !isRequisitionerManager && currentUser?.Manager ? "Manager" : "";

  setApprovalRows([
    { 
      id: 1, 
      name: currentUser?.UserId || "", 
      designation: currentUser?.Designation || "", 
      signature: "" 
    },
    { 
      id: 2,  
      name: recommendedName,
      designation: recommendedDesignation,
      signature: "" 
    },
  ]);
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
        toast.error("Please add at least one item with description, quantity, and unit price");
        return;
      }

      if (!currentUser) {
        await loadCurrentUser();
      }

      const CONSTANT_SITE = "PRF1";
      const parentData = {
  prfNo: headerData.prfNo ? parseInt(headerData.prfNo) : 0,
  prfDate: formData.prfdate ? formatDate(formData.prfdate) : null,
  location: headerData.location,
  paymentType: headerData.paymentType,
  prfType: headerData.PrfType,
  credit_Days: headerData.paymentType === "credit" && headerData.creditDays && headerData.creditDays.trim() !== "" 
    ? parseInt(headerData.creditDays) 
    : null,
  requisitionerName: currentUser?.UserId || approvalRows[0]?.name || "",
  requisitionerDesignation: currentUser?.Designation || approvalRows[0]?.designation || "",
  recommendedName: approvalRows[1]?.name || "",
  recommendedDesignation: approvalRows[1]?.name ? (approvalRows[1]?.designation || "Manager") : "",
  approvalStatus: false,
  ceoApproval: false,
  accountApproval: false,
  storeState: storeState,
};

      const childData = rows
        .filter((row) => row.description.trim() !== "")
        .map((row, index) => ({
          prfNo: formData.prfNo,
          prfDate: formData.prfdate ? formatDate(formData.prfdate) : null,
          site: CONSTANT_SITE,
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
        }));

      const parentResponse = await axios.post(
        `${config.baseURL}PRF/SavePRFData`,
        parentData,
        {
          headers: {
            "Content-Type": "application/json",
          },
        },
      );

      if (parentResponse.status === 200) {
        if (childData.length > 0) {
          const childResponse = await axios.post(
            `${config.baseURL}PRF/SavePRFchild`,
            childData,
            {
              headers: {
                "Content-Type": "application/json",
              },
            },
          );

          if (childResponse.status === 200) {
            const prfNumber = headerData.prfNo ? parseInt(headerData.prfNo) : formData.prfNo;
            setSavedPrfNo(prfNumber);
            
            if (storeState === "Add") {
              setShowSaveConfirmation(true);
              setIsDisabled(true);
            } else {
              toast.success(`PRF No ${prfNumber} updated successfully!`);
              setTimeout(() => {
                resetForm();
                setStoreState("Add");
                setActiveButton("");
              }, 1000);
            }
          } else {
            throw new Error("Failed to save child data");
          }
        }
      } else {
        throw new Error("Failed to save parent data");
      }
    } catch (error: any) {
      console.error("Save error:", error);
      toast.error(`Save failed: ${error.message}`);
    }
  };

  const handleResetClick = () => {
    setIsDisabled(true);
    setActiveButton("");
    setStoreState("Add");
    setPrfSearchNo("");
    resetForm();
    loadCurrentUser();
  };

  const handleAdd = () => {
    if (!rights?.canAdd) {
      toast.error("You don't have permission to add");
      return;
    }
    setStoreState("Add");
    setIsDisabled(false);
    setActiveButton("Add");
    resetForm();
    loadCurrentUser();
    getMaxPRFNo();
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
    PrfType: "",
    paymentType: "",
    prfNo: 0,
    requiredByDate: null,
  });

  setHeaderData({
    prfDate: new Date().toISOString().split("T")[0],
    location: "",
    paymentType: "",
    prfNo: "",
    PrfType: "",
    creditDays: "",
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
  
  const isRequisitionerManager = currentUser?.Designation?.toLowerCase() === "manager";
  const recommendedName = !isRequisitionerManager ? (currentUser?.Manager || "") : "";
  const recommendedDesignation = !isRequisitionerManager && currentUser?.Manager ? "Manager" : "";

  setApprovalRows([
    { 
      id: 1, 
      name: currentUser?.UserId || "", 
      designation: currentUser?.Designation || "", 
      signature: "" 
    },
    { 
      id: 2,  
      name: recommendedName,
      designation: recommendedDesignation,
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
    if (!isDisabled && (rights?.canAdd || rights?.canEdit)) {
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
    }
  };

  const handleTabPress = (
    rowId: number,
    fieldName: keyof TableRow,
    e: React.KeyboardEvent<HTMLElement>,
  ) => {
    if ((e.key === "Tab" && !e.shiftKey) || e.key === "Enter") {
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
        if (nextInput) {
          nextInput.focus();
        }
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
            }
          }
        } else {
          const nextInput = inputRefs.current[`${String(nextField)}-${rowId}`];
          if (nextInput) {
            nextInput.focus();
          }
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
        if (prevInput) {
          prevInput.focus();
          prevInput.select();
        }
      } else if (currentIndex > 0) {
        const prevField = fieldOrder[currentIndex - 1];

        if (fieldName === "date") {
          const prevInput = inputRefs.current[`qty-${rowId}`];
          if (prevInput) {
            prevInput.focus();
            prevInput.select();
          }
        } else {
          const prevInput = inputRefs.current[`${String(prevField)}-${rowId}`];
          if (prevInput) {
            prevInput.focus();
            prevInput.select();
          }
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
        if (rowId === 2 && fieldName === "name" && value.trim() === "") {
          return { ...row, name: "", designation: "" };
        }
        return { ...row, [fieldName]: value };
      }
      return row;
    }),
  );
};

  // if (!rights || rights.visibility === false) {
  //   return null;
  // }

  return (
    <>
      <ToastContainer />
      <Navbar title="Procurement Request Form" />

      {/* Action Buttons */}
      <div className="flex flex-wrap justify-center gap-4 mt-5">
        {[
          {
            icon: <FiPlus className="text-yellow-600 lg:text-lg" />,
            label: "Add",
            onClick: handleAdd,
            ref: addButtonRef,
            // disabled: !rights?.canAdd,
          },
          {
            icon: <FiSave className="lg:text-lg text-zinc-800" />,
            label: "Save",
            onClick: handleSaveClick,
            ref: saveButtonRef,
            // disabled: !rights?.canAdd && !rights?.canEdit,
          },
          {
            icon: <FiRefreshCw className="text-green-400 lg:text-lg" />,
            label: "Refresh",
            onClick: handleResetClick,
            ref: refreshButtonRef,
            disabled: false,
          },
          {
            icon: <FiEdit className="text-blue-600 lg:text-lg" />,
            label: "Edit",
            onClick: handleEdit,
            ref: editButtonRef,
            // disabled: !rights?.canEdit,
          },
        ].map(({ icon, label, onClick, ref, disabled }) => (
          <button
            key={label}
            onClick={() => {
              if (!disabled) {
                onClick();
                setActiveButton(label);
              }
            }}
            ref={ref}
            disabled={disabled}
            className={`flex flex-col items-center justify-center w-[70px] h-[50px] m-1 px-2 py-1 text-sm rounded font-medium shadow-lg border group 
              ${disabled 
                ? 'opacity-50 cursor-not-allowed bg-gray-100' 
                : activeButton === label 
                  ? 'bg-[#f9a51a] text-white ring-2 ring-blue-300 ring-offset-1 hover:bg-[#f9a51a]' 
                  : 'bg-white hover:bg-[#f9a51a] hover:text-white'
              }`}
            title={disabled ? `You don't have permission to ${label}` : label}
          >
            {React.cloneElement(icon, { 
              className: `${icon.props.className} ${
                activeButton === label ? 'text-white' : disabled ? 'text-gray-300' : ''
              }`
            })}
            <span>{label}</span>
          </button>
        ))}
      </div>

      <div className="rounded bg-[#facf89] w-[90%] m-auto p-3 sm:p-4 mt-5 mb-2">
        {/* <div className="flex flex-wrap items-center gap-12 bg-[#ffefd6] mb-4 p-3 shadow-md rounded"> */}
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
      // disabled={storeState === "Add" || (!rights?.canAdd && !rights?.canEdit)}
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
      // disabled={!rights?.canAdd && !rights?.canEdit}
    />
  </div>

  {/* Location / Campus - Full width on mobile, auto on desktop */}
  <div className="flex items-center w-full xl:w-auto">
    <label className="text-zinc-900 text-sm font-medium w-24 xl:w-auto xl:mr-3 whitespace-nowrap">
      Campus:
    </label>
    <select
      name="location"
      value={headerData.location}
      onChange={handleHeaderChange}
      className="px-2 py-1 border border-gray-300 rounded-sm text-sm focus:outline-none focus:ring-1 focus:ring-blue-300 w-32 xl:w-32"
      // disabled={isDisabled || (!rights?.canAdd && !rights?.canEdit)}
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
      // disabled={isDisabled || (!rights?.canAdd && !rights?.canEdit)}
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
      // disabled={isDisabled || (!rights?.canAdd && !rights?.canEdit)}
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
        // disabled={isDisabled || (!rights?.canAdd && !rights?.canEdit)}
        min="1"
        max="365"
        placeholder="Days"
      />
    </div>

</div>

        {/* Items Table Section */}
        <div className="mb-2 bg-[#ffefd6] shadow-md rounded overflow-hidden">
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
                    {/* S.No */}
                    <td className="px-3 py-2">
                      <div className="text-sm font-medium text-center">
                        {index + 1}
                      </div>
                    </td>

                    {/* Item Description */}
                    <td className="px-3 py-2">
                      <input
                        ref={(el) => {
                          if (el)
                            inputRefs.current[`description-${row.id}`] = el;
                        }}
                        type="text"
                        className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-300 focus:border-blue-300"
                        value={row.description}
                        onChange={(e) =>
                          handleTableInputChange(
                            row.id,
                            "description",
                            e.target.value,
                          )
                        }
                        onKeyDown={(e) =>
                          handleTabPress(row.id, "description", e)
                        }
                        // disabled={isDisabled || (!rights?.canAdd && !rights?.canEdit)}
                      />
                    </td>

                    {/* Brand */}
                    <td className="px-3 py-2">
                      <input
                        ref={(el) => {
                          if (el) inputRefs.current[`brand-${row.id}`] = el;
                        }}
                        type="text"
                        className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-300 focus:border-blue-300"
                        value={row.brand}
                        onChange={(e) =>
                          handleTableInputChange(
                            row.id,
                            "brand",
                            e.target.value,
                          )
                        }
                        onKeyDown={(e) => handleTabPress(row.id, "brand", e)}
                        // disabled={isDisabled || (!rights?.canAdd && !rights?.canEdit)}
                      />
                    </td>

                    {/* Model */}
                    <td className="px-3 py-2">
                      <input
                        ref={(el) => {
                          if (el) inputRefs.current[`model-${row.id}`] = el;
                        }}
                        type="text"
                        className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-300 focus:border-blue-300"
                        value={row.model}
                        onChange={(e) =>
                          handleTableInputChange(
                            row.id,
                            "model",
                            e.target.value,
                          )
                        }
                        onKeyDown={(e) => handleTabPress(row.id, "model", e)}
                        // disabled={isDisabled || (!rights?.canAdd && !rights?.canEdit)}
                      />
                    </td>

                    {/* Qty */}
                    <td className="px-3 py-2">
                      <input
                        ref={(el) => {
                          if (el) inputRefs.current[`qty-${row.id}`] = el;
                        }}
                        type="numbers"
                        className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-300 focus:border-blue-300 text-right"
                        value={row.qty}
                        onChange={(e) =>
                          handleTableInputChange(row.id, "qty", e.target.value)
                        }
                        onKeyDown={(e) => handleTabPress(row.id, "qty", e)}
                        // disabled={isDisabled || (!rights?.canAdd && !rights?.canEdit)}
                      />
                    </td>

                    {/* Required By Date */}
                    <td className="px-3 py-2" data-rowid={row.id}>
                      <DatePicker
                        selected={row.date ? new Date(row.date) : null}
                        onChange={(date: Date | null) =>
                          handleItemDateChange(row.id, date)
                        }
                        dateFormat="dd/MM/yyyy"
                        placeholderText="dd/mm/yyyy"
                        className="flex-1 px-3 py-1 border border-gray-300 rounded-sm text-sm focus:outline-none focus:ring-1 focus:ring-blue-300 w-full"
                        showYearDropdown
                        dropdownMode="select"
                        onKeyDown={(e: React.KeyboardEvent<HTMLElement>) => {
                          handleTabPress(row.id, "date", e);
                        }}
                        // disabled={isDisabled || (!rights?.canAdd && !rights?.canEdit)}
                        autoFocus={false}
                      />
                    </td>

                    {/* Recommended Supplier */}
                    <td className="px-3 py-2">
                      <input
                        ref={(el) => {
                          if (el) inputRefs.current[`supplier-${row.id}`] = el;
                        }}
                        type="text"
                        className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-300 focus:border-blue-300"
                        value={row.supplier}
                        onChange={(e) =>
                          handleTableInputChange(
                            row.id,
                            "supplier",
                            e.target.value,
                          )
                        }
                        onKeyDown={(e) => handleTabPress(row.id, "supplier", e)}
                        // disabled={isDisabled || (!rights?.canAdd && !rights?.canEdit)}
                      />
                    </td>

                    {/* Unit Price */}
                    <td className="px-3 py-2">
                      <div className="relative">
                        <input
                          ref={(el) => {
                            if (el)
                              inputRefs.current[`unitPrize-${row.id}`] = el;
                          }}
                          type="numbers"
                          step="0.01"
                          min="0"
                          className="w-full pl-6 pr-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-300 focus:border-blue-300 text-right"
                          value={row.unitPrize}
                          onChange={(e) =>
                            handleTableInputChange(
                              row.id,
                              "unitPrize",
                              e.target.value,
                            )
                          }
                          onKeyDown={(e) =>
                            handleTabPress(row.id, "unitPrize", e)
                          }
                          // disabled={isDisabled || (!rights?.canAdd && !rights?.canEdit)}
                        />
                      </div>
                    </td>

                    {/* Total Price */}
                    <td className="px-3 py-2">
                      <div className="relative">
                        <input
                          ref={(el) => {
                            if (el)
                              inputRefs.current[`totalPrize-${row.id}`] = el;
                          }}
                          type="text"
                          className="w-full pl-6 pr-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-300 focus:border-blue-300 text-right bg-gray-50"
                          value={row.totalPrize}
                          readOnly
                          onKeyDown={(e) =>
                            handleTabPress(row.id, "totalPrize", e)
                          }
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
        <div className="mb-2 rounded overflow-hidden bg-[#ffefd6] shadow-md">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-[#ffefd6]">
                <tr>
                  <th className="px-3 py-2 text-left text-xs font-medium text-zinc-900 uppercase tracking-wider w-24">
                    {/* Empty header for the label column */}
                  </th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-zinc-900 uppercase tracking-wider min-w-[200px]">
                    Requisitioner
                  </th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-zinc-900 uppercase tracking-wider min-w-[200px]">
                    Recommended
                  </th>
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
                  {approvalRows.map((row, index) => (
                    <td key={`name-${row.id}`} className="px-3 py-2">
                      <input
                        type="text"
                        className={`w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-300 focus:border-blue-300 ${
                          index < 2 ? 'bg-gray-100 cursor-not-allowed' : ''
                        }`}
                        value={row.name}
                        onChange={(e) =>
                          handleApprovalInputChange(
                            row.id,
                            "name",
                            e.target.value,
                          )
                        }
                        placeholder="Enter name"
                        // disabled={index < 2 || isDisabled || (!rights?.canAdd && !rights?.canEdit)}
                        readOnly={index < 2}
                        title={index === 0 ? "Auto-filled from your login" : index === 1 ? "Auto-filled with your manager" : ""}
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
                  {approvalRows.map((row, index) => (
                    <td key={`designation-${row.id}`} className="px-3 py-2">
                      <input
                        type="text"
                        className={`w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-300 focus:border-blue-300 ${
                          index < 2 ? 'bg-gray-100 cursor-not-allowed' : ''
                        }`}
                        value={row.designation}
                        onChange={(e) =>
                          handleApprovalInputChange(
                            row.id,
                            "designation",
                            e.target.value,
                          )
                        }
                        placeholder="Enter designation"
                        // disabled={index < 2 || isDisabled || (!rights?.canAdd && !rights?.canEdit)}
                        readOnly={index < 2}
                        title={index === 0 ? "Auto-filled from your login" : index === 1 ? "Auto-filled as Manager" : ""}
                      />
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Action Buttons at Bottom */}
        <div className="flex items-center justify-end gap-2 mt-3">

           <button
      className="py-1 w-[80px] text-xs lg:text-sm border border-customBlue rounded font-medium shadow hover:bg-[#f9a51a] hover:text-white bg-white active:shadow-inner"
    onClick={() => handleGetProcurementRequestForm()}
    >
      View
    </button>
          
          <button
            className="py-1 w-[80px] text-xs lg:text-sm border border-orange-300 rounded font-medium shadow hover:bg-[#f9a51a] hover:text-white bg-white active:shadow-inner"
            onClick={handleExit}
          >
            Exit
          </button>
        </div>
      </div>

      {/* Save Confirmation Dialog */}
      {showSaveConfirmation && (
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
              
              <p className="text-sm text-gray-500 mb-4">
                PRF No: <span className="font-bold text-[#f9a51a]">{savedPrfNo}</span>
              </p>
              <p className="text-sm text-gray-600 mb-6">
                Would you like to view the report?
              </p>
              <div className="flex justify-center gap-3">
                <button
                  onClick={() => {
                    setShowSaveConfirmation(false);
                    handleGetProcurementRequestForm(savedPrfNo || undefined);
                    setTimeout(() => {
                      if (storeState === "Add") {
                        resetForm();
                      }
                    }, 500);
                  }}
                  className="px-4 py-2 bg-[#f9a51a] text-white text-sm font-medium rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  View
                </button>
                <button
                  onClick={() => {
                    setShowSaveConfirmation(false);
                    if (storeState === "Add") {
                      resetForm();
                    }
                  }}
                  className="px-4 py-2 bg-gray-200 text-gray-800 text-sm font-medium rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ProcurementRequestForm;
