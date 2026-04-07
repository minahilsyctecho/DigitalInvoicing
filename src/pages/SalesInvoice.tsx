
// import React, { useState, useEffect, useRef } from "react";
// import { ToastContainer, toast } from "react-toastify";
// import "react-toastify/dist/ReactToastify.css";
// import axios from "axios";
// import { useNavigate } from "react-router-dom";
// import { FiEdit, FiSave, FiPlus, FiRefreshCw, FiTrash2, FiXCircle, FiUpload, FiSearch, FiX } from "react-icons/fi";
// import config from "@/config";
// import { getUserStatus } from "@/userUtils";
// import Navbar from "@/components/Navbar";

// interface Item {
//   itemCode: string;
//   itemName: string;
//   hsCode: string;
//   itemUnit: string;
//   status: boolean;
// }

// const SalesInvoice: React.FC = () => {
//   const navigate = useNavigate();
//   const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
//   const [isSearching, setIsSearching] = useState(false);
//   const [isSaving, setIsSaving] = useState(false);
//   const [isUploading, setIsUploading] = useState(false);
//   const [fbrInvoiceNumber, setFbrInvoiceNumber] = useState<string>("");
//   const invoiceNoRef = useRef<HTMLInputElement>(null);
  
//   // State for item search
//   const [showItemModal, setShowItemModal] = useState(false);
//   const [items, setItems] = useState<Item[]>([]);
//   const [filteredItems, setFilteredItems] = useState<Item[]>([]);
//   const [itemSearchTerm, setItemSearchTerm] = useState("");
//   const [selectedRowIndex, setSelectedRowIndex] = useState<number | null>(null);
//   const [isLoadingItems, setIsLoadingItems] = useState(false);
  
//   // State for form data
//   const [invoiceData, setInvoiceData] = useState({
//     invoiceNo: "",
//     transactionNo: "",
//     invoiceDate: new Date().toLocaleDateString('en-GB'),
//     scenario: "SN001",
//     customerNo: "",
//     customerDetails: "",
//     termsOfSales: "",
//   });

//   // State for bottom total boxes
//   const [totalValues, setTotalValues] = useState({
//     totalQty: "0.00",
//     totalExValue: "0.00",
//     totalDiscount: "0.00",
//     totalNetSale: "0.00",
//     totalGST: "0.00",
//     totalValue: "0.00"
//   });

//   const [activeButton, setActiveButton] = useState<string>("");
//   const [isEditing, setIsEditing] = useState(false);

//   // Table data state with one empty row
//   const [tableRows, setTableRows] = useState<any[]>([
//     {
//       srNo: 1,
//       itemCode: "",
//       itemName: "",
//       uom: "",
//       hsCode: "",
//       qty: "",
//       rate: "",
//       exValue: "",
//       discount: "",
//       netSaleValue: "",
//       gst: "",
//       gstAmount: "",
//       value: ""
//     }
//   ]);

//   // Refs for table navigation
//   const tableRefs = useRef<(HTMLInputElement | HTMLSelectElement | null)[][]>([]);

//   // Calculate totals whenever table rows change
//   useEffect(() => {
//     calculateTotals();
//   }, [tableRows]);

//   // Filter items based on search term
//   useEffect(() => {
//     if (itemSearchTerm.trim() === "") {
//       setFilteredItems(items);
//     } else {
//       const filtered = items.filter(item => 
//         item.itemCode.toLowerCase().includes(itemSearchTerm.toLowerCase()) ||
//         item.itemName.toLowerCase().includes(itemSearchTerm.toLowerCase()) ||
//         (item.hsCode && item.hsCode.toLowerCase().includes(itemSearchTerm.toLowerCase()))
//       );
//       setFilteredItems(filtered);
//     }
//   }, [itemSearchTerm, items]);

//   const calculateTotals = () => {
//     let totalQty = 0;
//     let totalExValue = 0;
//     let totalDiscount = 0;
//     let totalNetSale = 0;
//     let totalGST = 0;
//     let totalValue = 0;

//     tableRows.forEach(row => {
//       totalQty += parseFloat(row.qty) || 0;
//       totalExValue += parseFloat(row.exValue) || 0;
//       totalDiscount += parseFloat(row.discount) || 0;
//       totalNetSale += parseFloat(row.netSaleValue) || 0;
//       totalGST += parseFloat(row.gstAmount) || 0;
//       totalValue += parseFloat(row.value) || 0;
//     });

//     setTotalValues({
//       totalQty: totalQty.toFixed(2),
//       totalExValue: totalExValue.toFixed(2),
//       totalDiscount: totalDiscount.toFixed(2),
//       totalNetSale: totalNetSale.toFixed(2),
//       totalGST: totalGST.toFixed(2),
//       totalValue: totalValue.toFixed(2)
//     });
//   };

//   // Fetch all items from the database
//   const fetchAllItems = async () => {
//     setIsLoadingItems(true);
//     try {
//       const site = sessionStorage.getItem("site") || "PowerSoft";
//       const response = await axios.get(`${config.baseURL}DigitalInvoicing/GetAllItems`, {
//         params: { site }
//       });
      
//       if (response.data.success) {
//         setItems(response.data.data);
//         setFilteredItems(response.data.data);
//       } else {
//         toast.error(response.data.message || "Failed to load items");
//       }
//     } catch (error) {
//       console.error("Error fetching items:", error);
//       toast.error("Failed to load items list");
//     } finally {
//       setIsLoadingItems(false);
//     }
//   };

//   // Open item selection modal on single click
//   const openItemModal = (rowIndex: number) => {
//     if (!isEditing) {
//       toast.warning("Please click Edit button first to modify items");
//       return;
//     }
//     setSelectedRowIndex(rowIndex);
//     setShowItemModal(true);
//     setItemSearchTerm("");
//     fetchAllItems();
//   };

//   // Select item and fill row data
//   const selectItem = (item: Item) => {
//     if (selectedRowIndex !== null) {
//       const updatedRows = [...tableRows];
//       updatedRows[selectedRowIndex] = {
//         ...updatedRows[selectedRowIndex],
//         itemCode: item.itemCode,
//         itemName: item.itemName,
//         hsCode: item.hsCode || "",
//         uom: item.itemUnit || "",
//       };
//       setTableRows(updatedRows);
      
//       // Focus on the qty field after selection
//       setTimeout(() => {
//         // Qty field is usually at index 4 (after itemCode, itemName, uom, hsCode)
//         if (tableRefs.current[selectedRowIndex] && tableRefs.current[selectedRowIndex][4]) {
//           tableRefs.current[selectedRowIndex][4]?.focus();
//         }
//       }, 100);
//     }
//     setShowItemModal(false);
//     setSelectedRowIndex(null);
//   };

//   const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
//     const { name, value } = e.target;
//     setInvoiceData(prev => ({
//       ...prev,
//       [name]: value,
//     }));
//   };

//   const handleInvoiceNoSearch = async () => {
//     const invoiceNumber = invoiceData.invoiceNo;
    
//     if (!invoiceNumber || invoiceNumber.toString().trim() === "") {
//       toast.error("Please enter an Invoice No to search");
//       return;
//     }

//     setIsSearching(true);
    
//     try {
//       await getUserStatus("Login");
      
//       const response = await axios.get(
//         `${config.baseURL}DigitalInvoicing/GetSalesInvoice`,
//         { 
//           params: { invoiceNo: invoiceNumber },
//           timeout: 30000 
//         }
//       );

//       if (response.data.success) {
//         const responseData = response.data;
        
//         if (responseData.master.fbrInvoiceNumber) {
//           setFbrInvoiceNumber(responseData.master.fbrInvoiceNumber);
//         }
        
//         setInvoiceData({
//           invoiceNo: responseData.master.invoiceNo.toString(),
//           transactionNo: responseData.master.transactionNo?.toString() || "",
//           invoiceDate: new Date(responseData.master.invoiceDate).toLocaleDateString('en-GB'),
//           scenario: responseData.master.scenario || "SN001",
//           customerNo: responseData.master.customerNo || "",
//           customerDetails: responseData.master.customerDetails || "",
//           termsOfSales: responseData.master.termsOfSales || "",
//         });

//         if (responseData.children && responseData.children.length > 0) {
//           const formattedRows = responseData.children.map((child: any, index: number) => ({
//             srNo: index + 1,
//             itemCode: child.itemCode || "",
//             itemName: child.itemName || "",
//             uom: child.uom || "",
//             hsCode: child.hsCode || "",
//             qty: child.qty?.toString() || "",
//             rate: child.rate?.toString() || "",
//             exValue: child.exValue?.toString() || "",
//             discount: child.discount?.toString() || "",
//             netSaleValue: child.netSaleValue?.toString() || "",
//             gst: child.gst?.toString() || "",
//             gstAmount: child.gstAmount?.toString() || "",
//             value: child.value?.toString() || ""
//           }));
//           setTableRows(formattedRows);
//         }

//         setTotalValues({
//           totalQty: responseData.master.totalQty?.toFixed(2) || "0.00",
//           totalExValue: responseData.master.totalExValue?.toFixed(2) || "0.00",
//           totalDiscount: responseData.master.totalDiscount?.toFixed(2) || "0.00",
//           totalNetSale: responseData.master.totalNetSale?.toFixed(2) || "0.00",
//           totalGST: responseData.master.totalGST?.toFixed(2) || "0.00",
//           totalValue: responseData.master.totalValue?.toFixed(2) || "0.00"
//         });

//         setIsEditing(true);
//         toast.success(`Invoice ${invoiceNumber} loaded successfully`);
//       } else {
//         toast.error(response.data.message || "Invoice not found");
//       }
//     } catch (error: any) {
//       console.error("Error searching invoice:", error);
      
