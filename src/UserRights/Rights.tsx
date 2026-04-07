import React, { useState, useEffect } from "react";
import axios from "axios";
import "tailwindcss/tailwind.css";
import config from "../config";
// import { SelectItemText } from "@radix-ui/react-select";

// Local interface for menu data
interface WebMenuDTO {
  menuId: number;
  menuName: string;
  software: string;
  visibility: boolean;
  canAdd: boolean;
  canEdit: boolean;
  canDelete: boolean;
}

interface SoftwareDTO {
  softwareName: string;
}

interface Site {
  id: string;
  site: string;
}

interface User {
  userId: string;
  userName: string;
}


// ... imports stay the same

// Interfaces stay the same

const Header: React.FC<{
  users: User[];
  sites: Site[];
  financialYears: string[];
  softwareList: SoftwareDTO[];
  selectedUserId: string;
  selectedSite: string;
  selectedFinancialYear: string;
  softwareName: string;
  onUserChange: (userId: string) => void;
  onSiteChange: (siteId: string, siteName: string) => void;
  onFinancialYearChange: (year: string) => void;
  onSoftwareChange: (softwareName: string) => void;
}> = ({
  users = [],
  sites = [],
  financialYears = [],
  softwareList = [],
  selectedUserId,
  selectedSite,
  selectedFinancialYear,
  softwareName,
  onUserChange,
  onSiteChange,
  onFinancialYearChange,
  onSoftwareChange,
}) => {
  const [currentSiteId, setCurrentSiteId] = useState(
    sessionStorage.getItem("SiteId") || ""
  );

  const handleUserChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const userId = e.target.value;
    onUserChange(userId);
    // sessionStorage.setItem("userId", userId);
  };

 const handleSiteChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
  const siteId = e.target.value;
  const siteName = sites.find((s) => s?.id?.toString() === siteId)?.site || "";
  onSiteChange(siteId, siteName);
  
};

  const handleFinancialYearChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const year = e.target.value;
    onFinancialYearChange(year);
   // sessionStorage.setItem("FinancialYear", year);
  };

  return (
    <nav className="bg-[#f9a51a] shadow py-3 px-36 flex flex-wrap gap-6" style={{ position: "fixed", width: "100%", top: 0 }}>
      
      {/* User Dropdown */}
      <div className="flex flex-col text-sm text-black">
        <label className="font-semibold mb-1 ml-1 text-white">User-ID</label>
        <select
          className="px-3 py-1 rounded border border-gray-300 shadow-sm"
          value={selectedUserId || ""}
          onChange={handleUserChange}
        >
          <option value="" disabled>
      --Select User--
    </option>
          {users.map((u) => (
            <option key={u.userId} value={u.userId}>
              {u.userId}
            </option>
          ))}
        </select>
      </div>

      {/* Site Dropdown */}
      <div className="flex flex-col text-sm text-black">
        <label className="font-semibold mb-1 ml-1 text-white">Site</label>
          <select
  className="px-3 py-1 rounded border border-gray-300 shadow-sm"
  value={selectedSite || ""}
  onChange={(e) => {
    const siteName = e.target.value;
    onSiteChange(siteName, siteName);
  }}
>
  <option value="" disabled>--Select Site--</option>
  {sites.map((s) => (
    <option key={s?.site} value={s?.site || ""}>
      {s?.site || ""}
    </option>
  ))}
</select>
      </div>

      {/* Financial Year */}
      {/* <div className="flex flex-col text-sm text-black">
        <label className="font-semibold mb-1 ml-1 text-white">Financial Year</label>
        <select
          className="px-3 py-1 rounded border border-gray-300 shadow-sm"
          value={selectedFinancialYear || ""}
          onChange={handleFinancialYearChange}
        >
           <option value="" disabled>
      --Select Year--
    </option>
          {financialYears.map((y) => (
  <option key={y} value={y.trim()}>
    {y}
  </option>
))}

        </select>
      </div> */}

      {/* Software */}
      <div className="flex flex-col text-sm text-black">
        <label htmlFor="software-select" className="font-semibold mb-1 ml-1 text-white">
          Software
        </label>
        <select
  id="software-select"
  className="px-3 py-1 rounded border border-gray-300 shadow-sm"
  value={softwareName || ""}
  onChange={(e) => onSoftwareChange(e.target.value)}
>
  <option value="" disabled>--Select Software--</option>
  {softwareList.map((sw) => (
    <option key={sw.softwareName} value={sw.softwareName}>
      {sw.softwareName}
    </option>
  ))}
</select>
      </div>
    </nav>
  );
};

