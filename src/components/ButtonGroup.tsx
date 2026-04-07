import React, { useState } from "react";
import { FiEdit, FiSave, FiPlus, FiRefreshCw } from "react-icons/fi";
import { MdOutlineDelete } from "react-icons/md";
import { MdOutlineExitToApp } from "react-icons/md";

interface ButtonGroupProps {
  onAddClick: () => void;
  onEditClick: () => void;
  onSaveClick: () => void;
  onRefershClick: () => void;
  disableAdd?: boolean;
  disableEdit?: boolean;
}

const actionButtons = [
  {
    icon: FiPlus,
    label: "Add",
    iconColor: "text-yellow-600",
  },
  {
    icon: FiSave,
    label: "Save",
    iconColor: "text-zinc-800",
  },
  {
    icon: FiRefreshCw,
    label: "Refresh",
    iconColor: "text-green-400",
  },
  {
    icon: FiEdit,
    label: "Edit",
    iconColor: "text-blue-600",
  },
  {
    icon: MdOutlineDelete,
    label: "Delete",
    iconColor: "text-red-600",
  },
  {
    icon: MdOutlineExitToApp,
    label: "Exit",
    iconColor: "text-blue-600",
  },
];

const ButtonGroup: React.FC<ButtonGroupProps> = ({
  onAddClick,
  onEditClick,
  onSaveClick,
  onRefershClick,
  disableAdd = false,
  disableEdit = false,
}) => {
  const [activeButton, setActiveButton] = useState<string | null>(null);

  const handleButtonClick = (label: string) => {
    setActiveButton((prev) => (prev === label ? null : label));
    switch (label) {
      case "Add":
        onAddClick();
        break;
      case "Edit":
        onEditClick();
        break;
      case "Save":
        onSaveClick();
        break;
      case "Refresh":
        onRefershClick();
        break;
    }
  };

  return (
    <div className="flex flex-wrap sm:gap-1 justify-center mt-4">
      {actionButtons.map(({ icon: Icon, label, iconColor }, idx) => {
        const isActive = activeButton === label;
        return (
<button
  key={idx}
  onClick={() => handleButtonClick(label)}
  disabled={
    (label === "Add" && disableAdd) || 
    (label === "Edit" && disableEdit)
  }
  className={`group flex flex-col items-center justify-center w-[60px] 2xl:w-[70px] m-1 py-1 text-sm rounded font-medium shadow-md border transition-all duration-200 transform active:shadow-inner active:translate-y-0.5
    ${
      isActive ? "bg-blue-800 text-white" : "bg-white text-zinc-900"
    } hover:bg-blue-800 hover:text-white
    ${ (label === "Add" && disableAdd) || (label === "Edit" && disableEdit) ? "opacity-50 cursor-not-allowed" : "" }
  `}
>
  <Icon
    className={`lg:text-lg transition-colors duration-200 ${
      isActive ? iconColor : `${iconColor} group-hover:text-white`
    }`}
  />
  <span>{label}</span>
</button>

        );
      })}
    </div>
  );
};

export default ButtonGroup;