//       if (error.response?.data) {
//         try {
//           const errorData = error.response.data;
//           if (typeof errorData === 'string') {
//             toast.error(errorData);
//           } else if (errorData.message) {
//             toast.error(errorData.message);
//           } else {
//             toast.error("Failed to load invoice");
//           }
//         } catch {
//           toast.error("Failed to load invoice");
//         }
//       } else {
//         toast.error(error.message || "Failed to load invoice");
//       }
//     } finally {
//       setIsSearching(false);
//     }
//   };

//   const getNextInvoiceNumber = async () => {
//     try {
//       const response = await axios.get(
//         `${config.baseURL}DigitalInvoicing/GetNextInvoiceNumber`
//       );
      
//       if (response.data.success) {
//         setInvoiceData(prev => ({
//           ...prev,
//           invoiceNo: response.data.nextInvoiceNo.toString()
//         }));
//       }
//     } catch (error) {
//       console.error("Error getting next invoice number:", error);
//     }
//   };

//   const handleTableInputChange = (rowIndex: number, field: string, value: string) => {
//     const updatedRows = [...tableRows];
//     updatedRows[rowIndex] = {
//       ...updatedRows[rowIndex],
//       [field]: value
//     };

//     if (field === 'qty' || field === 'rate' || field === 'discount' || field === 'gst') {
//       const qty = parseFloat(updatedRows[rowIndex].qty) || 0;
//       const rate = parseFloat(updatedRows[rowIndex].rate) || 0;
//       const discount = parseFloat(updatedRows[rowIndex].discount) || 0;
//       const gst = parseFloat(updatedRows[rowIndex].gst) || 0;

//       const exValue = qty * rate;
//       const netSaleValue = exValue - (exValue * discount / 100);
//       const gstAmount = netSaleValue * gst / 100;
//       const valueTotal = netSaleValue + gstAmount;

//       updatedRows[rowIndex] = {
//         ...updatedRows[rowIndex],
//         exValue: exValue.toFixed(2),
//         netSaleValue: netSaleValue.toFixed(2),
//         gstAmount: gstAmount.toFixed(2),
//         value: valueTotal.toFixed(2)
//       };
//     }

//     setTableRows(updatedRows);
//   };

//   const addNewRow = () => {
//     const newRow = {
//       srNo: tableRows.length + 1,
//       itemCode: "",
//       itemName: "",
//       uom: "",
//       hsCode: "",
//       qty: "",
//       rate: "",
//       exValue: "",
//       discount: "",
//       netSaleValue: "",
//       gst: "",
//       gstAmount: "",
//       value: ""
//     };
//     setTableRows([...tableRows, newRow]);
//   };

// const handleKeyDown = (e: React.KeyboardEvent, rowIndex: number, fieldIndex: number) => {
//   // Handle Tab key (without Shift)
//   if (e.key === 'Tab' && !e.shiftKey) {
//     e.preventDefault();
    
//     // Define the order of fields as they appear in the table
//     const fields = [
//       'itemCode', 'itemName', 'uom', 'hsCode', 'qty', 'rate', 
//       'exValue', 'gst', 'gstAmount', 'value'
//     ];
    
//     // If this is the last field of the current row
//     if (fieldIndex === fields.length - 1) {
//       // If this is the last row, add a new row
//       if (rowIndex === tableRows.length - 1) {
//         addNewRow();
//         // Focus on the first field of the new row
//         setTimeout(() => {
//           const nextRow = rowIndex + 1;
//           const nextField = 0;
//           if (tableRefs.current[nextRow] && tableRefs.current[nextRow][nextField]) {
//             tableRefs.current[nextRow][nextField]?.focus();
//           }
//         }, 50);
//       } else {
//         // Move to the first field of the next row
//         const nextRow = rowIndex + 1;
//         const nextField = 0;
//         if (tableRefs.current[nextRow] && tableRefs.current[nextRow][nextField]) {
//           tableRefs.current[nextRow][nextField]?.focus();
//         }
//       }
//     } else {
//       // Move to the next field in the same row
//       const nextField = fieldIndex + 1;
//       if (tableRefs.current[rowIndex] && tableRefs.current[rowIndex][nextField]) {
//         tableRefs.current[rowIndex][nextField]?.focus();
//       }
//     }
//   }
  
//   // Handle Enter key (same as Tab)
//   if (e.key === 'Enter') {
//     e.preventDefault();
    
//     const fields = [
//       'itemCode', 'itemName', 'uom', 'hsCode', 'qty', 'rate', 
//       'exValue', 'gst', 'gstAmount', 'value'
//     ];
    
//     // If this is the last field of the current row
//     if (fieldIndex === fields.length - 1) {
//       // If this is the last row, add a new row
//       if (rowIndex === tableRows.length - 1) {
//         addNewRow();
//         // Focus on the first field of the new row
//         setTimeout(() => {
//           const nextRow = rowIndex + 1;
//           const nextField = 0;
//           if (tableRefs.current[nextRow] && tableRefs.current[nextRow][nextField]) {
//             tableRefs.current[nextRow][nextField]?.focus();
//           }
//         }, 50);
//       } else {
//         // Move to the first field of the next row
//         const nextRow = rowIndex + 1;
//         const nextField = 0;
//         if (tableRefs.current[nextRow] && tableRefs.current[nextRow][nextField]) {
//           tableRefs.current[nextRow][nextField]?.focus();
//         }
//       }
//     } else {
//       // Move to the next field in the same row
//       const nextField = fieldIndex + 1;
//       if (tableRefs.current[rowIndex] && tableRefs.current[rowIndex][nextField]) {
//         tableRefs.current[rowIndex][nextField]?.focus();
//       }
//     }
//   }
// };

//   const handleAdd = async () => {
//     setActiveButton("Add");
    
//     setInvoiceData({
//       invoiceNo: "",
//       transactionNo: "",
//       invoiceDate: new Date().toLocaleDateString('en-GB'),
//       scenario: "SN001",
//       customerNo: "",
//       customerDetails: "",
//       termsOfSales: "",
//     });
    
//     setFbrInvoiceNumber("");
    
//     setTableRows([{
//       srNo: 1,
//       itemCode: "",
//       itemName: "",
//       uom: "",
//       hsCode: "",
//       qty: "",
//       rate: "",
//       exValue: "",
//       discount: "",
//       netSaleValue: "",
//       gst: "",
//       gstAmount: "",
//       value: ""
//     }]);
    
//     setTotalValues({
//       totalQty: "0.00",
//       totalExValue: "0.00",
//       totalDiscount: "0.00",
//       totalNetSale: "0.00",
//       totalGST: "0.00",
//       totalValue: "0.00"
//     });
    
//     setIsEditing(true);
    
//     await getNextInvoiceNumber();
//   };

//   const handleSave = async () => {
//     if (!invoiceData.customerNo) {
//       toast.error("Customer number is required");
//       return;
//     }

//     const hasValidRows = tableRows.some(row => row.itemCode && row.itemCode.trim() !== "");
//     if (!hasValidRows) {
//       toast.error("At least one item with Item Code is required");
//       return;
//     }

//     setIsSaving(true);

//     try {
//       const dateParts = invoiceData.invoiceDate.split('/');
//       const formattedDate = `${dateParts[2]}-${dateParts[1]}-${dateParts[0]}`;

//       const validRows = tableRows.filter(row => row.itemCode && row.itemCode.trim() !== "");
      
//       const calculatedTotals = validRows.reduce((acc, row) => ({
//         totalQty: acc.totalQty + (parseFloat(row.qty) || 0),
//         totalExValue: acc.totalExValue + (parseFloat(row.exValue) || 0),
//         totalDiscount: acc.totalDiscount + (parseFloat(row.discount) || 0),
//         totalNetSale: acc.totalNetSale + (parseFloat(row.netSaleValue) || 0),
//         totalGST: acc.totalGST + (parseFloat(row.gstAmount) || 0),
//         totalValue: acc.totalValue + (parseFloat(row.value) || 0)
//       }), {
//         totalQty: 0,
//         totalExValue: 0,
//         totalDiscount: 0,
//         totalNetSale: 0,
//         totalGST: 0,
//         totalValue: 0
//       });

//       const payload = {
//         InvoiceNo: invoiceData.invoiceNo && invoiceData.invoiceNo !== "0" 
//           ? parseInt(invoiceData.invoiceNo) 
//           : 0,
//         InvoiceDate: formattedDate,
//         Scenario: invoiceData.scenario,
//         CustomerNo: invoiceData.customerNo,
//         CustomerDetails: invoiceData.customerDetails,
//         TermsOfSales: invoiceData.termsOfSales,
//         TotalQty: calculatedTotals.totalQty,
//         TotalExValue: calculatedTotals.totalExValue,
//         TotalDiscount: calculatedTotals.totalDiscount,
//         TotalNetSale: calculatedTotals.totalNetSale,
//         TotalGST: calculatedTotals.totalGST,
//         TotalValue: calculatedTotals.totalValue,
//         Children: validRows.map((row) => ({
//           ItemCode: row.itemCode,
//           Qty: parseFloat(row.qty) || 0,
//           Rate: parseFloat(row.rate) || 0,
//           ExValue: parseFloat(row.exValue) || 0,
//           Discount: parseFloat(row.discount) || 0,
//           NetSaleValue: parseFloat(row.netSaleValue) || 0,
//           GST: parseFloat(row.gst) || 0,
//           GSTAmount: parseFloat(row.gstAmount) || 0,
//           Value: parseFloat(row.value) || 0
//         }))
//       };

//       await getUserStatus("Login");
      
//       const response = await axios.post(
//         `${config.baseURL}DigitalInvoicing/SaveSalesInvoice`,
//         payload,
//         { timeout: 30000 }
//       );

//       if (response.data.success) {
//         toast.success(response.data.message);
        
//         if (!invoiceData.invoiceNo || invoiceData.invoiceNo === "0" || invoiceData.invoiceNo === "") {
//           setInvoiceData(prev => ({
//             ...prev,
//             invoiceNo: response.data.invoiceNo.toString(),
//             transactionNo: response.data.transactionNo?.toString() || ""
//           }));
//         } else {
//           if (response.data.transactionNo) {
//             setInvoiceData(prev => ({
//               ...prev,
//               transactionNo: response.data.transactionNo.toString()
//             }));
//           }
//         }
        
