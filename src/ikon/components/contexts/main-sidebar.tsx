"use client";

import {
  createContext,
  useState,
  useMemo,
  useContext,
  ReactNode,
  Dispatch,
  SetStateAction,
  useEffect,
  useRef,
} from "react";

interface MainSidebarContextType {
  isSidebarLoading: boolean;
  setIsSidebarLoading: Dispatch<SetStateAction<boolean>>;
  firstLoading: boolean;
  setFirstLoading: Dispatch<SetStateAction<boolean>>;
  selectedMenuItem: string;
  setSelectedMenuItem: Dispatch<SetStateAction<string>>;
}

const MainSidebarContext = createContext<MainSidebarContextType | undefined>(
  undefined
);

export function MainSidebarStateProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [isSidebarLoading, setIsSidebarLoading] = useState<boolean>(true);
  const [firstLoading, setFirstLoading] = useState<boolean>(true);
  const [selectedMenuItem, setSelectedMenuItem] = useState<string>("");

  useEffect(() => {
    if (!isSidebarLoading) {
      setFirstLoading(false);
    }
  }, [isSidebarLoading]);

  const contextValue = useMemo(
    () => ({
      isSidebarLoading,
      setIsSidebarLoading,
      firstLoading,
      setFirstLoading,
      selectedMenuItem,
      setSelectedMenuItem,
    }),
    [isSidebarLoading, firstLoading, selectedMenuItem]
  );

  return (
    <MainSidebarContext.Provider value={contextValue}>
      {children}
    </MainSidebarContext.Provider>
  );
}

export function useMainSidebarState(): MainSidebarContextType {
  const context = useContext(MainSidebarContext);
  if (context === undefined) {
    throw new Error(
      "useMainSidebarState must be used within an MainSidebarStateProvider"
    );
  }
  return context;
}
