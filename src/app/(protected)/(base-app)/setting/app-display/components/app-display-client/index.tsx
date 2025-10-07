'use client';

import { LoadingSpinner } from "@/ikon/components/loading-spinner";
import { Loader, OctagonAlert } from "lucide-react";
import { useEffect, useState, useTransition } from "react";
import AppsTable from "../apps-table";
import { toast } from "sonner";
import { getAccessibleSoftwareForUser, getAllSubscribedSoftwaresForClient, getAvailableSoftwaresForAccount } from "@/ikon/utils/api/softwareService";
import { getActiveAccountId } from "@/ikon/utils/actions/account";
import { getCurrentUserId } from "@/ikon/utils/actions/auth";
import { SingleAppObject, SingleAppStoreItemObject } from "@/app/(protected)/(base-app)/app-store/(apps-type)/components/data/types";
import { getMyInstancesV2 } from "@/ikon/utils/api/processRuntimeService";
import { InstanceV2Props } from "@/ikon/utils/api/processRuntimeService/type";

const ERROR_MESSAGE = 'Could not fetch apps data.';

export default function AppDisplay() {
  const [fetchAppsData, setFetchAppsData] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(true);
  const [isRenderingTable, startRenderingTable] = useTransition();
  const [errorOccured, setErrorOccured] = useState<boolean>(false);
  const [errorText, setErrorText] = useState<string>('');
  const [tableData, setTableData] = useState<any[]>([]);

  useEffect(() => {
    if (!fetchAppsData) {
      return;
    }

    const fetchData = async () => {
      try {
        const userId = await getCurrentUserId();

        const appDisplayInstances = await getMyInstancesV2({
          processName: 'App Display',
          predefinedFilters: { taskName: 'View Display' },
          processVariableFilters: { userId }
        });

        const appDisplayObject: any = appDisplayInstances?.[0]?.data || {};
        const userSelectedAppSet = new Set(appDisplayObject?.userSelectedApps || []);
        const userSelectedAppsExist = userSelectedAppSet.size > 0;
        const userSelectedDefaultApp = appDisplayObject?.userSelectedDefaultApp || '';

        const accountId = await getActiveAccountId();

        const availableSoftwares: SingleAppObject[] = await getAvailableSoftwaresForAccount({ accountId });

        const appStoreInstances: InstanceV2Props<SingleAppStoreItemObject>[] =
          await getMyInstancesV2<SingleAppStoreItemObject>({ processName: "App Store", predefinedFilters: { taskName: "View App" } });

        const appStoreData: SingleAppStoreItemObject[] = appStoreInstances.map(
          (instance: InstanceV2Props<SingleAppStoreItemObject>) => instance.data
        );

        const softwareIdWiseStoreData = appStoreData.reduce((result, storeObject) => ({
          ...result, [storeObject.SOFTWARE_ID]: storeObject
        }), {} as Record<string, SingleAppStoreItemObject>);

        const ikonVersionSoftwares = new Set(
          appStoreData
            .filter((storeObject) => storeObject?.ikonVersion?.includes("IKONV8_5"))
            .map((storeObject) => storeObject.SOFTWARE_ID)
        );

        const foundSoftwareIdSet = new Set();

        let tableData = availableSoftwares
          .filter((appObject) => appObject.SOFTWARE_NAME !== "Base App" && ikonVersionSoftwares.has(appObject.SOFTWARE_ID))
          .map((appObject) => {
            const softwareId = appObject.SOFTWARE_ID;
            const appStoreData = softwareIdWiseStoreData[softwareId];

            foundSoftwareIdSet.add(appObject.SOFTWARE_ID);

            return {
              appIsVisible: !userSelectedAppsExist || userSelectedAppSet.has(softwareId),
              appIsDefault: softwareId === userSelectedDefaultApp,
              softwareId,
              appName: appStoreData.displayAppName || appObject.SOFTWARE_NAME,
              appVersion: appStoreData.displayVersion || appObject.SOFTWARE_VERSION,
              appCategory: appStoreData.appCategory || '---',
              appAccessibility: appObject.SOFTWARE_ACCESSIBILITY,
            };
          });
        // .sort((a, b) => a.appName.localeCompare(b.appName));

        const clientSoftwares: any[] = await getAllSubscribedSoftwaresForClient({ accountId }) || [];
        const accessibleSoftware: any[] = await getAccessibleSoftwareForUser({ userId, accountId }) || [];
        const accessibleSoftwareSet = new Set(accessibleSoftware);

        const addedClientSoftwares = clientSoftwares.filter(
          (software) => !foundSoftwareIdSet.has(software.SOFTWARE_ID) && accessibleSoftwareSet.has(software.SOFTWARE_ID) && software.SOFTWARE_NAME !== "Base App" && software.ACTIVE
        );
        console.warn({addedClientSoftwares})

        if (addedClientSoftwares.length) {
          tableData = [
            ...tableData,
            ...addedClientSoftwares.map((softwareObject) => {
              const softwareId = softwareObject.SOFTWARE_ID;
              const appStoreData = softwareIdWiseStoreData[softwareId] || {};

              return {
                appIsVisible: !userSelectedAppsExist || userSelectedAppSet.has(softwareId),
                appIsDefault: softwareId === userSelectedDefaultApp,
                softwareId,
                appName: appStoreData.displayAppName || softwareObject.SOFTWARE_NAME,
                appVersion: appStoreData.displayVersion || softwareObject.SOFTWARE_VERSION,
                appCategory: appStoreData.appCategory || '---',
                appAccessibility: softwareObject.SOFTWARE_ACCESSIBILITY,
              };
            })
          ];
        }

        startRenderingTable(() => {
          setTableData(tableData);
        });

        setLoading(false);
      } catch (error) {
        console.error(ERROR_MESSAGE, error);
        toast.error(ERROR_MESSAGE);
        setLoading(false);
        setErrorOccured(true);
        setErrorText(error?.toString?.() || '');
      }
    };

    setLoading(true);
    setErrorOccured(false);
    setErrorText('');
    setFetchAppsData(false);
    fetchData();
  }, [fetchAppsData]);

  const updateTable = () => {
    setLoading(true);
    setFetchAppsData(true);
    setErrorOccured(false);
    setErrorText('');
  };

  return (
    <div className="flex flex-col gap-3 overflow-hidden h-full">
      <div>
        <div className="text-xl font-semibold">App Display</div>
        <div>
          Manage which apps to display.
        </div>
      </div>
      <div className="grow overflow-hidden">
        {loading ? (
          <LoadingSpinner size={60} />
        ) : errorOccured ? (
          <div className="w-full h-full flex flex-col items-center justify-center">
            <div className="flex flex-col gap-2 items-center">
              <OctagonAlert size={60} color="#ff0000" strokeWidth={1.5} />
              <p className="max-w-md text-center">
                {ERROR_MESSAGE}
                <br />
                {errorText}
              </p>
            </div>
            <div className="min-h-16 w-full"></div>
          </div>
        ) : isRenderingTable ? (
          <div className="w-full h-full flex flex-col items-center justify-center">
            <div className="flex flex-col gap-2 items-center">
              <Loader size={40} className='animate-spin' />
              <p className="max-w-md text-center">
                Loading table...
              </p>
            </div>
            <div className="min-h-16 w-full"></div>
          </div>
        ) : (
          <AppsTable
            data={tableData}
            onUpdate={updateTable}
          />
        )}
      </div>
    </div>
  );
}