//         setActiveButton("Save");
//         setIsEditing(false);
//       } else {
//         toast.error(response.data.message || "Failed to save invoice");
//       }
//     } catch (error: any) {
//       console.error("Error saving invoice:", error);
      
//       if (error.response) {
//         if (error.response.data && error.response.data.message) {
//           toast.error(error.response.data.message);
//         } else if (typeof error.response.data === 'string') {
//           toast.error(error.response.data);
//         } else {
//           toast.error(`Server error: ${error.response.status}`);
//         }
//       } else if (error.request) {
//         toast.error("No response from server. Please check your connection.");
//       } else {
//         toast.error(error.message || "Failed to save invoice");
//       }
//     } finally {
//       setIsSaving(false);
//     }
//   };

//   const handleUploadInvoice = async () => {
//     const invoiceNumber = invoiceData.invoiceNo;
//     const transactionNo = invoiceData.transactionNo;
    
//     if (!invoiceNumber || invoiceNumber.toString().trim() === "") {
//       toast.error("Please enter or select an Invoice No first");
//       return;
//     }

//     if (!invoiceData.scenario) {
//       toast.error("Please select a scenario");
//       return;
//     }

//     if (!transactionNo) {
//       toast.error("Please save the invoice first before uploading");
//       return;
//     }

//     if (fbrInvoiceNumber) {
//       toast.warning("Invoice has already been uploaded to FBR");
//       return;
//     }

//     setIsUploading(true);
//     toast.info("Uploading invoice to FBR...");

//     try {
//       await getUserStatus("Login");

//       const response = await axios.post(
//         `${config.baseURL}DigitalInvoicing/UploadToFBR/${transactionNo}`,
//         null,
//         {
//           params: {
//             scenario: invoiceData.scenario,
//             tokenId: ""
//           },
//           timeout: 60000
//         }
//       );

//       if (response.data.success) {
//         toast.success(response.data.message || "Invoice uploaded to FBR successfully!");
        
//         if (response.data.fbrInvoiceNumber) {
//           setFbrInvoiceNumber(response.data.fbrInvoiceNumber);
//         }
        
//         await handleInvoiceNoSearch();
//       } else {
//         toast.error(response.data.message || "Failed to upload invoice to FBR");
//       }
//     } catch (error: any) {
//       console.error("Error uploading invoice to FBR:", error);
      
//       if (error.response?.data) {
//         if (error.response.data.message) {
//           toast.error(error.response.data.message);
//         } else if (typeof error.response.data === 'string') {
//           toast.error(error.response.data);
//         } else {
//           toast.error("Failed to upload invoice to FBR");
//         }
//       } else if (error.request) {
//         toast.error("No response from server. Please check your connection.");
//       } else {
//         toast.error(error.message || "Failed to upload invoice to FBR");
//       }
//     } finally {
//       setIsUploading(false);
//     }
//   };

//   const handleRefresh = () => {
//     setInvoiceData({
//       invoiceNo: "",
//       transactionNo: "",
//       invoiceDate: new Date().toLocaleDateString('en-GB'),
//       scenario: "SN001",
//       customerNo: "",
//       customerDetails: "",
//       termsOfSales: "",
//     });
//     setFbrInvoiceNumber("");
//     setTableRows([{
//       srNo: 1,
//       itemCode: "",
//       itemName: "",
//       uom: "",
//       hsCode: "",
//       qty: "",
//       rate: "",
//       exValue: "",
//       discount: "",
//       netSaleValue: "",
//       gst: "",
//       gstAmount: "",
//       value: ""
//     }]);
//     setTotalValues({
//       totalQty: "0.00",
//       totalExValue: "0.00",
//       totalDiscount: "0.00",
//       totalNetSale: "0.00",
//       totalGST: "0.00",
//       totalValue: "0.00"
//     });
//     setActiveButton("Refresh");
//   };

//   const handleEdit = () => {
//     setIsEditing(true);
//     setActiveButton("Edit");
    
//     setTimeout(() => {
//       if (invoiceNoRef.current) {
//         invoiceNoRef.current.focus();
//       }
//     }, 100);
//   };

//   const handleDelete = () => {
//     setActiveButton("Delete");
//   };

//   const handleExit = () => {
//     navigate("/");
//   };

//   const handleViewReport = async () => {
//     try {
//       const invoiceNumber = invoiceData.invoiceNo;
      
//       if (!invoiceNumber || invoiceNumber.toString().trim() === "") {
//         toast.error("Please enter or select an Invoice No first");
//         return;
//       }
      
//       setIsGeneratingPDF(true);
//       toast.info("Generating PDF...");
      
//       await getUserStatus("Login");
      
//       const response = await axios.get(
//         `${config.baseURL}DigitalInvoicing/SalesInvoice`,
//         { 
//           params: { invoiceno: invoiceNumber },
//           responseType: "blob", 
//           timeout: 300000 
//         }
//       );

//       if (response.status === 200) {
//         const pdfBlob = new Blob([response.data], { type: "application/pdf" });
//         const pdfUrl = URL.createObjectURL(pdfBlob);
//         window.open(pdfUrl, "_blank");
        
//         setTimeout(() => {
//           URL.revokeObjectURL(pdfUrl);
//         }, 100);
        
//         toast.success(`PDF generated for Invoice No: ${invoiceNumber}`);
//       }
//     } catch (error: any) {
//       console.error("Error opening Sales Invoice:", error);
      
//       if (error.response?.status === 404) {
//         toast.error(`Invoice No ${invoiceData.invoiceNo} not found`);
//       } else if (error.response?.data) {
//         try {
//           const reader = new FileReader();
//           reader.onload = () => {
//             try {
//               const errorData = JSON.parse(reader.result as string);
//               toast.error(errorData.message || "Failed to generate PDF");
//             } catch {
//               toast.error("Failed to generate PDF");
//             }
//           };
//           reader.readAsText(error.response.data);
//         } catch {
//           toast.error("Failed to generate PDF");
//         }
//       } else if (error.code === 'ECONNABORTED') {
//         toast.error("Request timeout. Please try again.");
//       } else {
//         toast.error("Failed to generate PDF");
//       }
//     } finally {
//       setIsGeneratingPDF(false);
//     }
//   };

//   const actionButtons = [
//     { icon: <FiPlus />, label: "Add", onClick: handleAdd, disabled: false, color: "text-yellow-600" },
//     { icon: <FiSave />, label: "Save", onClick: handleSave, disabled: isSaving, color: "text-blue-800" },
//     { icon: <FiRefreshCw />, label: "Refresh", onClick: handleRefresh, disabled: false, color: "text-green-500" },
//     { icon: <FiEdit />, label: "Edit", onClick: handleEdit, disabled: false, color: "text-blue-800" },
//     { icon: <FiTrash2 />, label: "Delete", onClick: handleDelete, disabled: false, color: "text-red-600" },
//     { icon: <FiXCircle />, label: "Exit", onClick: handleExit, disabled: false, color: "text-gray-600" },
//   ];

//  const tableFields = [
//   { key: 'itemCode', label: 'Item Code', type: 'text', width: '90px' },
//   { key: 'itemName', label: 'Item Name', type: 'text', width: '130px' },
//   { key: 'uom', label: 'UOM', type: 'text', width: '60px' },
//   { key: 'hsCode', label: 'HS Code', type: 'text', width: '80px' },
//   { key: 'qty', label: 'Qty', type: 'number', width: '60px' },
//   { key: 'rate', label: 'Rate', type: 'number', width: '70px' },
//   { key: 'exValue', label: 'Ex Value', type: 'text', width: '80px' },
//   { key: 'gst', label: 'GST %', type: 'number', width: '60px' },
//   { key: 'gstAmount', label: 'GST Amt', type: 'text', width: '70px' },
//   { key: 'value', label: 'Value', type: 'text', width: '80px' },
// ];

//   return (
//     <>
//       <ToastContainer />
//       <Navbar title="Sale Invoice" />
      
//       {/* Item Selection Modal */}
//       {showItemModal && (
//         <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
//           <div className="bg-white rounded-lg shadow-xl w-[600px] max-h-[500px] flex flex-col">
//             <div className="flex justify-between items-center p-4 border-b">
//               <h3 className="text-lg font-semibold">Select Item</h3>
//               <button
//                 onClick={() => setShowItemModal(false)}
//                 className="text-gray-500 hover:text-gray-700"
//               >
//                 <FiX size={20} />
//               </button>
//             </div>
            
//             <div className="p-4 border-b">
//               <div className="relative">
//                 <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
//                 <input
//                   type="text"
//                   placeholder="Search by Item Code, Name or HS Code..."
//                   value={itemSearchTerm}
//                   onChange={(e) => setItemSearchTerm(e.target.value)}
//                   className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
//                   autoFocus
//                 />
//               </div>
//             </div>
            
//             <div className="flex-1 overflow-y-auto p-4">
//               {isLoadingItems ? (
//                 <div className="text-center py-8">Loading items...</div>
//               ) : filteredItems.length === 0 ? (
//                 <div className="text-center py-8 text-gray-500">No items found</div>
//               ) : (
//                 <table className="w-full border-collapse">
//                   <thead className="sticky top-0 bg-gray-50">
//                     <tr>
//                       <th className="p-2 text-left text-xs font-semibold border">Item Code</th>
//                       <th className="p-2 text-left text-xs font-semibold border">Item Name</th>
//                       <th className="p-2 text-left text-xs font-semibold border">HS Code</th>
//                       <th className="p-2 text-left text-xs font-semibold border">UOM</th>
//                     </tr>
//                   </thead>
//                   <tbody>
//                     {filteredItems.map((item) => (
//                       <tr
//                         key={item.itemCode}
//                         onClick={() => selectItem(item)}
//                         className="cursor-pointer hover:bg-blue-50 transition-colors"
//                       >
//                         <td className="p-2 border text-xs">{item.itemCode}</td>
//                         <td className="p-2 border text-xs">{item.itemName}</td>
//                         <td className="p-2 border text-xs">{item.hsCode || '-'}</td>
//                         <td className="p-2 border text-xs">{item.itemUnit || '-'}</td>
//                       </tr>
//                     ))}
//                   </tbody>
//                 </table>
//               )}
//             </div>
            
