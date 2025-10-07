'use client'

import { usePathname } from 'next/navigation';
import { createContext, useState, ReactNode, Dispatch, SetStateAction, useContext, useEffect, useReducer, useRef, ActionDispatch } from 'react';

export type StoreViewType = 'all-apps' | 'subscribed-apps' | 'my-apps';

interface AppContextType {
    storeViewMode: StoreViewType;
    setStoreViewMode: Dispatch<SetStateAction<StoreViewType>>;
    searchQuery: string | undefined;
    setSearchQuery: Dispatch<SetStateAction<string | undefined>>
    currentSelectedAppData: Record<string, any>;
    setCurrentSelectedAppData: Dispatch<SetStateAction<Record<string, any>>>;
    filterData: any;
    setFilterData: any;
    appsData: string[];
    setAppsData: Dispatch<SetStateAction<string[]>>;
    filterTypeField: string[] | undefined;
    setFilterTypeField: Dispatch<SetStateAction<string[] | undefined>>;
    fetchCurrentMainContent: boolean;
    setFetchCurrentMainContent: Dispatch<SetStateAction<boolean>>;
    fetchingCurrentMainContent: boolean;
    setFetchingCurrentMainContent: Dispatch<SetStateAction<boolean>>;
    allApps: any[] | null;
    setAllApps: Dispatch<SetStateAction<any[] | null>>;
    filteredApps: any[] | null;
    setFilteredApps: Dispatch<SetStateAction<any[] | null>>;
    reloadPath: ActionDispatch<[]>;
    addActivatingApp: (appId: string) => void;
    removeActivatingApp: (appId: string) => void;
    isAppActivating: (appId: string) => boolean;
}

export const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppStateProvider({ children }: { children: ReactNode }) {
    const [storeViewMode, setStoreViewMode] = useState<StoreViewType>('all-apps');

    const [searchQuery, setSearchQuery] = useState<string | undefined>('');
    const [currentSelectedAppData, setCurrentSelectedAppData] = useState<Record<string, any>>({});
    const [filterData, setFilterData] = useState({});
    const [appsData, setAppsData] = useState<string[]>([]);
    const [filterTypeField, setFilterTypeField] = useState<string[] | undefined>([]);

    const [fetchCurrentMainContent, setFetchCurrentMainContent] = useState<boolean>(true);
    const [fetchingCurrentMainContent, setFetchingCurrentMainContent] = useState<boolean>(true);
    const [allApps, setAllApps] = useState<any[] | null>(null);
    const [filteredApps, setFilteredApps] = useState<any[] | null>(null);

    const reloadCountRef = useRef(0);
    const [reload, reloadPath] = useReducer((x) => x + 1, 0);

    const activatingAppSetRef = useRef(new Set<string>());
    const pathname = usePathname();

    useEffect(() => {
        const pathParts = pathname.split('/');
        const currentView = pathParts[pathParts.length - 1] || 'app-store';

        const newMode: StoreViewType = (currentView === 'subscribed-apps' || currentView === 'my-apps')
            ? currentView
            : 'all-apps';

        if (storeViewMode !== newMode || reloadCountRef.current !== reload) {
            reloadCountRef.current = reload;

            setStoreViewMode(newMode);
            setAllApps(null);
            setFetchCurrentMainContent(true);
            setFetchingCurrentMainContent(true);
        }
    }, [reload, pathname]);

    const addActivatingApp = (appId: string) => {
        activatingAppSetRef.current?.add?.(appId);
    };

    const removeActivatingApp = (appId: string) => {
        activatingAppSetRef.current?.delete?.(appId);
    };

    const isAppActivating = (appId: string): boolean => {
        return activatingAppSetRef.current?.has?.(appId) || false;
    };

    return (
        <AppContext.Provider value={{
            storeViewMode,
            setStoreViewMode,
            filterTypeField,
            setFilterTypeField,
            appsData,
            setAppsData,
            searchQuery,
            setSearchQuery,
            currentSelectedAppData,
            setCurrentSelectedAppData,
            filterData,
            setFilterData,
            fetchCurrentMainContent,
            setFetchCurrentMainContent,
            fetchingCurrentMainContent,
            setFetchingCurrentMainContent,
            allApps,
            setAllApps,
            filteredApps,
            setFilteredApps,
            reloadPath,
            addActivatingApp,
            removeActivatingApp,
            isAppActivating,
        }}>
            {children}
        </AppContext.Provider>
    );
}

export function useAppState(): AppContextType {
    const context = useContext(AppContext);
    if (!context) {
        throw new Error("useAppState must be used within a AppStateProvider");
    }
    return context;
}
