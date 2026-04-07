import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Navbar from "@/components/Navbar";
import config from "../config";
import { FiArrowLeft, FiDownload } from "react-icons/fi";
import { getUserStatus } from "@/userUtils";

interface PrfSummaryItem {
  prfNo: number;
  prfDate: string | null;
  location: string;
  prfType: string;
  paymentType: string;
  credit_Days: number | null;
  totalPrize: number;
  approvalStatus?: boolean;
  ceoApproval?: boolean;
  accountApproval?: boolean;
}

interface PendingCategory {
  data: PrfSummaryItem[];
  totalRecords: number;
  grandTotal: number;
}

interface PendingResponse {
  success: boolean;
  managerPending?: PendingCategory;
  ceoPending?: PendingCategory;
  accountsPending?: PendingCategory;
  totalPending?: number;
  data?: PrfSummaryItem[];
  totalRecords?: number;
  grandTotal?: number;
  userId: string;
  userRole: string;
  Error?: string;
}

interface UserData {
  UserName: string;
  UserId: string;
  Designation: string;
  UserLevel: string;
  Manager: string;
  [key: string]: any;
}

const TotalPrf: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [loading, setLoading] = useState<boolean>(true);
  const [prfList, setPrfList] = useState<PrfSummaryItem[]>([]);
  const [filteredList, setFilteredList] = useState<PrfSummaryItem[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [filterType, setFilterType] = useState<string>("all");
  const [managerFilter, setManagerFilter] = useState<string>("all");
  const [managerList, setManagerList] = useState<string[]>([]);
  const [loadingManagers, setLoadingManagers] = useState(false);
  const [sortConfig, setSortConfig] = useState<{
    key: keyof PrfSummaryItem;
    direction: 'asc' | 'desc';
  }>({ key: 'prfDate', direction: 'desc' });
  const [grandTotal, setGrandTotal] = useState<number>(0);
  const [currentFilter, setCurrentFilter] = useState<string>(
    () => (location.state as { filter?: string })?.filter || "all"
  );
  const [apiError, setApiError] = useState<string>("");
  const [userRole, setUserRole] = useState<string | null>(null);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [pendingCategories, setPendingCategories] = useState<{
    managerPending: PendingCategory | null;
    ceoPending: PendingCategory | null;
    accountsPending: PendingCategory | null;
  }>({
    managerPending: null,
    ceoPending: null,
    accountsPending: null
  });
  const [activePendingCategory, setActivePendingCategory] = useState<string>("manager");
  const fetchManagers = async () => {
    setLoadingManagers(true);
    try {
      const URL = `${config.baseURL}Login/GetManagerUserIdsAsync`;
      const response = await axios.get(URL);
      if (response.status === 200) {
        setManagerList(response.data);
        console.log("Manager list loaded:", response.data);
      }
    } catch (err) {
      console.error("Failed to load manager list:", err);
      toast.error("Failed to load manager list");
    } finally {
      setLoadingManagers(false);
    }
  };
  const fetchApprovedPrfsByManager = async (managerId: string) => {
    try {
      const currentUserId = sessionStorage.getItem("userId");
      
      console.log(`Fetching approved PRFs for manager: ${managerId}`);
      
      if (!currentUserId) {
        console.error("No user ID found in session");
        toast.error("User session expired. Please login again.");
        return null;
      }
      const URL = `${config.baseURL}PRF/GetApprovedPrfSummary?userId=${managerId}&userRole=Manager&t=${new Date().getTime()}`;
      
      const response = await axios.get(URL);
      console.log("Approved PRFs by manager response:", response.data);
      return response.data;
      
    } catch (error: any) {
      console.error(`Error fetching approved PRFs for manager ${managerId}:`, error);
      throw error;
    }
  };
  useEffect(() => {
    loadUserData();
    fetchManagers();
  }, []);

  const loadUserData = async () => {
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
        
        setUserData(userData);
        setUserRole(userData.Designation);
        console.log("User data loaded in TotalPrf:", userData);
        console.log("User role set to:", userData.Designation);
      } else {
        // Fallback to session storage if API fails
        const role = sessionStorage.getItem("Designation");
        setUserRole(role);
        console.log("User role from session storage (fallback):", role);
      }
    } catch (error) {
      console.error("Failed to load user data in TotalPrf:", error);
      // Fallback to session storage
      const role = sessionStorage.getItem("Designation");
      setUserRole(role);
      console.log("User role from session storage (error fallback):", role);
    }
  };

  useEffect(() => {
    console.log("Fetching data for filter:", currentFilter);
    fetchDataBasedOnFilter();
  }, [currentFilter]);

  useEffect(() => {
    filterAndSortData();
  }, [prfList, searchTerm, filterType, managerFilter, sortConfig]);

  const fetchAllPrfs = async () => {
    try {
      const currentUserId = sessionStorage.getItem("userId") || userData?.UserId;
      const userLevel = userRole;
      
      if (!currentUserId) {
        console.error("No user ID found");
        throw new Error("User ID not found");
      }

      const response = await axios.get(
        `${config.baseURL}PRF/GetAllPrfSummary?userId=${currentUserId}&userRole=${userLevel || ''}`
      );
      
      console.log("API Response:", response.data);
      return response.data;
      
    } catch (error) {
      console.error("Error fetching PRF summary:", error);
      throw error;
    }
  };

  const fetchApprovedPrfs = async () => {
    try {
      const currentUserId = sessionStorage.getItem("userId") || userData?.UserId;
      const userLevel = userRole;
      
      console.log("Fetching approved PRFs for user:", currentUserId);
      console.log("User role:", userLevel);
      
      if (!currentUserId) {
        console.error("No user ID found in session");
        toast.error("User session expired. Please login again.");
        return null;
      }

      const URL = `${config.baseURL}PRF/GetApprovedPrfSummary?userId=${currentUserId}&userRole=${userLevel || ''}&t=${new Date().getTime()}`;
      console.log("Fetching approved PRFs:", URL);
      
      const response = await axios.get(URL);
      console.log("Approved PRFs response:", response.data);
      return response.data;
      
    } catch (error: any) {
      console.error("Error fetching approved PRFs:", error);
      console.error("Error response:", error.response?.data);
      throw error;
    }
  };

  const fetchPendingPrfs = async () => {
    try {
      const currentUserId = sessionStorage.getItem("userId") || userData?.UserId;
      const userLevel = userRole;
      
      console.log("Fetching pending PRFs for user:", currentUserId);
      console.log("User role:", userLevel);
      
      if (!currentUserId) {
        console.error("No user ID found in session");
        toast.error("User session expired. Please login again.");
        return null;
      }

      const URL = `${config.baseURL}PRF/GetPendingPrfSummary?userId=${currentUserId}&userRole=${userLevel || ''}&t=${new Date().getTime()}`;
      console.log("Fetching pending PRFs:", URL);
      
      const response = await axios.get(URL);
      console.log("Pending PRFs response:", response.data);
      return response.data;
      
    } catch (error: any) {
      console.error("Error fetching pending PRFs:", error);
      console.error("Error response:", error.response?.data);
      throw error;
    }
  };

  // Function to switch between pending categories for Accounts user
  const switchPendingCategory = (category: string) => {
    setActivePendingCategory(category);
    if (category === "manager" && pendingCategories.managerPending) {
      setPrfList(pendingCategories.managerPending.data);
      setGrandTotal(pendingCategories.managerPending.grandTotal);
    } else if (category === "ceo" && pendingCategories.ceoPending) {
      setPrfList(pendingCategories.ceoPending.data);
      setGrandTotal(pendingCategories.ceoPending.grandTotal);
    } else if (category === "accounts" && pendingCategories.accountsPending) {
      setPrfList(pendingCategories.accountsPending.data);
      setGrandTotal(pendingCategories.accountsPending.grandTotal);
    }
  };

  const fetchDataBasedOnFilter = async () => {
    setLoading(true);
    setApiError("");
    
    try {
      console.log("Starting fetch for filter:", currentFilter);
      
      let response;
      
      // Handle specific pending category filters
      if (["manager-pending", "ceo-pending", "accounts-pending"].includes(currentFilter)) {
        // For all pending categories, call the same pending API
        response = await fetchPendingPrfs();
      } else {
        // Handle other filters as before
        switch(currentFilter) {
          case "approved":
            response = await fetchApprovedPrfs();
            break;
          case "pending":
            response = await fetchPendingPrfs();
            break;
          default:
            response = await fetchAllPrfs();
        }
      }
      
      console.log("API Response:", response);
      
      // Check if response is null (session expired)
      if (response === null) {
        setLoading(false);
        return;
      }
      
      if (response?.success) {
        // Check if this is the pending response with categories (for Accounts user)
        if (response.managerPending && response.ceoPending && response.accountsPending) {
          // Store all pending categories
          setPendingCategories({
            managerPending: response.managerPending,
            ceoPending: response.ceoPending,
            accountsPending: response.accountsPending
          });
          
          // Set the active category based on the filter
          if (currentFilter === "manager-pending") {
            setActivePendingCategory("manager");
            setPrfList(response.managerPending.data);
            setGrandTotal(response.managerPending.grandTotal);
          } else if (currentFilter === "ceo-pending") {
            setActivePendingCategory("ceo");
            setPrfList(response.ceoPending.data);
            setGrandTotal(response.ceoPending.grandTotal);
          } else if (currentFilter === "accounts-pending") {
            setActivePendingCategory("accounts");
            setPrfList(response.accountsPending.data);
            setGrandTotal(response.accountsPending.grandTotal);
          } else {
            // Default to manager pending for generic "pending" filter
            setActivePendingCategory("manager");
            setPrfList(response.managerPending.data);
            setGrandTotal(response.managerPending.grandTotal);
          }
          
          console.log("Loaded pending categories:", {
            manager: response.managerPending.totalRecords,
            ceo: response.ceoPending.totalRecords,
            accounts: response.accountsPending.totalRecords,
            total: response.totalPending
          });
        } else {
          // Regular response with single Data array
          const data = response.data || [];
          console.log(`Returned ${data.length} records`);
          
          setPrfList(data);
          setGrandTotal(response.grandTotal || data.reduce((sum: number, item: any) => sum + (item.totalPrize || 0), 0));
          
          // Reset manager filter to "all" when new data is loaded
          setManagerFilter("all");
        }
      } else {
        console.error("API failed:", response?.Error);
        setApiError(response?.Error || "Failed to load data");
        toast.error(response?.Error || "Failed to load data");
        setPrfList([]);
        setGrandTotal(0);
      }
    } catch (error: any) {
      console.error(`Error in fetchDataBasedOnFilter:`, error);
      const errorMsg = error.response?.data?.error || error.message || "Failed to load PRF data";
      setApiError(errorMsg);
      toast.error(errorMsg);
      setPrfList([]);
      setGrandTotal(0);
    } finally {
      setLoading(false);
    }
  };

  // Update filteredList whenever prfList changes
  useEffect(() => {
    setFilteredList(prfList);
  }, [prfList]);

  const formatNumber = (num: number): string => {
    if (num === 0) return "0";
    
    if (num >= 10000000) {
      const crores = num / 10000000;
      return crores % 1 === 0 ? `${crores} Cr` : `${crores.toFixed(1)} Cr`;
    }
    else if (num >= 1000000) {
      const millions = num / 1000000;
      return millions % 1 === 0 ? `${millions} M` : `${millions.toFixed(1)} M`;
    }
    else if (num >= 100000) {
      const lacs = num / 100000;
      return lacs % 1 === 0 ? `${lacs} Lac` : `${lacs.toFixed(1)} Lac`;
    }
    else if (num >= 1000) {
      const thousands = num / 1000;
      return thousands % 1 === 0 ? `${thousands}K` : `${thousands.toFixed(1)}K`;
    }
    else {
      return num.toString();
    }
  };

  const formatDate = (dateString: string | null): string => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-PK", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric"
    });
  };

  const filterAndSortData = () => {
    let filtered = [...prfList];
    
    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(item =>
        item.prfNo.toString().includes(searchTerm) ||
        item.location?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.prfType?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply payment type filter
    if (filterType !== "all") {
      filtered = filtered.filter(item => 
        item.paymentType?.toLowerCase() === filterType.toLowerCase()
      );
    }

    // Apply sorting
    filtered.sort((a, b) => {
      let aValue: any = a[sortConfig.key];
      let bValue: any = b[sortConfig.key];

      if (sortConfig.key === "prfDate") {
        aValue = a.prfDate ? new Date(a.prfDate).getTime() : 0;
        bValue = b.prfDate ? new Date(b.prfDate).getTime() : 0;
      }

      if (sortConfig.direction === "asc") {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    setFilteredList(filtered);
  };

  const handleSort = (key: keyof PrfSummaryItem) => {
    setSortConfig({
      key,
      direction: sortConfig.key === key && sortConfig.direction === 'asc' ? 'desc' : 'asc'
    });
  };

  const getSortIcon = (key: keyof PrfSummaryItem) => {
    if (sortConfig.key !== key) return "↕️";
    return sortConfig.direction === 'asc' ? "↑" : "↓";
  };

  const getPageTitle = () => {
    if (currentFilter === "manager-pending") {
      return "Manager Pending PRFs";
    } else if (currentFilter === "ceo-pending") {
      return "CEO Pending PRFs";
    } else if (currentFilter === "accounts-pending") {
      return "Accounts Pending PRFs";
    } else if (currentFilter === "pending" && userRole === "Accounts") {
      switch(activePendingCategory) {
        case "manager":
          return "Manager Pending PRFs";
        case "ceo":
          return "CEO Pending PRFs";
        case "accounts":
          return "Accounts Pending PRFs";
        default:
          return "Pending PRFs";
      }
    }
    
    switch(currentFilter) {
      case "approved":
        return "Approved PRFs";
      case "pending":
        return "Pending PRFs";
      default:
        return "All PRFs";
    }
  };

  const handleViewPRF = (prfNo: number) => {
    // Navigate to PRF details page
    // navigate(`/prf-details/${prfNo}`);
    console.log("View PRF:", prfNo);
  };

  const handleManagerChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedManager = e.target.value;
    setManagerFilter(selectedManager);
    
    if (selectedManager !== "all") {
      setLoading(true);
      try {
        const response = await fetchApprovedPrfsByManager(selectedManager);
        if (response?.success) {
          setPrfList(response.data || []);
          setGrandTotal(response.grandTotal || 0);
        } else {
          toast.error(response?.Error || "Failed to load manager's approved PRFs");
        }
      } catch (error) {
        console.error("Error fetching manager's approved PRFs:", error);
        toast.error("Failed to load manager's approved PRFs");
      } finally {
        setLoading(false);
      }
    } else {
      // Reload the original approved PRFs for the logged-in user
      setLoading(true);
      try {
        const response = await fetchApprovedPrfs();
        if (response?.success) {
          setPrfList(response.data || []);
          setGrandTotal(response.grandTotal || 0);
        }
      } catch (error) {
        console.error("Error reloading approved PRFs:", error);
      } finally {
        setLoading(false);
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-800 mb-2"></div>
          <p className="text-sm text-gray-700">Loading {getPageTitle()}...</p>
        </div>
      </div>
    );
  }

  // Check if this is the pending view for Accounts user with categories
  const isAccountsPendingView = currentFilter === "pending" && 
                                userRole === "Accounts" && 
                                pendingCategories.managerPending !== null;

  // Debug log to check conditions
  console.log("Render conditions in TotalPrf:", {
    currentFilter,
    userRole,
    userData: userData,
    showManagerDropdown: currentFilter === "approved" && userRole === "Accounts",
    managerListLength: managerList.length
  });

  return (
    <>
      <ToastContainer />
      <Navbar title={getPageTitle()} />
      
      <div className="p-4 bg-gray-50 min-h-screen">
        <div className="max-w-7xl mx-auto">
          
          {apiError && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
              <p className="font-bold">Error Loading Data</p>
              <p className="text-sm">{apiError}</p>
              <button 
                onClick={fetchDataBasedOnFilter}
                className="mt-2 px-3 py-1 bg-red-500 text-white text-sm rounded hover:bg-red-600"
              >
                Retry
              </button>
            </div>
          )}
          
          <div className="bg-white rounded-lg shadow-md p-4 mb-4">
            {/* Top Navigation Row */}
            <div className="flex flex-wrap justify-between items-center mb-4">
              <button
                onClick={() => navigate(-1)}
                className="flex items-center gap-2 px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
              >
                <FiArrowLeft /> Back
              </button>
              
              {/* Pending Category Tabs for Accounts User */}
              {isAccountsPendingView && (
                <div className="flex gap-2">
                  <button
                    onClick={() => switchPendingCategory("manager")}
                    className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                      activePendingCategory === "manager"
                        ? "bg-orange-500 text-white"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    Manager Pending ({pendingCategories.managerPending?.totalRecords || 0})
                  </button>
                  <button
                    onClick={() => switchPendingCategory("ceo")}
                    className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                      activePendingCategory === "ceo"
                        ? "bg-yellow-500 text-white"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    CEO Pending ({pendingCategories.ceoPending?.totalRecords || 0})
                  </button>
                  <button
                    onClick={() => switchPendingCategory("accounts")}
                    className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                      activePendingCategory === "accounts"
                        ? "bg-blue-500 text-white"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    Accounts Pending ({pendingCategories.accountsPending?.totalRecords || 0})
                  </button>
                </div>
              )}
              
              <div className="flex gap-4">
                <div className="text-center px-4 py-2 bg-blue-50 rounded-md">
                  <p className="text-xs text-gray-600">
                    {isAccountsPendingView 
                      ? `${activePendingCategory.charAt(0).toUpperCase() + activePendingCategory.slice(1)} Pending`
                      : `Total ${getPageTitle()}`}
                  </p>
                  <p className="text-xl font-bold text-blue-600">{filteredList.length}</p>
                </div>
                <div className="text-center px-4 py-2 bg-green-50 rounded-md">
                  <p className="text-xs text-gray-600">Total Amount</p>
                  <p className="text-xl font-bold text-green-600">{formatNumber(grandTotal)}</p>
                </div>
              </div>
            </div>
            
            {/* Search and Filter Controls */}
            <div className="flex justify-end items-center">
              {currentFilter === "approved" && userRole === "Accounts" && (
                <select
                  value={managerFilter}
                  onChange={handleManagerChange}
                  className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 min-w-[200px]"
                  disabled={loadingManagers}
                >
                  <option value="all">All Managers</option>
                  {loadingManagers ? (
                    <option value="" disabled>Loading managers...</option>
                  ) : managerList.length > 0 ? (
                    managerList.map((managerId) => (
                      <option key={managerId} value={managerId}>
                        {managerId}
                      </option>
                    ))
                  ) : (
                    <option value="" disabled>No managers found</option>
                  )}
                </select>
              )}
            </div>
          </div>

          {/* Table */}
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th 
                      onClick={() => handleSort('prfNo')}
                      className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                    >
                      PRF No {getSortIcon('prfNo')}
                    </th>
                    <th 
                      onClick={() => handleSort('prfDate')}
                      className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                    >
                      Date {getSortIcon('prfDate')}
                    </th>
                    <th 
                      onClick={() => handleSort('location')}
                      className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                    >
                      Campus {getSortIcon('location')}
                    </th>
                    <th 
                      onClick={() => handleSort('prfType')}
                      className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                    >
                      Type {getSortIcon('prfType')}
                    </th>
                    <th 
                      onClick={() => handleSort('paymentType')}
                      className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                    >
                      Payment {getSortIcon('paymentType')}
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Credit Days
                    </th>
                    <th 
                      onClick={() => handleSort('totalPrize')}
                      className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                    >
                      Total Prize {getSortIcon('totalPrize')}
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredList.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-gray-500">
                        No {isAccountsPendingView 
                          ? `${activePendingCategory} pending` 
                          : currentFilter !== "all" ? currentFilter : ""} PRF records found
                        {managerFilter !== "all" && currentFilter === "approved" && " for selected manager"}
                      </td>
                    </tr>
                  ) : (
                    filteredList.map((item) => (
                      <tr 
                        key={item.prfNo} 
                        className="hover:bg-gray-50 transition-colors cursor-pointer"
                        onClick={() => handleViewPRF(item.prfNo)}
                      >
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span className="text-sm font-medium text-blue-600">
                            {item.prfNo}
                          </span>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span className="text-sm text-gray-900">
                            {formatDate(item.prfDate)}
                          </span>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span className="text-sm text-gray-900">
                            {item.location || "N/A"}
                          </span>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                            item.prfType === 'IT' 
                              ? 'bg-purple-100 text-purple-800' 
                              : 'bg-blue-100 text-blue-800'
                          }`}>
                            {item.prfType || "N/A"}
                          </span>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                            item.paymentType?.toLowerCase() === 'cash'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-orange-100 text-orange-800'
                          }`}>
                            {item.paymentType || "N/A"}
                          </span>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span className="text-sm text-gray-900">
                            {item.credit_Days ? `${item.credit_Days} days` : "-"}
                          </span>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-right">
                          <span className="text-sm font-bold text-gray-900">
                            {formatNumber(item.totalPrize)}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
                <tfoot className="bg-gray-50">
                  <tr>
                    <td colSpan={6} className="px-4 py-3 text-right font-medium">
                      Total Amount:
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-blue-600">
                      {formatNumber(grandTotal)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default TotalPrf;