//             <div className="p-4 border-t flex justify-end">
//               <button
//                 onClick={() => setShowItemModal(false)}
//                 className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400"
//               >
//                 Close
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
      
//       {/* Action Buttons */}
//       <div className="flex flex-wrap justify-center gap-2 mt-2">
//         {actionButtons.map(({ icon, label, onClick, disabled, color }) => (
//           <button
//             key={label}
//             onClick={onClick}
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

//       {/* Two Column Cards Layout */}
//       <div className="w-full max-w-[1600px] m-auto mt-6 px-4">
//         <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
//           <div className="bg-[#ececec] rounded-lg p-4 shadow-md border border-gray-200">
//             <div className="flex flex-wrap items-center gap-4">
//               <div className="flex items-center">
//                 <label className="text-zinc-900 text-sm font-medium whitespace-nowrap mr-2">Invoice No:</label>
//                 <div className="flex">
//                   <input
//                     ref={invoiceNoRef}
//                     type="text"
//                     name="invoiceNo"
//                     value={invoiceData.invoiceNo}
//                     onChange={handleInputChange}
//                     onKeyDown={(e) => {
//                       if (e.key === 'Enter' || e.key === 'Tab') {
//                         if (invoiceData.invoiceNo && invoiceData.invoiceNo !== "0" && invoiceData.invoiceNo !== "") {
//                           handleInvoiceNoSearch();
//                         }
//                       }
//                     }}
//                     onBlur={(e) => {
//                       if (e.target.value && e.target.value !== "0" && e.target.value !== "") {
//                         handleInvoiceNoSearch();
//                       }
//                     }}
//                     disabled={!isEditing && !isSearching}
//                     className="w-[130px] px-2 py-1.5 border border-gray-300 rounded-l-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-300 bg-white"
//                     placeholder="Auto"
//                   />
//                   {/* <button
//                     onClick={handleInvoiceNoSearch}
//                     disabled={isSearching || !invoiceData.invoiceNo}
//                     className="px-2 py-1.5 bg-blue-500 text-white text-sm rounded-r-md hover:bg-blue-600 disabled:bg-gray-400"
//                   >
//                     {isSearching && <span className="inline-block animate-spin"></span>}
//                     {/* {!isSearching && <FiSearch size={14} />} */}
//                   {/* </button> */} 
//                 </div>
//               </div>

//               <div className="flex items-center">
//                 <label className="text-zinc-900 text-sm font-medium whitespace-nowrap mr-2">Date:</label>
//                 <input
//                   type="text"
//                   name="invoiceDate"
//                   value={invoiceData.invoiceDate}
//                   onChange={handleInputChange}
//                   disabled={!isEditing}
//                   className="w-[100px] px-2 py-1.5 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-300 bg-white"
//                 />
//               </div>

//               <div className="flex items-center">
//                 <label className="text-zinc-900 text-sm font-medium whitespace-nowrap mr-2">Scenario:</label>
//                 <select
//                   name="scenario"
//                   value={invoiceData.scenario}
//                   onChange={handleInputChange}
//                   disabled={!isEditing}
//                   className="w-[120px] px-2 py-1.5 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-300 bg-white"
//                 >
//                   <option value="SN001">SN001</option>
//                   <option value="SN002">SN002</option>
//                   <option value="SN003">SN003</option>
//                   <option value="SN005">SN005</option>
//                   <option value="SN006">SN006</option>
//                   <option value="SN007">SN007</option>
//                   <option value="SN008">SN008</option>
//                   <option value="SN016">SN016</option>
//                   <option value="SN017">SN017</option>
//                   <option value="SN018">SN018</option>
//                   <option value="SN019">SN019</option>
//                   <option value="SN024">SN024</option>
//                   <option value="SN026">SN026</option>
//                   <option value="SN027">SN027</option>
//                   <option value="SN028">SN028</option>
//                 </select>
//               </div>
//             </div>
//           </div>

//           {/* Right Card - Customer Details */}
//           <div className="bg-[#ececec] rounded-lg p-4 shadow-md border border-gray-200">
//             <div className="space-y-3">
//               <div className="flex items-center gap-2">
//                 <label className="text-zinc-900 text-sm font-medium whitespace-nowrap">Customer:</label>
//                 <input
//                   type="text"
//                   name="customerNo"
//                   value={invoiceData.customerNo}
//                   onChange={handleInputChange}
//                   disabled={!isEditing}
//                   placeholder="Number"
//                   className="w-[90px] px-2 py-1.5 ml-6 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-300 bg-white"
//                 />
//                 <input
//                   type="text"
//                   name="customerDetails"
//                   value={invoiceData.customerDetails}
//                   onChange={handleInputChange}
//                   disabled={!isEditing}
//                   placeholder="Customer Details"
//                   className="flex-1 px-2 py-1.5 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-300 bg-white"
//                 />
//               </div>

//               <div className="flex items-center">
//                 <label className="text-zinc-900 text-sm font-medium w-24">Terms of Sales:</label>
//                 <input
//                   type="text"
//                   name="termsOfSales"
//                   value={invoiceData.termsOfSales}
//                   onChange={handleInputChange}
//                   disabled={!isEditing}
//                   placeholder="Enter terms"
//                   className="flex-1 px-2 py-1.5 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-300 bg-white"
//                 />
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* Table Section */}
//         <div className="mt-6 bg-[#ececec] rounded-lg p-4 shadow-md border border-gray-200 overflow-x-auto">
//           <table className="w-full border-collapse table-fixed">
//            <thead>
//   <tr className="bg-[#cfcfcf]">
//     <th className="p-1 text-left text-xs font-semibold border w-[40px]">Sr No</th>
//     {tableFields.map(field => (
//       <th key={field.key} className="p-1 text-left text-xs font-semibold border" style={{ width: field.width }}>
//         {field.label}
//       </th>
//     ))}
//   </tr>
// </thead>
//            <tbody>
//   {tableRows.map((row, rowIndex) => (
//     <tr key={rowIndex} className="hover:bg-[#e5e5e5]">
//       <td className="p-0 border text-xs text-center">{row.srNo}</td>
//       {tableFields.map((field, fieldIndex) => (
//         <td key={field.key} className="p-0 border">
//           <input
//             ref={el => {
//               if (!tableRefs.current[rowIndex]) {
//                 tableRefs.current[rowIndex] = [];
//               }
//               tableRefs.current[rowIndex][fieldIndex] = el;
//             }}
//             type={field.type}
//             value={row[field.key] || ''}
//             onChange={(e) => handleTableInputChange(rowIndex, field.key, e.target.value)}
//             onKeyDown={(e) => handleKeyDown(e, rowIndex, fieldIndex)}
//             onClick={() => {
//               if (field.key === 'itemCode' && isEditing) {
//                 openItemModal(rowIndex);
//               }
//             }}
//             disabled={!isEditing}
//             className="w-full h-[28px] px-1 border border-gray-400 text-xs focus:outline-none focus:ring-1 focus:ring-blue-300 bg-white"
//             style={{ textAlign: field.type === 'number' ? 'right' : 'left' }}
//             placeholder={field.key === 'itemCode' ? "Click to select" : ""}
//           />
//         </td>
//       ))}
//     </tr>
//   ))}
// </tbody>
//           </table>
//         </div>

// {/* Bottom Total Boxes - Aligned under columns */}
// {/* Bottom Total Boxes - Aligned under columns */}
// <div className="mt-2 bg-[#ececec] rounded-lg p-2 shadow-md border border-gray-200 overflow-x-auto">
//   <table className="w-full border-collapse table-fixed">
//     <tbody>
//       <tr className="bg-[#ececec]">
//         {/* Sr No column - empty */}
//         <td className="p-0 border-0" style={{ width: '40px' }}></td>
        
//         {/* Item Code column - empty */}
//         <td className="p-0 border-0" style={{ width: '90px' }}></td>
        
//         {/* Item Name column - empty */}
//         <td className="p-0 border-0" style={{ width: '130px' }}></td>
        
//         {/* UOM column - empty */}
//         <td className="p-0 border-0" style={{ width: '60px' }}></td>
        
//         {/* HS Code column - empty */}
//         <td className="p-0 border-0" style={{ width: '160px' }}></td>
        
//         {/* Qty Total - under Qty column */}
//         <td className="p-0 border-0" style={{ width: '80px' }}>
//           <div className="bg-white border border-gray-300 rounded-md h-[30px] flex items-center justify-center text-xs font-medium">
//             {totalValues.totalQty}
//           </div>
//         </td>
        
//         {/* Rate column - skip (no total needed) */}
//         <td className="p-0 border-0" style={{ width: '90px' }}></td>
        
//         {/* Ex Value Total - under Ex Value column */}
//         <td className="p-0 border-0" style={{ width: '80px' }}>
//           <div className="bg-white border border-gray-300 rounded-md h-[30px] flex items-center justify-center text-xs font-medium">
//             {totalValues.totalExValue}
//           </div>
//         </td>
        
//         {/* Skip Discount and Net Sale columns if not visible */}
//         <td className="p-0 border-0" style={{ width: '20px' }}></td>
//         <td className="p-0 border-0" style={{ width: '50px' }}></td>
        
//         {/* GST Total - under GST column */}
//         <td className="p-0 border-0" style={{ width: '90px' }}>
//           <div className="bg-white border border-gray-300 rounded-md h-[30px] flex items-center justify-center text-xs font-medium">
//             {totalValues.totalGST}
//           </div>
//         </td>
        
