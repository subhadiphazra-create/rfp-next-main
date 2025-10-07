import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/shadcn/ui/sidebar";
import Link from "next/link";
import AccountSwitcher from "@/ikon/components/account-switcher";
import {
  getAllSubscribedSoftwares,
} from "@/ikon/utils/actions/software";
import { getAccount, getActiveAccountId } from "@/ikon/utils/actions/account";
import { getProfileData } from "@/ikon/utils/actions/auth";
import { getAllInvitedAccountsForUser } from "@/ikon/utils/api/accountService";
import { appWiseSoftwareNameVersionMap } from "@/ikon/utils/config/app-wise-software-name-version-map";

export default async function MainSideBar({
  ...props
}: React.ComponentProps<typeof Sidebar>) {
  const subscribeSoftware = await getAllSubscribedSoftwares();
  const navManu = [];
  for (const key in appWiseSoftwareNameVersionMap) {
    if (key == "base-app") continue;
    const { softwareName, version } = appWiseSoftwareNameVersionMap[key];
    const isFind = subscribeSoftware.find(
      (software) =>
        software.SOFTWARE_NAME === softwareName &&
        software.SOFTWARE_VERSION == parseInt(version)
    );
    if (isFind) {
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
  const accountId = await getActiveAccountId();
  const activeAccount = accounts.find(
    (account) => account.ACCOUNT_ID === accountId
  );
  return (
    <Sidebar
      collapsible="icon"
      {...props}
      className="!w-[calc(var(--sidebar-width-icon)_+_1px)] border-r "
    >
      <SidebarHeader className="border-b">
        <SidebarMenu className="justify-center h-9">
          <SidebarMenuItem>
            <AccountSwitcher
              accounts={accounts}
              activeAccountDetails={activeAccount}
            />
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent className="px-1.5 md:px-0">
            <SidebarMenu>
              {navManu.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    tooltip={{
                      children: item.title,
                      hidden: false,
                    }}
                    className="px-2.5 md:px-2"
                    asChild
                  >
                    <Link href={"/" + item.href}>
                      {item.icon && <item.icon />}
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}


// import {
//   Sidebar,
//   SidebarContent,
//   SidebarFooter,
//   SidebarGroup,
//   SidebarGroupContent,
//   SidebarHeader,
//   SidebarMenu,
//   SidebarMenuButton,
//   SidebarMenuItem,
// } from "@/shadcn/ui/sidebar";
// import {
//   BrainCircuit,
//   BrainCog,
//   ChartPie,
//   Code,
//   Cpu,
//   Dock,
//   DollarSign,
//   FileText,
//   Headset,
//   List,
//   Database,
//   Building,
// } from "lucide-react";
// import Link from "next/link";
// import AccountSwitcher from "@/ikon/components/account-switcher";
// import { getAccount, getActiveAccountId } from "@/ikon/utils/actions/account";
// import { getCurrentUserId, getProfileData } from "@/ikon/utils/actions/auth";
// import { getAllInvitedAccountsForUser } from "@/ikon/utils/api/accountService";
// import { appWiseSoftwareNameVersionMap } from "@/ikon/utils/config/app-wise-software-name-version-map";
// import { getMyInstancesV2 } from "@/ikon/utils/api/processRuntimeService";
// import { SingleAppObject, SingleAppStoreItemObject } from "@/app/(protected)/(base-app)/app-store/(apps-type)/components/data/types";
// import { getAccessibleSoftwareForUser, getAllSubscribedSoftwaresForClient, getAvailableSoftwaresForAccount } from "@/ikon/utils/api/softwareService";
// import { getBaseSoftwareId } from "@/ikon/utils/actions/software";
// import { InstanceV2Props } from "@/ikon/utils/api/processRuntimeService/type";

// // const navManu = [
// //   /* {
// //     title: "Sales CRM",
// //     href: "sales-crm",
// //     icon: DollarSign,
// //     isActive: false,
// //   },
// //   {
// //     title: "Project Management",
// //     href: "project-management",
// //     icon: List,
// //     isActive: false,
// //   },
// //   {
// //     title: "Document Management",
// //     href: "document-management",
// //     icon: FileText,
// //     isActive: false,
// //   },
// //   {
// //     title: "SSD",
// //     href: "ssd",
// //     icon: ChartPie,
// //     isActive: false,
// //   },
// //   {
// //     title: "AI ML Workbench",
// //     href: "ai-ml-workbench",
// //     icon: BrainCog,
// //     isActive: false,
// //   },
// //   {
// //     title: "Customer Support",
// //     href: "customer-support",
// //     icon: Headset,
// //     isActive: false,
// //   },
// //   {
// //     title: "Tender Management",
// //     href: "tender-management",
// //     icon: Dock,
// //     isActive: false,
// //   },
// //   {
// //     title: "AI Workforce",
// //     href: "ai-workforce",
// //     icon: Cpu,
// //     isActive: false,
// //   },
// //   {
// //     title: "CCC",
// //     href: "ccc",
// //     icon: Code,
// //     isActive: false,
// //   }, */
// //   {
// //     title: "BMS",
// //     href: "bms",
// //     icon: Building,
// //     isActive: false,
// //   },
// //   /*  {
// //      title: "ITSM",
// //      href: "itsm",
// //      icon: Database,
// //      isActive: false,
// //    }, */
// // ];
// // interface MainSideBarProps extends React.ComponentProps<typeof Sidebar> {
// //     appName: string;
// // }

// export const getUserSoftwaresWithAppStoreData = async ({
//   accountId,
//   userId,
//   ikonVersion,
// }: {
//   accountId: string;
//   userId: string;
//   ikonVersion?: "IKONV8" | "IKONV8_5" | "IKONV9";
// }) => {
//   ikonVersion = ikonVersion ?? "IKONV8_5";

//   const availableSoftwares: SingleAppObject[] =
//     await getAvailableSoftwaresForAccount({ accountId });

//   const softwareId = await getBaseSoftwareId();
//   const appStoreInstances: InstanceV2Props<SingleAppStoreItemObject>[] =
//     await getMyInstancesV2<SingleAppStoreItemObject>({
//       softwareId,
//       processName: "App Store",
//       predefinedFilters: { taskName: "View App" },
//     });

//   const appStoreData: SingleAppStoreItemObject[] = appStoreInstances.map(
//     (instance: InstanceV2Props<SingleAppStoreItemObject>) => instance.data
//   );

//   const softwareIdWiseStoreData = appStoreData.reduce(
//     (result, storeObject) => ({
//       ...result,
//       [storeObject.SOFTWARE_ID]: storeObject,
//     }),
//     {} as Record<string, SingleAppStoreItemObject>
//   );

//   const ikonVersionSoftwares = new Set(
//     appStoreData
//       .filter((storeObject) => storeObject?.ikonVersion?.includes(ikonVersion))
//       .map((storeObject) => storeObject.SOFTWARE_ID)
//   );

//   const foundSoftwareIdSet = new Set();

//   const foundSoftwareAndApps = availableSoftwares
//     .filter(
//       (appObject) =>
//         appObject.SOFTWARE_NAME !== "Base App" &&
//         ikonVersionSoftwares.has(appObject.SOFTWARE_ID)
//     )
//     .map((appObject) => {
//       foundSoftwareIdSet.add(appObject.SOFTWARE_ID);

//       return {
//         softwareData: appObject,
//         appStoreData: softwareIdWiseStoreData[appObject.SOFTWARE_ID] || null,
//       };
//     }) as {
//       softwareData: SingleAppObject;
//       appStoreData: SingleAppStoreItemObject | null;
//     }[];

//   const clientSoftwares: any[] = await getAllSubscribedSoftwaresForClient({ accountId }) || [];
//   const accessibleSoftware: any[] = await getAccessibleSoftwareForUser({ userId, accountId }) || [];
//   const accessibleSoftwareSet = new Set(accessibleSoftware);

//   const addedClientSoftwares = clientSoftwares.filter(
//     (software) => !foundSoftwareIdSet.has(software.SOFTWARE_ID) && accessibleSoftwareSet.has(software.SOFTWARE_ID) && software.SOFTWARE_NAME !== "Base App" && software.ACTIVE
//   );

//   if (addedClientSoftwares.length) {
//     return [
//       ...foundSoftwareAndApps,
//       ...addedClientSoftwares.map((software) => ({
//         softwareData: software,
//         appStoreData: null,
//       }))
//     ] as {
//       softwareData: SingleAppObject;
//       appStoreData: SingleAppStoreItemObject | null;
//     }[];
//   }

//   return foundSoftwareAndApps;
// };

// export default async function MainSideBar({
//   ...props
// }: React.ComponentProps<typeof Sidebar>) {
//   //const appName = await getCurrentAppName()
//   // const subscribeSoftware = await getAllSubscribedSoftwares();
//   // console.log("subscribeSoftware", subscribeSoftware, appWiseSoftwareNameVersionMap)

//   const accountId = await getActiveAccountId();
//   const userId = await getCurrentUserId();
//   const softwaresWithAppStoreData = await getUserSoftwaresWithAppStoreData({ accountId, userId });
//   // const appDisplayInstances = await getMyInstancesV2({
//   //   processName: 'App Display',
//   //   predefinedFilters: { taskName: 'View Display' },
//   //   processVariableFilters: { userId }
//   // });

//   // const appDisplayObject: any = appDisplayInstances?.[0]?.data || {};
//   // const userSelectedAppSet = new Set(appDisplayObject?.userSelectedApps || []);
//   // const userSelectedDefaultApp = appDisplayObject?.userSelectedDefaultApp || '';
//   // const userSelectedSoftwareNameSet = new Set(softwaresWithAppStoreData
//   //   .filter(({ softwareData }) => userSelectedAppSet.has(softwareData.SOFTWARE_ID))
//   //   .map(({ softwareData }) => softwareData.SOFTWARE_NAME)
//   // );

//   const navManu = [];

//   for (const key in appWiseSoftwareNameVersionMap) {
//     if (key == "base-app") continue;
//     const { softwareName, version } = appWiseSoftwareNameVersionMap[key];

//     const isFound = softwaresWithAppStoreData.find(
//       ({ softwareData }) =>
//         softwareData.SOFTWARE_NAME === softwareName &&
//         softwareData.SOFTWARE_VERSION == parseInt(version)
//     ); // && userSelectedSoftwareNameSet.has(softwareName);

//     if (isFound) {
//       navManu.push({
//         title: appWiseSoftwareNameVersionMap[key]?.tooltip || softwareName,
//         href: key,
//         icon: appWiseSoftwareNameVersionMap[key].icon,
//         isActive: false,
//       });
//     }
//   }

//   const account = await getAccount();
//   const profile = await getProfileData();
//   const invitedAccounts = await getAllInvitedAccountsForUser(profile.USER_ID);
//   //console.log("invitedAccounts", invitedAccounts)
//   const accounts = [...invitedAccounts, account];
//   const activeAccount = accounts.find(
//     (account) => account.ACCOUNT_ID === accountId
//   );
//   return (
//     <Sidebar
//       collapsible="icon"
//       {...props}
//       className="!w-[calc(var(--sidebar-width-icon)_+_1px)] border-r "
//     >
//       <SidebarHeader className="border-b">
//         <SidebarMenu className="justify-center h-9">
//           <SidebarMenuItem>
//             <AccountSwitcher
//               accounts={accounts}
//               activeAccountDetails={activeAccount}
//             />
//           </SidebarMenuItem>
//         </SidebarMenu>
//       </SidebarHeader>
//       <SidebarContent>
//         <SidebarGroup>
//           <SidebarGroupContent className="px-1.5 md:px-0">
//             <SidebarMenu>
//               {navManu.map((item) => (
//                 <SidebarMenuItem key={item.title}>
//                   <SidebarMenuButton
//                     tooltip={{
//                       children: item.title,
//                       hidden: false,
//                     }}
//                     // isActive={appName === item.href}
//                     className="px-2.5 md:px-2"
//                     asChild
//                   >
//                     <Link href={"/" + item.href}>
//                       {item.icon && <item.icon />}
//                       <span>{item.title}</span>
//                     </Link>
//                   </SidebarMenuButton>
//                 </SidebarMenuItem>
//               ))}
//             </SidebarMenu>
//           </SidebarGroupContent>
//         </SidebarGroup>
//       </SidebarContent>
//       {/* <SidebarFooter>
//         <SidebarMenu>
//           <SidebarMenuItem>
//             <SidebarUser />
//           </SidebarMenuItem>
//         </SidebarMenu>
//       </SidebarFooter> */}
//     </Sidebar>
//   );
// }
