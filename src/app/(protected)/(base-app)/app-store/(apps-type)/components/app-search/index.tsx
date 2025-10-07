'use client'

import React, { useEffect } from 'react'
import { useAppState } from '../app-context';
import SearchInput from '@/ikon/components/search-input/index';

export default function AppSearchByName() {
    const { allApps, fetchingCurrentMainContent, searchQuery, setSearchQuery, setFilteredApps } = useAppState();

    useEffect(() => {
        if (!searchQuery || !searchQuery.length || !allApps || !allApps.length) {
            setFilteredApps(null);
            return;
        }

        setFilteredApps(allApps.filter((appObject: any) => appObject.appName.toLowerCase().includes(searchQuery.toLowerCase())));
    }, [searchQuery]);

    return (
        <SearchInput
            placeholder={fetchingCurrentMainContent ? 'Wait...' : "Enter app name..."}
            value={searchQuery}
            onChange={(e: any) => setSearchQuery(e.target.value.toLowerCase())}
            disabled={fetchingCurrentMainContent}
        />
    );
}