//         {/* Value Total - under Value column */}
//         <td className="p-0 border-0" style={{ width: '110px' }}>
//           <div className="bg-white border border-gray-300 rounded-md h-[30px] flex items-center justify-center text-xs font-medium">
//             {totalValues.totalValue}
//           </div>
//         </td>
//       </tr>
//     </tbody>
//   </table>
// </div>
//         {/* Report Buttons */}
//         <div className="flex items-center justify-end gap-3 mt-4">
//           <button
//             onClick={handleViewReport}
//             disabled={isGeneratingPDF}
//             className={`px-5 py-1.5 text-sm border border-customBlue rounded font-medium shadow 
//               ${isGeneratingPDF 
//                 ? 'bg-gray-400 cursor-not-allowed' 
//                 : 'hover:bg-[#f9a51a] hover:text-white bg-white'
//               } transition-colors`}
//           >
//             {isGeneratingPDF ? 'Generating...' : 'View Report'}
//           </button>
          
//           <button
//             onClick={handleUploadInvoice}
//             disabled={isUploading || !invoiceData.invoiceNo || !invoiceData.transactionNo || !!fbrInvoiceNumber}
//             className={`px-5 py-1.5 text-sm border border-customBlue rounded font-medium shadow flex items-center gap-1
//               ${isUploading || !invoiceData.invoiceNo || !invoiceData.transactionNo || fbrInvoiceNumber
//                 ? 'bg-gray-400 cursor-not-allowed opacity-50' 
//                 : 'hover:bg-[#f9a51a] hover:text-white bg-white'
//               } transition-colors`}
//           >
//             {isUploading ? (
//               <>
//                 <span className="inline-block animate-spin mr-1">⏳</span>
//                 Uploading...
//               </>
//             ) : (
//               <>
//                 <FiUpload className="mr-1" />
//                 {fbrInvoiceNumber ? 'Already Uploaded' : 'Upload Invoice'}
//               </>
//             )}
//           </button>
//         </div>
//       </div>
//     </>
//   );
// };

// export default SalesInvoice;


import React, { useState, useEffect, useRef } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { 
  FiEdit, FiSave, FiPlus, FiRefreshCw, FiTrash2, FiXCircle, 
  FiUpload, FiSearch, FiX, FiFileText, FiPackage, FiUser, 
  FiCalendar, FiHash, FiCheckCircle, FiAlertCircle 
} from "react-icons/fi";
import config from "@/config";
import { getUserStatus } from "@/userUtils";
import Navbar from "@/components/Navbar";

interface Item {
  itemCode: string;
  itemName: string;
  hsCode: string;
  itemUnit: string;
  status: boolean;
}

