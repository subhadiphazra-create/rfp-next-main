'use client';

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/shadcn/ui/sidebar";
import Link from "next/link";
import AccountSwitcher from "@/ikon/components/account-switcher";
import { getAccount, getActiveAccountId } from "@/ikon/utils/actions/account";
import { getCurrentUserId, getProfileData } from "@/ikon/utils/actions/auth";
import { getAllInvitedAccountsForUser } from "@/ikon/utils/api/accountService";
import { appWiseSoftwareNameVersionMap } from "@/ikon/utils/config/app-wise-software-name-version-map";
import { getMyInstancesV2 } from "@/ikon/utils/api/processRuntimeService";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { getAccessibleSoftwareForUser, getAllSubscribedSoftwaresForClient, getAvailableSoftwaresForAccount } from "@/ikon/utils/api/softwareService";
import { SingleAppObject, SingleAppStoreItemObject } from "@/app/(protected)/(base-app)/app-store/(apps-type)/components/data/types";
import { InstanceV2Props } from "@/ikon/utils/api/processRuntimeService/type";
import { Loader } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/shadcn/ui/tooltip";
import { useMainSidebarState } from "../contexts/main-sidebar";
import { getBaseSoftwareId } from "@/ikon/utils/actions/software";

export const getUserSoftwaresWithAppStoreData = async ({
  accountId,
  userId,
  ikonVersion,
}: {
  accountId: string;
  userId: string;
  ikonVersion?: "IKONV8" | "IKONV8_5" | "IKONV9";
}) => {
  ikonVersion = ikonVersion ?? "IKONV8_5";

  const availableSoftwares: SingleAppObject[] =
    await getAvailableSoftwaresForAccount({ accountId });

  const softwareId = await getBaseSoftwareId();
  const appStoreInstances: InstanceV2Props<SingleAppStoreItemObject>[] =
    await getMyInstancesV2<SingleAppStoreItemObject>({
      softwareId,
      processName: "App Store",
      predefinedFilters: { taskName: "View App" },
    });

  const appStoreData: SingleAppStoreItemObject[] = appStoreInstances.map(
    (instance: InstanceV2Props<SingleAppStoreItemObject>) => instance.data
  );

  const softwareIdWiseStoreData = appStoreData.reduce(
    (result, storeObject) => ({
      ...result,
      [storeObject.SOFTWARE_ID]: storeObject,
    }),
    {} as Record<string, SingleAppStoreItemObject>
  );

  const ikonVersionSoftwares = new Set(
    appStoreData
      .filter((storeObject) => storeObject?.ikonVersion?.includes(ikonVersion))
      .map((storeObject) => storeObject.SOFTWARE_ID)
  );

  const foundSoftwareIdSet = new Set();

  const foundSoftwareAndApps = availableSoftwares
    .filter(
      (appObject) =>
        appObject.SOFTWARE_NAME !== "Base App" &&
        ikonVersionSoftwares.has(appObject.SOFTWARE_ID)
    )
    .map((appObject) => {
      foundSoftwareIdSet.add(appObject.SOFTWARE_ID);

      return {
        softwareData: appObject,
        appStoreData: softwareIdWiseStoreData[appObject.SOFTWARE_ID] || null,
      };
    }) as {
      softwareData: SingleAppObject;
      appStoreData: SingleAppStoreItemObject | null;
    }[];

  const clientSoftwares: any[] = await getAllSubscribedSoftwaresForClient({ accountId }) || [];
  const accessibleSoftware: any[] = await getAccessibleSoftwareForUser({ userId, accountId }) || [];
  const accessibleSoftwareSet = new Set(accessibleSoftware);

  const addedClientSoftwares = clientSoftwares.filter(
    (software) => !foundSoftwareIdSet.has(software.SOFTWARE_ID) && accessibleSoftwareSet.has(software.SOFTWARE_ID) && software.SOFTWARE_NAME !== "Base App" && software.ACTIVE
  );

  if (addedClientSoftwares.length) {
    return [
      ...foundSoftwareAndApps,
      ...addedClientSoftwares.map((software) => ({
        softwareData: software,
        appStoreData: null,
      }))
    ] as {
      softwareData: SingleAppObject;
      appStoreData: SingleAppStoreItemObject | null;
    }[];
  }

  return foundSoftwareAndApps;
};

