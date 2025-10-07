"use client"

import { usePathname, useRouter } from 'next/navigation'
import React, { useEffect, useState } from 'react'
import { ToggleGroup, ToggleGroupItem } from '@/shadcn/ui/toggle-group'
import { StoreViewType, useAppState } from '../app-context';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/shadcn/ui/tooltip';

export default function AppsToggle() {
    const { reloadPath, fetchingCurrentMainContent } = useAppState();

    const [toggleValue, setToggleValue] = useState('');

    const router = useRouter();
    const pathName = usePathname();

    useEffect(() => {
        const pathParts = pathName.split('/');
        const value = pathParts[pathParts.length - 1];
        setToggleValue(value === "app-store" ? "all-apps" : value);
    }, [pathName]);

    return (
        <ToggleGroup
            type="single"
            variant='outline'
            value={toggleValue}
            disabled={fetchingCurrentMainContent}
            onValueChange={(value: StoreViewType) => {
                if (toggleValue === value || !value.length) {
                    reloadPath();
                    return;
                }

                const url = value === 'all-apps' ? "/app-store" : "/app-store/" + value;
                router.push(url);
            }}
        >
            <Tooltip>
                <ToggleGroupItem className="rounded-e-none" value="all-apps">
                    <TooltipTrigger asChild>
                        <span>All Apps</span>
                    </TooltipTrigger>
                    <TooltipContent sideOffset={10}>
                        {toggleValue === 'all-apps' ? (
                            <p>Reload <u><i>All Apps</i></u></p>
                        ) : (
                            <p>Go to <u><i>All Apps</i></u></p>
                        )}
                    </TooltipContent>
                </ToggleGroupItem>
            </Tooltip>

            <Tooltip>
                <ToggleGroupItem className='rounded-none border-x-0' value="subscribed-apps">
                    <TooltipTrigger asChild>
                        <span>Subscribed Apps</span>
                    </TooltipTrigger>
                    <TooltipContent sideOffset={10}>
                        {toggleValue === 'subscribed-apps' ? (
                            <p>Reload <u><i>Subscribed Apps</i></u></p>
                        ) : (
                            <p>Go to <u><i>Subscribed Apps</i></u></p>
                        )}
                    </TooltipContent>
                </ToggleGroupItem>
            </Tooltip>

            <Tooltip>
                <ToggleGroupItem className='rounded-s-none' value="my-apps">
                    <TooltipTrigger asChild>
                        <span>My Apps</span>
                    </TooltipTrigger>
                    <TooltipContent sideOffset={10}>
                        {toggleValue === 'my-apps' ? (
                            <p>Reload <u><i>My Apps</i></u></p>
                        ) : (
                            <p>Go to <u><i>My Apps</i></u></p>
                        )}
                    </TooltipContent>
                </ToggleGroupItem>
            </Tooltip>
        </ToggleGroup>
    );
}