const SalesInvoice: React.FC = () => {
  const navigate = useNavigate();
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [fbrInvoiceNumber, setFbrInvoiceNumber] = useState<string>("");
  const invoiceNoRef = useRef<HTMLInputElement>(null);
  
  // State for item search
  const [showItemModal, setShowItemModal] = useState(false);
  const [items, setItems] = useState<Item[]>([]);
  const [filteredItems, setFilteredItems] = useState<Item[]>([]);
  const [itemSearchTerm, setItemSearchTerm] = useState("");
  const [selectedRowIndex, setSelectedRowIndex] = useState<number | null>(null);
  const [isLoadingItems, setIsLoadingItems] = useState(false);
  
  // State for form data
  const [invoiceData, setInvoiceData] = useState({
    invoiceNo: "",
    transactionNo: "",
    invoiceDate: new Date().toLocaleDateString('en-GB'),
    scenario: "SN001",
    customerNo: "",
    customerDetails: "",
    termsOfSales: "",
  });

  // State for bottom total boxes
  const [totalValues, setTotalValues] = useState({
    totalQty: "0.00",
    totalExValue: "0.00",
    totalDiscount: "0.00",
    totalNetSale: "0.00",
    totalGST: "0.00",
    totalValue: "0.00"
  });

  const [activeButton, setActiveButton] = useState<string>("");
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Table data state with one empty row
  const [tableRows, setTableRows] = useState<any[]>([
    {
      srNo: 1,
      itemCode: "",
      itemName: "",
      uom: "",
      hsCode: "",
      qty: "",
      rate: "",
      exValue: "",
      discount: "",
      netSaleValue: "",
      gst: "",
      gstAmount: "",
      value: ""
    }
  ]);

  // Refs for table navigation
  const tableRefs = useRef<(HTMLInputElement | HTMLSelectElement | null)[][]>([]);

  // Calculate totals whenever table rows change
  useEffect(() => {
    calculateTotals();
  }, [tableRows]);

  // Filter items based on search term
  useEffect(() => {
    if (itemSearchTerm.trim() === "") {
      setFilteredItems(items);
    } else {
      const filtered = items.filter(item => 
        item.itemCode.toLowerCase().includes(itemSearchTerm.toLowerCase()) ||
        item.itemName.toLowerCase().includes(itemSearchTerm.toLowerCase()) ||
        (item.hsCode && item.hsCode.toLowerCase().includes(itemSearchTerm.toLowerCase()))
      );
      setFilteredItems(filtered);
    }
  }, [itemSearchTerm, items]);

  const calculateTotals = () => {
    let totalQty = 0;
    let totalExValue = 0;
    let totalDiscount = 0;
    let totalNetSale = 0;
    let totalGST = 0;
    let totalValue = 0;

    tableRows.forEach(row => {
      totalQty += parseFloat(row.qty) || 0;
      totalExValue += parseFloat(row.exValue) || 0;
      totalDiscount += parseFloat(row.discount) || 0;
      totalNetSale += parseFloat(row.netSaleValue) || 0;
      totalGST += parseFloat(row.gstAmount) || 0;
      totalValue += parseFloat(row.value) || 0;
    });

    setTotalValues({
      totalQty: totalQty.toFixed(2),
      totalExValue: totalExValue.toFixed(2),
      totalDiscount: totalDiscount.toFixed(2),
      totalNetSale: totalNetSale.toFixed(2),
      totalGST: totalGST.toFixed(2),
      totalValue: totalValue.toFixed(2)
    });
  };

  // Fetch all items from the database
  const fetchAllItems = async () => {
    setIsLoadingItems(true);
    try {
      const site = sessionStorage.getItem("site") || "PowerSoft";
      const response = await axios.get(`${config.baseURL}DigitalInvoicing/GetAllItems`, {
        params: { site }
      });
      
      if (response.data.success) {
        setItems(response.data.data);
        setFilteredItems(response.data.data);
      } else {
        toast.error(response.data.message || "Failed to load items");
      }
    } catch (error) {
      console.error("Error fetching items:", error);
      toast.error("Failed to load items list");
    } finally {
      setIsLoadingItems(false);
    }
  };

  // Open item selection modal on single click
  const openItemModal = (rowIndex: number) => {
    if (!isEditing) {
      toast.warning("Please click Edit button first to modify items");
      return;
    }
    setSelectedRowIndex(rowIndex);
    setShowItemModal(true);
    setItemSearchTerm("");
    fetchAllItems();
  };

  // Select item and fill row data
  const selectItem = (item: Item) => {
    if (selectedRowIndex !== null) {
      const updatedRows = [...tableRows];
      updatedRows[selectedRowIndex] = {
        ...updatedRows[selectedRowIndex],
        itemCode: item.itemCode,
        itemName: item.itemName,
        hsCode: item.hsCode || "",
        uom: item.itemUnit || "",
      };
      setTableRows(updatedRows);
      
      // Focus on the qty field after selection
      setTimeout(() => {
        if (tableRefs.current[selectedRowIndex] && tableRefs.current[selectedRowIndex][4]) {
          tableRefs.current[selectedRowIndex][4]?.focus();
        }
      }, 100);
    }
    setShowItemModal(false);
    setSelectedRowIndex(null);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setInvoiceData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleInvoiceNoSearch = async () => {
    const invoiceNumber = invoiceData.invoiceNo;
    
    if (!invoiceNumber || invoiceNumber.toString().trim() === "") {
      toast.error("Please enter an Invoice No to search");
      return;
    }

    setIsLoading(true);
    setIsSearching(true);
    
    try {
      await getUserStatus("Login");
      
      const response = await axios.get(
        `${config.baseURL}DigitalInvoicing/GetSalesInvoice`,
        { 
          params: { invoiceNo: invoiceNumber },
          timeout: 30000 
        }
      );

      if (response.data.success) {
        const responseData = response.data;
        
        if (responseData.master.fbrInvoiceNumber) {
          setFbrInvoiceNumber(responseData.master.fbrInvoiceNumber);
        }
        
        setInvoiceData({
          invoiceNo: responseData.master.invoiceNo.toString(),
          transactionNo: responseData.master.transactionNo?.toString() || "",
          invoiceDate: new Date(responseData.master.invoiceDate).toLocaleDateString('en-GB'),
          scenario: responseData.master.scenario || "SN001",
          customerNo: responseData.master.customerNo || "",
          customerDetails: responseData.master.customerDetails || "",
          termsOfSales: responseData.master.termsOfSales || "",
        });

        if (responseData.children && responseData.children.length > 0) {
          const formattedRows = responseData.children.map((child: any, index: number) => ({
            srNo: index + 1,
            itemCode: child.itemCode || "",
            itemName: child.itemName || "",
            uom: child.uom || "",
            hsCode: child.hsCode || "",
            qty: child.qty?.toString() || "",
            rate: child.rate?.toString() || "",
            exValue: child.exValue?.toString() || "",
            discount: child.discount?.toString() || "",
            netSaleValue: child.netSaleValue?.toString() || "",
            gst: child.gst?.toString() || "",
            gstAmount: child.gstAmount?.toString() || "",
            value: child.value?.toString() || ""
          }));
          setTableRows(formattedRows);
        }

        setTotalValues({
          totalQty: responseData.master.totalQty?.toFixed(2) || "0.00",
          totalExValue: responseData.master.totalExValue?.toFixed(2) || "0.00",
          totalDiscount: responseData.master.totalDiscount?.toFixed(2) || "0.00",
          totalNetSale: responseData.master.totalNetSale?.toFixed(2) || "0.00",
          totalGST: responseData.master.totalGST?.toFixed(2) || "0.00",
          totalValue: responseData.master.totalValue?.toFixed(2) || "0.00"
        });

        setIsEditing(true);
        toast.success(`Invoice ${invoiceNumber} loaded successfully`);
      } else {
        toast.error(response.data.message || "Invoice not found");
      }
    } catch (error: any) {
      console.error("Error searching invoice:", error);
      
      if (error.response?.data) {
        try {
          const errorData = error.response.data;
          if (typeof errorData === 'string') {
            toast.error(errorData);
          } else if (errorData.message) {
            toast.error(errorData.message);
          } else {
            toast.error("Failed to load invoice");
          }
        } catch {
          toast.error("Failed to load invoice");
        }
      } else {
        toast.error(error.message || "Failed to load invoice");
      }
    } finally {
      setIsLoading(false);
      setIsSearching(false);
    }
  };

  const getNextInvoiceNumber = async () => {
    try {
      const response = await axios.get(
        `${config.baseURL}DigitalInvoicing/GetNextInvoiceNumber`
      );
      
      if (response.data.success) {
        setInvoiceData(prev => ({
          ...prev,
          invoiceNo: response.data.nextInvoiceNo.toString()
        }));
      }
    } catch (error) {
      console.error("Error getting next invoice number:", error);
    }
  };

  const handleTableInputChange = (rowIndex: number, field: string, value: string) => {
    const updatedRows = [...tableRows];
    updatedRows[rowIndex] = {
      ...updatedRows[rowIndex],
      [field]: value
    };

    if (field === 'qty' || field === 'rate' || field === 'discount' || field === 'gst') {
      const qty = parseFloat(updatedRows[rowIndex].qty) || 0;
      const rate = parseFloat(updatedRows[rowIndex].rate) || 0;
      const discount = parseFloat(updatedRows[rowIndex].discount) || 0;
      const gst = parseFloat(updatedRows[rowIndex].gst) || 0;

      const exValue = qty * rate;
      const netSaleValue = exValue - (exValue * discount / 100);
      const gstAmount = netSaleValue * gst / 100;
      const valueTotal = netSaleValue + gstAmount;

      updatedRows[rowIndex] = {
        ...updatedRows[rowIndex],
        exValue: exValue.toFixed(2),
        netSaleValue: netSaleValue.toFixed(2),
        gstAmount: gstAmount.toFixed(2),
        value: valueTotal.toFixed(2)
      };
    }

    setTableRows(updatedRows);
  };

  const addNewRow = () => {
    const newRow = {
      srNo: tableRows.length + 1,
      itemCode: "",
      itemName: "",
      uom: "",
      hsCode: "",
      qty: "",
      rate: "",
      exValue: "",
      discount: "",
      netSaleValue: "",
      gst: "",
      gstAmount: "",
      value: ""
    };
    setTableRows([...tableRows, newRow]);
  };

  const handleKeyDown = (e: React.KeyboardEvent, rowIndex: number, fieldIndex: number) => {
    if (e.key === 'Tab' && !e.shiftKey) {
      e.preventDefault();
      
      const fields = [
        'itemCode', 'itemName', 'uom', 'hsCode', 'qty', 'rate', 
        'exValue', 'gst', 'gstAmount', 'value'
      ];
      
      if (fieldIndex === fields.length - 1) {
        if (rowIndex === tableRows.length - 1) {
          addNewRow();
          setTimeout(() => {
            const nextRow = rowIndex + 1;
            const nextField = 0;
            if (tableRefs.current[nextRow] && tableRefs.current[nextRow][nextField]) {
              tableRefs.current[nextRow][nextField]?.focus();
            }
          }, 50);
        } else {
          const nextRow = rowIndex + 1;
          const nextField = 0;
          if (tableRefs.current[nextRow] && tableRefs.current[nextRow][nextField]) {
            tableRefs.current[nextRow][nextField]?.focus();
          }
        }
      } else {
        const nextField = fieldIndex + 1;
        if (tableRefs.current[rowIndex] && tableRefs.current[rowIndex][nextField]) {
          tableRefs.current[rowIndex][nextField]?.focus();
        }
      }
    }
    
    if (e.key === 'Enter') {
      e.preventDefault();
      
      const fields = [
        'itemCode', 'itemName', 'uom', 'hsCode', 'qty', 'rate', 
        'exValue', 'gst', 'gstAmount', 'value'
      ];
      
      if (fieldIndex === fields.length - 1) {
        if (rowIndex === tableRows.length - 1) {
          addNewRow();
          setTimeout(() => {
            const nextRow = rowIndex + 1;
            const nextField = 0;
            if (tableRefs.current[nextRow] && tableRefs.current[nextRow][nextField]) {
              tableRefs.current[nextRow][nextField]?.focus();
            }
          }, 50);
        } else {
          const nextRow = rowIndex + 1;
          const nextField = 0;
          if (tableRefs.current[nextRow] && tableRefs.current[nextRow][nextField]) {
            tableRefs.current[nextRow][nextField]?.focus();
          }
        }
      } else {
        const nextField = fieldIndex + 1;
        if (tableRefs.current[rowIndex] && tableRefs.current[rowIndex][nextField]) {
          tableRefs.current[rowIndex][nextField]?.focus();
        }
      }
    }
  };

  const handleAdd = async () => {
    setIsLoading(true);
    setActiveButton("Add");
    
    setInvoiceData({
      invoiceNo: "",
      transactionNo: "",
      invoiceDate: new Date().toLocaleDateString('en-GB'),
      scenario: "SN001",
      customerNo: "",
      customerDetails: "",
      termsOfSales: "",
    });
    
    setFbrInvoiceNumber("");
    
    setTableRows([{
      srNo: 1,
      itemCode: "",
      itemName: "",
      uom: "",
      hsCode: "",
      qty: "",
      rate: "",
      exValue: "",
      discount: "",
      netSaleValue: "",
      gst: "",
      gstAmount: "",
      value: ""
    }]);
    
    setTotalValues({
      totalQty: "0.00",
      totalExValue: "0.00",
      totalDiscount: "0.00",
      totalNetSale: "0.00",
      totalGST: "0.00",
      totalValue: "0.00"
    });
    
    setIsEditing(true);
    await getNextInvoiceNumber();
    setIsLoading(false);
  };

  const handleSave = async () => {
    if (!invoiceData.customerNo) {
      toast.error("Customer number is required");
      return;
    }

    const hasValidRows = tableRows.some(row => row.itemCode && row.itemCode.trim() !== "");
    if (!hasValidRows) {
      toast.error("At least one item with Item Code is required");
      return;
    }

    setIsLoading(true);
    setIsSaving(true);

    try {
      const dateParts = invoiceData.invoiceDate.split('/');
      const formattedDate = `${dateParts[2]}-${dateParts[1]}-${dateParts[0]}`;

      const validRows = tableRows.filter(row => row.itemCode && row.itemCode.trim() !== "");
      
      const calculatedTotals = validRows.reduce((acc, row) => ({
        totalQty: acc.totalQty + (parseFloat(row.qty) || 0),
        totalExValue: acc.totalExValue + (parseFloat(row.exValue) || 0),
        totalDiscount: acc.totalDiscount + (parseFloat(row.discount) || 0),
        totalNetSale: acc.totalNetSale + (parseFloat(row.netSaleValue) || 0),
        totalGST: acc.totalGST + (parseFloat(row.gstAmount) || 0),
        totalValue: acc.totalValue + (parseFloat(row.value) || 0)
      }), {
        totalQty: 0,
        totalExValue: 0,
        totalDiscount: 0,
        totalNetSale: 0,
        totalGST: 0,
        totalValue: 0
      });

      const payload = {
        InvoiceNo: invoiceData.invoiceNo && invoiceData.invoiceNo !== "0" 
          ? parseInt(invoiceData.invoiceNo) 
          : 0,
        InvoiceDate: formattedDate,
        Scenario: invoiceData.scenario,
        CustomerNo: invoiceData.customerNo,
        CustomerDetails: invoiceData.customerDetails,
        TermsOfSales: invoiceData.termsOfSales,
        TotalQty: calculatedTotals.totalQty,
        TotalExValue: calculatedTotals.totalExValue,
        TotalDiscount: calculatedTotals.totalDiscount,
        TotalNetSale: calculatedTotals.totalNetSale,
        TotalGST: calculatedTotals.totalGST,
        TotalValue: calculatedTotals.totalValue,
        Children: validRows.map((row) => ({
          ItemCode: row.itemCode,
          Qty: parseFloat(row.qty) || 0,
          Rate: parseFloat(row.rate) || 0,
          ExValue: parseFloat(row.exValue) || 0,
          Discount: parseFloat(row.discount) || 0,
          NetSaleValue: parseFloat(row.netSaleValue) || 0,
          GST: parseFloat(row.gst) || 0,
          GSTAmount: parseFloat(row.gstAmount) || 0,
          Value: parseFloat(row.value) || 0
        }))
      };

      await getUserStatus("Login");
      
      const response = await axios.post(
        `${config.baseURL}DigitalInvoicing/SaveSalesInvoice`,
        payload,
        { timeout: 30000 }
      );

      if (response.data.success) {
        toast.success(response.data.message);
        
        if (!invoiceData.invoiceNo || invoiceData.invoiceNo === "0" || invoiceData.invoiceNo === "") {
          setInvoiceData(prev => ({
            ...prev,
            invoiceNo: response.data.invoiceNo.toString(),
            transactionNo: response.data.transactionNo?.toString() || ""
          }));
        } else {
          if (response.data.transactionNo) {
            setInvoiceData(prev => ({
              ...prev,
              transactionNo: response.data.transactionNo.toString()
            }));
          }
        }
        
        setActiveButton("Save");
        setIsEditing(false);
      } else {
        toast.error(response.data.message || "Failed to save invoice");
      }
    } catch (error: any) {
      console.error("Error saving invoice:", error);
      
      if (error.response) {
        if (error.response.data && error.response.data.message) {
          toast.error(error.response.data.message);
        } else if (typeof error.response.data === 'string') {
          toast.error(error.response.data);
        } else {
          toast.error(`Server error: ${error.response.status}`);
        }
      } else if (error.request) {
        toast.error("No response from server. Please check your connection.");
      } else {
        toast.error(error.message || "Failed to save invoice");
      }
    } finally {
      setIsLoading(false);
      setIsSaving(false);
    }
  };

  const handleUploadInvoice = async () => {
    const invoiceNumber = invoiceData.invoiceNo;
    const transactionNo = invoiceData.transactionNo;
    
    if (!invoiceNumber || invoiceNumber.toString().trim() === "") {
      toast.error("Please enter or select an Invoice No first");
      return;
    }

    if (!invoiceData.scenario) {
      toast.error("Please select a scenario");
      return;
    }

    if (!transactionNo) {
      toast.error("Please save the invoice first before uploading");
      return;
    }

    if (fbrInvoiceNumber) {
      toast.warning("Invoice has already been uploaded to FBR");
      return;
    }

    setIsLoading(true);
    setIsUploading(true);
    toast.info("Uploading invoice to FBR...");

    try {
      await getUserStatus("Login");

      const response = await axios.post(
        `${config.baseURL}DigitalInvoicing/UploadToFBR/${transactionNo}`,
        null,
        {
          params: {
            scenario: invoiceData.scenario,
            tokenId: ""
          },
          timeout: 60000
        }
      );

      if (response.data.success) {
        toast.success(response.data.message || "Invoice uploaded to FBR successfully!");
        
        if (response.data.fbrInvoiceNumber) {
          setFbrInvoiceNumber(response.data.fbrInvoiceNumber);
        }
        
        await handleInvoiceNoSearch();
      } else {
        toast.error(response.data.message || "Failed to upload invoice to FBR");
      }
    } catch (error: any) {
      console.error("Error uploading invoice to FBR:", error);
      
      if (error.response?.data) {
        if (error.response.data.message) {
          toast.error(error.response.data.message);
        } else if (typeof error.response.data === 'string') {
          toast.error(error.response.data);
        } else {
          toast.error("Failed to upload invoice to FBR");
        }
      } else if (error.request) {
        toast.error("No response from server. Please check your connection.");
      } else {
        toast.error(error.message || "Failed to upload invoice to FBR");
      }
    } finally {
      setIsLoading(false);
      setIsUploading(false);
    }
  };

  const handleRefresh = () => {
    setIsLoading(true);
    setInvoiceData({
      invoiceNo: "",
      transactionNo: "",
      invoiceDate: new Date().toLocaleDateString('en-GB'),
      scenario: "SN001",
      customerNo: "",
      customerDetails: "",
      termsOfSales: "",
    });
    setFbrInvoiceNumber("");
    setTableRows([{
      srNo: 1,
      itemCode: "",
      itemName: "",
      uom: "",
      hsCode: "",
      qty: "",
      rate: "",
      exValue: "",
      discount: "",
      netSaleValue: "",
      gst: "",
      gstAmount: "",
      value: ""
    }]);
    setTotalValues({
      totalQty: "0.00",
      totalExValue: "0.00",
      totalDiscount: "0.00",
      totalNetSale: "0.00",
      totalGST: "0.00",
      totalValue: "0.00"
    });
    setActiveButton("Refresh");
    toast.info("Form has been refreshed");
    setIsLoading(false);
  };

  const handleEdit = () => {
    setIsEditing(true);
    setActiveButton("Edit");
    
    setTimeout(() => {
      if (invoiceNoRef.current) {
        invoiceNoRef.current.focus();
      }
    }, 100);
  };

  const handleDelete = () => {
    setActiveButton("Delete");
    toast.warning("Delete functionality to be implemented");
  };

  const handleExit = () => {
    navigate("/");
  };

  const handleViewReport = async () => {
    try {
      const invoiceNumber = invoiceData.invoiceNo;
      
      if (!invoiceNumber || invoiceNumber.toString().trim() === "") {
        toast.error("Please enter or select an Invoice No first");
        return;
      }
      
      setIsLoading(true);
      setIsGeneratingPDF(true);
      toast.info("Generating PDF...");
      
      await getUserStatus("Login");
      
      const response = await axios.get(
        `${config.baseURL}DigitalInvoicing/SalesInvoice`,
        { 
          params: { invoiceno: invoiceNumber },
          responseType: "blob", 
          timeout: 300000 
        }
      );

      if (response.status === 200) {
        const pdfBlob = new Blob([response.data], { type: "application/pdf" });
        const pdfUrl = URL.createObjectURL(pdfBlob);
        window.open(pdfUrl, "_blank");
        
        setTimeout(() => {
          URL.revokeObjectURL(pdfUrl);
        }, 100);
        
        toast.success(`PDF generated for Invoice No: ${invoiceNumber}`);
      }
    } catch (error: any) {
      console.error("Error opening Sales Invoice:", error);
      
      if (error.response?.status === 404) {
        toast.error(`Invoice No ${invoiceData.invoiceNo} not found`);
      } else if (error.response?.data) {
        try {
          const reader = new FileReader();
          reader.onload = () => {
            try {
              const errorData = JSON.parse(reader.result as string);
              toast.error(errorData.message || "Failed to generate PDF");
            } catch {
              toast.error("Failed to generate PDF");
            }
          };
          reader.readAsText(error.response.data);
        } catch {
          toast.error("Failed to generate PDF");
        }
      } else if (error.code === 'ECONNABORTED') {
        toast.error("Request timeout. Please try again.");
      } else {
        toast.error("Failed to generate PDF");
      }
    } finally {
      setIsLoading(false);
      setIsGeneratingPDF(false);
    }
  };

  const buttons = [
    {
      icon: <FiPlus className="lg:text-lg" />,
      label: "Add",
      onClick: handleAdd,
      disabled: isLoading,
      color: "text-emerald-600",
      bgHover: "hover:bg-emerald-50",
      activeBg: "bg-gradient-to-r from-emerald-500 to-emerald-600"
    },
    {
      icon: <FiSave className="lg:text-lg" />,
      label: "Save",
      onClick: handleSave,
      disabled: isSaving,
      color: "text-blue-600",
      bgHover: "hover:bg-blue-50",
      activeBg: "bg-gradient-to-r from-blue-500 to-blue-600"
    },
    {
      icon: <FiEdit className="lg:text-lg" />,
      label: "Edit",
      onClick: handleEdit,
      disabled: isLoading,
      color: "text-amber-600",
      bgHover: "hover:bg-amber-50",
      activeBg: "bg-gradient-to-r from-amber-500 to-amber-600"
    },
    {
      icon: <FiTrash2 className="lg:text-lg" />,
      label: "Delete",
      onClick: handleDelete,
      disabled: isLoading,
      color: "text-red-600",
      bgHover: "hover:bg-red-50",
      activeBg: "bg-gradient-to-r from-red-500 to-red-600"
    },
    {
      icon: <FiRefreshCw className={`lg:text-lg ${isLoading ? 'animate-spin' : ''}`} />,
      label: "Refresh",
      onClick: handleRefresh,
      disabled: isLoading,
      color: "text-teal-600",
      bgHover: "hover:bg-teal-50",
      activeBg: "bg-gradient-to-r from-teal-500 to-teal-600"
    },
    {
      icon: <FiXCircle className="lg:text-lg" />,
      label: "Exit",
      onClick: handleExit,
      disabled: isLoading,
      color: "text-gray-600",
      bgHover: "hover:bg-gray-100",
      activeBg: "bg-gradient-to-r from-gray-500 to-gray-600"
    },
  ];

  const tableFields = [
    { key: 'itemCode', label: 'Item Code', type: 'text', width: '90px' },
    { key: 'itemName', label: 'Item Name', type: 'text', width: '130px' },
    { key: 'uom', label: 'UOM', type: 'text', width: '60px' },
    { key: 'hsCode', label: 'HS Code', type: 'text', width: '80px' },
    { key: 'qty', label: 'Qty', type: 'number', width: '60px' },
    { key: 'rate', label: 'Rate', type: 'number', width: '70px' },
    { key: 'exValue', label: 'Ex Value', type: 'text', width: '80px' },
    { key: 'gst', label: 'GST %', type: 'number', width: '60px' },
    { key: 'gstAmount', label: 'GST Amt', type: 'text', width: '70px' },
    { key: 'value', label: 'Value', type: 'text', width: '80px' },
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
      <Navbar title="Sale Invoice" />
      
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
      
      {/* Item Selection Modal */}
      {showItemModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl w-[650px] max-h-[550px] flex flex-col border border-white/30">
            <div className="flex justify-between items-center p-4 border-b bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 rounded-t-2xl">
              <h3 className="text-white font-semibold text-lg flex items-center gap-2">
                <FiPackage className="text-white" />
                Select Item
              </h3>
              <button
                onClick={() => setShowItemModal(false)}
                className="text-white/80 hover:text-white transition-colors"
              >
                <FiX size={20} />
              </button>
            </div>
            
            <div className="p-4 border-b">
              <div className="relative">
                <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by Item Code, Name or HS Code..."
                  value={itemSearchTerm}
                  onChange={(e) => setItemSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white/50"
                  autoFocus
                />
              </div>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4">
              {isLoadingItems ? (
                <div className="text-center py-8 text-gray-500">Loading items...</div>
              ) : filteredItems.length === 0 ? (
                <div className="text-center py-8 text-gray-500">No items found</div>
              ) : (
                <table className="w-full border-collapse">
                  <thead className="sticky top-0 bg-gray-50">
                    <tr>
                      <th className="p-2 text-left text-xs font-semibold border rounded-l-lg">Item Code</th>
                      <th className="p-2 text-left text-xs font-semibold border">Item Name</th>
                      <th className="p-2 text-left text-xs font-semibold border">HS Code</th>
                      <th className="p-2 text-left text-xs font-semibold border rounded-r-lg">UOM</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredItems.map((item) => (
                      <tr
                        key={item.itemCode}
                        onClick={() => selectItem(item)}
                        className="cursor-pointer hover:bg-indigo-50 transition-colors"
                      >
                        <td className="p-2 border text-xs">{item.itemCode}</td>
                        <td className="p-2 border text-xs">{item.itemName}</td>
                        <td className="p-2 border text-xs">{item.hsCode || '-'}</td>
                        <td className="p-2 border text-xs">{item.itemUnit || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
            
            <div className="p-4 border-t flex justify-end">
              <button
                onClick={() => setShowItemModal(false)}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition-all"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Button Bar - Compact Horizontal */}
      <div className="relative z-10 flex flex-wrap justify-center gap-2 mt-4 px-4">
        {buttons.map(({ icon, label, onClick, disabled, color, bgHover, activeBg }) => (
          <button
            key={label}
            onClick={onClick}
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

      {/* Two Column Cards Layout */}
      <div className="relative z-10 w-full max-w-[1600px] m-auto mt-6 px-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Left Card - Invoice Details */}
          <div className="bg-white/90 backdrop-blur-xl rounded-xl shadow-lg border border-white/30 p-4">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-4">
                <label className="text-gray-700 text-sm font-semibold">Invoice No:</label>
                <div className="flex">
                  <input
                    ref={invoiceNoRef}
                    type="text"
                    name="invoiceNo"
                    value={invoiceData.invoiceNo}
                    onChange={handleInputChange}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === 'Tab') {
                        if (invoiceData.invoiceNo && invoiceData.invoiceNo !== "0" && invoiceData.invoiceNo !== "") {
                          handleInvoiceNoSearch();
                        }
                      }
                    }}
                    disabled={!isEditing && !isSearching}
                    className="w-[120px] px-2 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white/50"
                    placeholder="Auto"
                  />
                </div>
              </div>

              <div className="flex items-center gap-4">
                <label className="text-gray-700 text-sm ml-6 font-semibold">Date:</label>
                <input
                  type="text"
                  name="invoiceDate"
                  value={invoiceData.invoiceDate}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  className="w-[120px] px-2 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white/50"
                />
              </div>

              <div className="flex items-center gap-4">
                <label className="text-gray-700 text-sm ml-6 font-semibold">Scenario:</label>
                <select
                  name="scenario"
                  value={invoiceData.scenario}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  className="w-[120px] px-2 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white/50"
                >
                  <option value="SN001">SN001</option>
                  <option value="SN002">SN002</option>
                  <option value="SN003">SN003</option>
                  <option value="SN005">SN005</option>
                  <option value="SN006">SN006</option>
                  <option value="SN007">SN007</option>
                  <option value="SN008">SN008</option>
                  <option value="SN016">SN016</option>
                  <option value="SN017">SN017</option>
                  <option value="SN018">SN018</option>
                  <option value="SN019">SN019</option>
                  <option value="SN024">SN024</option>
                  <option value="SN026">SN026</option>
                  <option value="SN027">SN027</option>
                  <option value="SN028">SN028</option>
                </select>
              </div>
            </div>
          </div>

          {/* Right Card - Customer Details */}
          <div className="bg-white/90 backdrop-blur-xl rounded-xl shadow-lg border border-white/30 p-4">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                {/* <FiUser className="text-indigo-500 text-sm" /> */}
                <label className="text-gray-700 text-sm font-semibold w-24">Customer:</label>
                <input
                  type="text"
                  name="customerNo"
                  value={invoiceData.customerNo}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  placeholder="Number"
                  className="w-[90px] px-2 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white/50"
                />
                <input
                  type="text"
                  name="customerDetails"
                  value={invoiceData.customerDetails}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  placeholder="Customer Details"
                  className="flex-1 px-2 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white/50"
                />
              </div>

              <div className="flex items-center gap-2">
                <label className="text-gray-700 text-sm font-semibold w-24">Terms of Sales:</label>
                <input
                  type="text"
                  name="termsOfSales"
                  value={invoiceData.termsOfSales}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  placeholder="Enter terms"
                  className="flex-1 px-2 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white/50"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Table Section */}
        <div className="mt-6 bg-white/90 backdrop-blur-xl rounded-xl shadow-lg border border-white/30 overflow-x-auto">
          <div className="p-4">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-gradient-to-r from-indigo-100 to-purple-100">
                  <th className="p-2 text-left text-xs font-semibold border rounded-l-lg w-[40px]">Sr No</th>
                  {tableFields.map(field => (
                    <th key={field.key} className="p-2 text-left text-xs font-semibold border" style={{ width: field.width }}>
                      {field.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {tableRows.map((row, rowIndex) => (
                  <tr key={rowIndex} className="hover:bg-indigo-50/50 transition-colors">
                    <td className="p-1 border text-xs text-center">{row.srNo}</td>
                    {tableFields.map((field, fieldIndex) => (
                      <td key={field.key} className="p-1 border">
                        <input
                          ref={el => {
                            if (!tableRefs.current[rowIndex]) {
                              tableRefs.current[rowIndex] = [];
                            }
                            tableRefs.current[rowIndex][fieldIndex] = el;
                          }}
                          type={field.type}
                          value={row[field.key] || ''}
                          onChange={(e) => handleTableInputChange(rowIndex, field.key, e.target.value)}
                          onKeyDown={(e) => handleKeyDown(e, rowIndex, fieldIndex)}
                          onClick={() => {
                            if (field.key === 'itemCode' && isEditing) {
                              openItemModal(rowIndex);
                            }
                          }}
                          disabled={!isEditing}
                          className="w-full h-[32px] px-2 border border-gray-200 rounded text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white/50"
                          style={{ textAlign: field.type === 'number' ? 'right' : 'left' }}
                          placeholder={field.key === 'itemCode' ? "Click to select" : ""}
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Bottom Total Boxes */}
        <div className="mt-4 bg-white/90 backdrop-blur-xl rounded-xl shadow-lg  overflow-x-auto">
          <div className="p-4">
            <table className="w-full border-collapse">
              <tbody>
                {/* <tr className="bg-gradient-to-r from-indigo-50 to-purple-50"> */}
                  <td className="p-0 border-0" style={{ width: '40px' }}></td>
                  <td className="p-0 border-0" style={{ width: '90px' }}></td>
                  <td className="p-0 border-0" style={{ width: '130px' }}></td>
                  <td className="p-0 border-0" style={{ width: '60px' }}></td>
                  <td className="p-0 border-0" style={{ width: '80px' }}></td>
                  <td className="p-0 border-0" style={{ width: '60px' }}>
                    <div className="bg-blue-500 text-white rounded-lg h-[32px] flex items-center justify-center text-xs font-bold shadow-md">
                      Qty: {totalValues.totalQty}
                    </div>
                  </td>
                  <td className="p-0 border-0" style={{ width: '70px' }}></td>
                  <td className="p-0 border-0" style={{ width: '80px' }}>
                    <div className="bg-blue-500 text-white rounded-lg h-[32px] flex items-center justify-center text-xs font-bold shadow-md">
                      Ex Val: {totalValues.totalExValue}
                    </div>
                  </td>
                  <td className="p-0 border-0" style={{ width: '60px' }}></td>
                  <td className="p-0 border-0" style={{ width: '70px' }}>
                    <div className="bg-blue-500 text-white rounded-lg h-[32px] flex items-center justify-center text-xs font-bold shadow-md">
                      GST: {totalValues.totalGST}
                    </div>
                  </td>
                  <td className="p-0 border-0" style={{ width: '80px' }}>
                    <div className="bg-blue-500 text-white rounded-lg h-[32px] flex items-center justify-center text-xs font-bold shadow-md">
                      Total: {totalValues.totalValue}
                    </div>
                  </td>
                {/* </tr> */}
              </tbody>
            </table>
          </div>
        </div>

        {/* Report Buttons */}
        <div className="flex items-center justify-end gap-3 mt-4">
          <button
            onClick={handleViewReport}
            disabled={isGeneratingPDF}
            className={`flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-medium shadow-md transition-all hover:scale-105
              ${isGeneratingPDF 
                ? 'bg-gray-400 cursor-not-allowed opacity-50' 
                : 'bg-gradient-to-r from-indigo-500 to-purple-500 text-white hover:shadow-lg'
              }`}
          >
            <FiFileText className="text-sm" />
            {isGeneratingPDF ? 'Generating...' : 'View Report'}
          </button>
          
          <button
            onClick={handleUploadInvoice}
            disabled={isUploading || !invoiceData.invoiceNo || !invoiceData.transactionNo || !!fbrInvoiceNumber}
            className={`flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-medium shadow-md transition-all hover:scale-105
              ${isUploading || !invoiceData.invoiceNo || !invoiceData.transactionNo || fbrInvoiceNumber
                ? 'bg-gray-400 cursor-not-allowed opacity-50' 
                : 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:shadow-lg'
              }`}
          >
            {isUploading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                Uploading...
              </>
            ) : (
              <>
                <FiUpload className="text-sm" />
                {fbrInvoiceNumber ? 'Already Uploaded' : 'Upload Invoice'}
              </>
            )}
          </button>
          
          {fbrInvoiceNumber && (
            <div className="flex items-center gap-1 px-3 py-1.5 bg-green-100 text-green-700 rounded-lg text-xs font-semibold">
              <FiCheckCircle className="w-3 h-3" />
              FBR Ref: {fbrInvoiceNumber}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SalesInvoice;