import { FaEye } from "react-icons/fa";
import { FaArrowUp } from "react-icons/fa6";
const CardFour = () => {
  return (
    <div className="rounded-sm px-5 h-32 shadow-lg pt-3.5 px-7.5 shadow-default dark:border-strokedark bg-gradient-to-r from-neutral-400 dark:bg-boxdark hover:bg-white transition-colors duration-300 ease-in-out group">
      <div className="bg-neutral-200 w-8 h-8 flex items-center justify-center rounded-full group-hover:text-red-500 dark:group-hover:text-blue-500 transition-colors duration-300 ease-in-out">
        <FaEye className="text-neutral-800 dark:fill-white" />
      </div>

      <div className="mt-4 flex items-end justify-between">
        <div>
          <h4 className="text-xl font-bold text-black dark:text-white">
            2150
          </h4>
          <span className="text-sm font-medium">In-Process Orders</span>
        </div>

        <span className="flex place-items-center gap-1 text-sm font-medium text-emerald-500 text-meta-3">
          0.43%
          <FaArrowUp />
        </span>
      </div>
    </div>
  );
};

export default CardFour;
