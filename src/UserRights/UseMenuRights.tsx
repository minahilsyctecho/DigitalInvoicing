// // import { useAppSelector } from '@/redux/hooks'; // Adjust path to your store hooks
// import { useAppSelector } from '@/Redux/Hooks';
// import { useMemo } from 'react';

//  const UseMenuRights = (menuName: string) => {
//   const { data, status } = useAppSelector((state) => state.user);

//   // useMemo ensures we don't re-scan the array unless data or menuName changes
//   const rights = useMemo(() => {
//     const dataArr = data || [];
//     return dataArr.find((item: any) => item.menuName === menuName);
//   }, [data, menuName]);

//   return {
//     rights,
//     isLoading: status === 'loading',
//     hasPermission: !!rights?.visibility, // Helper boolean
//     checker: rights
//   };
// };

// export default UseMenuRights


// UserRights/UseMenuRights.tsx
import { useAppSelector } from '@/Redux/Hooks';
import { useMemo, useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { fetchUserData } from '@/Redux/UserSlice';
import { UserRight } from '@/Redux/UserSlice';

interface UseMenuRightsReturn {
  rights: UserRight | undefined;
  isLoading: boolean;
  hasPermission: boolean;
  canAdd: boolean;
  canEdit: boolean;
  canDelete: boolean;
  visibility: boolean;
  refetch: () => void;
}

const UseMenuRights = (menuName: string): UseMenuRightsReturn => {
  const dispatch = useDispatch();
  const { data, status } = useAppSelector((state) => state.user);
  const [localLoading, setLocalLoading] = useState(true);

  const userId = sessionStorage.getItem("userId") || "";
  const userLevel = sessionStorage.getItem("userLevel") || "";

  // If data is empty and we have a userId, try to fetch again
  useEffect(() => {
    if ((!data || data.length === 0) && userId && status !== 'loading') {
      console.log("No rights data found, refetching for user:", userId);
      dispatch(fetchUserData({ userId, userLevel }) as any);
    }
  }, [data, userId, userLevel, dispatch, status]);

  const rights = useMemo(() => {
    if (!data || data.length === 0) {
      return undefined;
    }
    
    const found = data.find((item: UserRight) => item.menuName === menuName);

    return found;
  }, [data, menuName]);

  // Update local loading state
  useEffect(() => {
    if (status === 'loading') {
      setLocalLoading(true);
    } else {
      // Add a small delay to ensure data is processed
      const timer = setTimeout(() => {
        setLocalLoading(false);
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [status]);

  const refetch = () => {
    if (userId) {
      console.log("Manually refetching rights for user:", userId);
      dispatch(fetchUserData({ userId, userLevel }) as any);
    }
  };

  return {
    rights,
    isLoading: status === 'loading' || localLoading,
    hasPermission: !!rights?.visibility,
    canAdd: !!rights?.canAdd,
    canEdit: !!rights?.canEdit,
    canDelete: !!rights?.canDelete,
    visibility: !!rights?.visibility,
    refetch
  };
};

export default UseMenuRights;