const Rights: React.FC = () => {
  const [userId, setUserId] = useState("");
  const [financialYear, setFinancialYear] = useState("");
  const [site, setSite] = useState("");
  const [Level, setLevel] = useState(sessionStorage.getItem("Level") || "");

  const [financialYears, setFinancialYears] = useState<string[]>([]);
  const [sites, setSites] = useState<Site[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [softwareList, setSoftwareList] = useState<SoftwareDTO[]>([]);
  const [softwareName, setSoftwareName] = useState("Accounts");

  const [rows, setRows] = useState<WebMenuDTO[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState(userId);
  const [selectedFinancialYear, setSelectedFinancialYear] = useState(financialYear);
  const [selectedSite, setSelectedSite] = useState("");
  const [selectedSiteName, setSelectedSiteName] = useState(site);

useEffect(() => {
  Promise.all([
    // axios.get(`${config.baseURL}Login/GetFinancialYears`),
    axios.get(`${config.baseURL}Login/GetAllSites`),
    axios.get(`${config.baseURL}Login/GetAllUsers`),
    axios.get(`${config.baseURL}Login/GetSoftwaresList`),
  ]).then(([ st, us, sw]) => {


    // console.log("Financial Years Response:", fy);
    console.log("Sites Response:", st);
    console.log("Users Response:", us);
    console.log("Softwares Response:", sw);





    // setFinancialYears(fy.data?.map((f: any) => f?.financialYear?.toString().trim()) || []);
    setSites(st.data || []);
    setUsers(us.data || []);
    setSoftwareList(sw.data || []);

    // Directly set selectedSite to site name
    // const savedSiteName = sessionStorage.getItem("Site") || "";
    // if (savedSiteName && st.data.some((s: Site) => s?.site === savedSiteName)) {
    //   setSelectedSite(savedSiteName);
    // } else if (st.data?.length) {
    //   setSelectedSite(st.data[0].site || "");
    // }

       setSelectedSite("");
    setSoftwareName("");
  });
}, []);

useEffect(() => {
  console.log("Effect triggered with:", {
    selectedUserId,
    selectedFinancialYear,
    selectedSite,
    softwareName
  });

  if (!softwareName || !selectedUserId) return;

  setIsLoading(true);
  // const newURL="https://localhost:7190/api"

  axios
    .get(`${config.baseURL}UserRights/GetSavedUserRights`, {
      params: {
        userid: selectedUserId,
        // financialYear: selectedFinancialYear,
        site: selectedSite, // site name
        software: softwareName
      }
    })
    .then((res) => {
      if (Array.isArray(res.data) && res.data.length > 0) {
        // Saved rights found
        const mapped = res.data.map((item: any) => ({
          menuId: item.menuId,
          menuName: item.menuName,
          software: item.softwareName,
          visibility: item.visibility ?? false,
          canAdd: item.canAdd ?? false,
          canEdit: item.canEdit ?? false,
          canDelete: item.canDelete ?? false,
        }));
        setRows(mapped);
      } else {
     
        return axios.get(`${config.baseURL}UserRights/GetWebMenuTabs`, {
          params: { softwareName }
        }).then((res2) => {
          const mapped2 = res2.data.map((item: any) => ({
            menuId: item.id,
            menuName: item.menuName,
            software: item.softwareName,
            visibility: false,
            canAdd: false,
            canEdit: false,
            canDelete: false
          }));
           console.log("Mapped-----",mapped2);
          setRows(mapped2);
        });
      }
    })
    .catch((err) => {
      console.error("GetSavedUserRights API failed:", err);
      setRows([]);
    })
    .finally(() => setIsLoading(false));
}, [selectedUserId, selectedSite, softwareName]);


  const handleCheckboxChange = (index: number, field: keyof WebMenuDTO) => {
    const updated = [...rows];
    updated[index] = {
      ...updated[index],
      [field]: !updated[index][field] as boolean
    };
    setRows(updated);
  };

  const handleSave = () => {
  setIsLoading(true);



  // Transform rows to match TblWebMenuRight
  const payload = rows.map(row => ({
    userId: selectedUserId,
    financialYear: selectedFinancialYear,
    site: selectedSite,
    softwareName: softwareName,
    menuId: row.menuId,
    menuName: row.menuName,
    visibility: row.visibility,
    canAdd: row.canAdd,
    canEdit: row.canEdit,
    canDelete: row.canDelete
  }));

  axios
    .post(`${config.baseURL}UserRights/SaveUserRights`, payload)
    .then(() => alert("Saved successfully!"))
    .catch(() => alert("Save failed"))
    .finally(() => setIsLoading(false));
};

  return (
    <div className="min-h-screen">
      <Header
        users={users}
        sites={sites}
        financialYears={financialYears}
        softwareList={softwareList}
        selectedUserId={selectedUserId}
        selectedSite={selectedSite}
        selectedFinancialYear={selectedFinancialYear}
        softwareName={softwareName}
        onUserChange={(uid) => {
          setSelectedUserId(uid);
          setUserId(uid);
        }}
       onSiteChange={(siteName) => {
  setSelectedSite(siteName);
  setSelectedSiteName(siteName);
  setSite(siteName);
}}
        onFinancialYearChange={(year) => {
          setSelectedFinancialYear(year);
          // setFinancialYear(year);
          setFinancialYear(year?.trim() ?? "");
        }}
        onSoftwareChange={(software) => setSoftwareName(software)}
      />

      <div className="bg-white rounded shadow-md p-28">
        <div className="flex justify-between items-center mb-4">
          <h1 className="font-bold">User Rights Management System</h1>
          <button
            onClick={handleSave}
            disabled={isLoading}
            className={`bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-500 transition ${
              isLoading ? "opacity-50 cursor-not-allowed" : ""
            }`}
          >
            {isLoading ? "Saving..." : "Save Rights"}
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full table-auto border-collapse border border-gray-300">
           <thead className="bg-[#f9a51a] text-white">
  <tr>
    <th className="py-2 px-4 border border-gray-300 text-center">Sr.No</th>
    <th className="hidden">Menu ID</th> {/* Hidden column */}
    <th className="py-2 px-4 border border-gray-300 text-center">Menu Name</th>
    <th className="py-2 px-4 border border-gray-300 text-center">Visibility</th>
    <th className="py-2 px-4 border border-gray-300 text-center">Add</th>
    <th className="py-2 px-4 border border-gray-300 text-center">Edit</th>
    <th className="py-2 px-4 border border-gray-300 text-center">Delete</th>
  </tr>
</thead>
<tbody>
  {rows.map((row, index) => (
    <tr key={index} className="text-center">
      <td className="border border-gray-300">{index + 1}</td>
      <td className="hidden">{row?.menuId || ""}</td> {/* Hidden but still in DOM */}
      <td className="border border-gray-300 text-left">{row?.menuName || ""}</td>
      {(["visibility", "canAdd", "canEdit", "canDelete"] as const).map((key) => (
        <td key={key} className="border border-gray-300">
          <input
            type="checkbox"
            checked={!!row[key]}
            onChange={() => handleCheckboxChange(index, key)}
            className="form-checkbox h-4 w-4"
          />
        </td>
      ))}
    </tr>
  ))}
</tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Rights;
