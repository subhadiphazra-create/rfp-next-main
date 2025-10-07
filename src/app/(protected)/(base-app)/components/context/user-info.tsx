'use client';

import { getCurrentUserId } from '@/ikon/utils/actions/auth';
import { getMyInstancesV2, getParameterizedDataForTaskId } from '@/ikon/utils/api/processRuntimeService';
import { createContext, useState, useEffect, useContext, ReactNode } from 'react';
import { CLIENT_ADMIN_GROUP_ID } from '../../setting/users/components/data/constants';

interface UserInfoContextType {
  isClientAdmin: boolean;
  isLoading: boolean;
}

const UserInfoContext = createContext<UserInfoContextType | undefined>(undefined);

export function UserDataProvider({ children }: { children: ReactNode }) {
  const [isClientAdmin, setIsClientAdmin] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadUserInfo = async () => {
      try {
        const userId = await getCurrentUserId();
        const instances = await getMyInstancesV2({
          processName: "User Dashboard Platform Util - All",
        });
        const userMapForCurrentAccount = await getParameterizedDataForTaskId<Record<string, any>>({
          taskId: instances?.[0]?.taskId || "",
          parameters: null,
        });
        const groupIds: any[] = userMapForCurrentAccount[userId]?.groupIds || [];

        setIsClientAdmin(groupIds.indexOf(CLIENT_ADMIN_GROUP_ID) >= 0);
      } catch (error) {
        console.error("Failed to fetch user data", error);
        setIsClientAdmin(false);
      } finally {
        setIsLoading(false);
      }
    };

    loadUserInfo();
  }, []);

  const value = { isClientAdmin, isLoading };

  return (
    <UserInfoContext.Provider value={value}>
      {children}
    </UserInfoContext.Provider>
  );
}

export function useUserInfo() {
  const context = useContext(UserInfoContext);
  if (context === undefined) {
    throw new Error('useUserInfo must be used within a UserDataProvider');
  }
  return context;
}