export default function MainSideBarClient({
  ...props
}: React.ComponentProps<typeof Sidebar>) {
  const { isSidebarLoading, setIsSidebarLoading, firstLoading, selectedMenuItem, setSelectedMenuItem } = useMainSidebarState();

  const [fetchingAccounts, setFetchingAccounts] = useState<boolean>(true);
  const [navManu, setNavManu] = useState<any[]>([]);
  const [accounts, setAccounts] = useState<any[]>([]);
  const [activeAccount, setActiveAccount] = useState<any>(null);
  const [userSelectedDefaultAppKey, setUserSelectedDefaultAppKey] = useState<string>('');
  const linkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const isFetching = useRef(false);

  useEffect(() => {
    if (!isSidebarLoading || isFetching.current) {
      return;
    }

    const fetchData = async () => {
      isFetching.current = true;

      try {
        const accountId = await getActiveAccountId();
        const userId = await getCurrentUserId();
        const softwaresWithAppStoreData = await getUserSoftwaresWithAppStoreData({ accountId, userId });
        const softwareId = await getBaseSoftwareId();
        const appDisplayInstances = await getMyInstancesV2({
          softwareId,
          processName: 'App Display',
          predefinedFilters: { taskName: 'View Display' },
          processVariableFilters: { userId }
        });

        const appDisplayObject: any = appDisplayInstances?.[0]?.data || {};
        const userSelectedAppSet = new Set(appDisplayObject?.userSelectedApps || []);
        const userSelectedAppsExist = userSelectedAppSet.size > 0;
        const userSelectedDefaultApp = appDisplayObject?.userSelectedDefaultApp || '';
        const userSelectedSoftwareNameSet = new Set(softwaresWithAppStoreData
          .filter(({ softwareData }) => userSelectedAppSet.has(softwareData.SOFTWARE_ID))
          .map(({ softwareData }) => softwareData.SOFTWARE_NAME)
        );
        const defaultAppName = softwaresWithAppStoreData.find(({ softwareData }) => softwareData.SOFTWARE_ID === userSelectedDefaultApp)?.softwareData.SOFTWARE_NAME || '';
        let defaultAppKey = '';
        const navManu = [];

        // CRITICAL: REMOVE THE TOOLTIP PART
        for (const key in appWiseSoftwareNameVersionMap) {
          if (key == "base-app") continue;
          const { softwareName, tooltip, version } = appWiseSoftwareNameVersionMap[key];

          if (softwareName === defaultAppName) {
            defaultAppKey = key;
          }

          const isFound = softwaresWithAppStoreData.find(
            ({ softwareData }) =>
              (softwareData.SOFTWARE_NAME === softwareName || softwareData.SOFTWARE_NAME === tooltip) &&
              softwareData.SOFTWARE_VERSION == parseInt(version)
          ) && (!userSelectedAppsExist || userSelectedSoftwareNameSet.has(softwareName) || userSelectedSoftwareNameSet.has(tooltip || ''));

          if (isFound) {
            navManu.push({
              title: appWiseSoftwareNameVersionMap[key]?.tooltip || softwareName,
              href: key,
              icon: appWiseSoftwareNameVersionMap[key].icon,
              isActive: false,
            });
          }
        }

        const account = await getAccount();
        const profile = await getProfileData();
        const invitedAccounts = await getAllInvitedAccountsForUser(profile.USER_ID);
        const accounts = [...invitedAccounts, account];
        const activeAccount = accounts.find(
          (account) => account.ACCOUNT_ID === accountId
        );

        setNavManu(navManu);
        setUserSelectedDefaultAppKey(defaultAppKey);
        setAccounts(accounts);
        setActiveAccount(activeAccount);
      } catch (error) {
        const message = 'Could not fetch account and menu data.';
        console.error(message, error);
        toast.error(message);
      } finally {
        setFetchingAccounts(false);
        setIsSidebarLoading(false);
        isFetching.current = false;
      }
    };

    fetchData();
  }, [isSidebarLoading, fetchingAccounts]);

  useEffect(() => {
    if (userSelectedDefaultAppKey && !firstLoading) {
      const linkElement = linkRefs.current[userSelectedDefaultAppKey];
      if (linkElement) {
        console.warn(`Simulating click on: ${linkElement.innerText}`);
        linkElement.click();
      }
    }
  }, [firstLoading]);

  return (
    <Sidebar
      collapsible="icon"
      {...props}
      className="!w-[calc(var(--sidebar-width-icon)_+_1px)] border-r "
    >
      <SidebarHeader className="border-b">
        <SidebarMenu className="justify-center h-9">
          <SidebarMenuItem>
            {fetchingAccounts ? (
              <Tooltip>
                <TooltipTrigger>
                  <SidebarGroupLabel>
                    <Loader className='animate-spin' />
                  </SidebarGroupLabel>
                </TooltipTrigger>
                <TooltipContent side="right" alignOffset={40}>
                  <p>Fetching accounts...</p>
                </TooltipContent>
              </Tooltip>
            ) : (
              <AccountSwitcher
                accounts={accounts}
                activeAccountDetails={activeAccount}
              />
            )}
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          {isSidebarLoading && (
            <Tooltip>
              <TooltipTrigger>
                <SidebarGroupLabel>
                  <Loader className='animate-spin' />
                </SidebarGroupLabel>
              </TooltipTrigger>
              <TooltipContent side="right" alignOffset={40}>
                <p>Fetching preferred apps...</p>
              </TooltipContent>
            </Tooltip>
          )}
          <SidebarGroupContent className="px-1.5 md:px-0">
            {!isSidebarLoading && (
              <SidebarMenu>
                {navManu.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      tooltip={{
                        children: item.title,
                        hidden: false,
                      }}
                      className="px-2.5 md:px-2"
                      isActive={selectedMenuItem === item.href}
                      asChild
                    >
                      <Link
                        href={"/" + item.href}
                        ref={(element) => {
                          linkRefs.current[item.href] = element;
                        }}
                        onClick={() => setSelectedMenuItem(item.href)}
                      >
                        {item.icon && <item.icon />}
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            )}
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
