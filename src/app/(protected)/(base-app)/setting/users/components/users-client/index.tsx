"use client";

import { useEffect, useState } from "react";
import UsersTable from "../usersTable";
import { toast } from "sonner";
import { getActiveAccountId } from "@/ikon/utils/actions/account";
import { getAllSubscribedSoftwaresForClient } from "@/ikon/utils/api/softwareService";
import { getAllRoleForSoftwaresV2 } from "@/ikon/utils/api/roleService";
import { LoadingSpinner } from "@/ikon/components/loading-spinner";
import { OctagonAlert } from "lucide-react";
import getUserMapForCurrentAccount from "../utils/getUserMapForCurrentAccount";
import { CLIENT_ADMIN_GROUP_ID } from "../data/constants";

const ERROR_MESSAGE = "Could not fetch user details map and active roles data.";

async function SubscribedSoftwareNameMaps() {
  const accountId = await getActiveAccountId();
  return getAllSubscribedSoftwaresForClient({ accountId }) || []; // Ensure it's always an array
}

export default function UsersClient() {
  const [loading, setLoading] = useState<boolean>(true);
  const [errorOccured, setErrorOccured] = useState<boolean>(true);
  const [errorText, setErrorText] = useState<string>("");
  const [userDetailsMap, setEserDetailsMap] = useState<Record<
    string,
    any
  > | null>(null);
  const [allActiveRoles, setAllActiveRoles] = useState<Record<
    string,
    any
  > | null>(null);
  const [updateData, setUpdateData] = useState<boolean>(true);

  useEffect(() => {
    if (!updateData) {
      return;
    }

    const fetchData = async () => {
      try {
        const userMapForCurrentAccount = await getUserMapForCurrentAccount({});

        for (const userId in userMapForCurrentAccount) {
          const groupIds: any[] = userMapForCurrentAccount[userId]?.groupIds || [];
          userMapForCurrentAccount[userId].isClientAdmin = groupIds.indexOf(CLIENT_ADMIN_GROUP_ID) >= 0;
        }

        let allSubscribedAppsId: string[] = [];
        let appIdWiseAppDetails: Record<string, any> = {};

        // const baseSoftwareId = await getBaseSoftwareId();
        const subscribedApps = await SubscribedSoftwareNameMaps();

        if (!Array.isArray(subscribedApps)) {
          console.error("subscribedApps is not an array:", subscribedApps);
          return <div>Error loading app Subscribed App Data</div>;
        }

        subscribedApps
          .filter((e) => e?.SOFTWARE_ID) // && e.SOFTWARE_ID !== baseSoftwareId) // Ensure SOFTWARE_ID exists
          .map((e) => {
            allSubscribedAppsId.push(e.SOFTWARE_ID);
            e.displayAppName = e.displayAppName || e.SOFTWARE_NAME;
            e.displayVersion = e.displayVersion || e.SOFTWARE_VERSION;
            appIdWiseAppDetails[e.SOFTWARE_ID] = e;
          });

        if (allSubscribedAppsId.length > 0) {
          const allRoles = await getAllRoleForSoftwaresV2({
            softwareIds: allSubscribedAppsId,
          });

          if (Array.isArray(allRoles)) {
            const activeRoles = allRoles
              .filter(
                (role) =>
                  role?.ACTIVE === true && appIdWiseAppDetails[role.SOFTWARE_ID]
              )
              .map((role) => ({
                ...role,
                displayAppName:
                  appIdWiseAppDetails[role.SOFTWARE_ID].displayAppName,
              }));

            setAllActiveRoles(activeRoles);
          }
        }

        setEserDetailsMap(userMapForCurrentAccount);
        setLoading(false);
      } catch (error) {
        console.error(ERROR_MESSAGE, error);
        toast.error(ERROR_MESSAGE);

        setLoading(false);
        setErrorOccured(true);
        setErrorText(error?.toString?.() || "");
      }
    };

    setUpdateData(false);
    setLoading(true);
    setErrorOccured(false);
    setErrorText("");
    fetchData();
  }, [userDetailsMap, allActiveRoles, updateData]);

  return (
    <div className="flex flex-col gap-3 overflow-hidden h-full">
      <div>
        <div className="text-xl font-semibold">Users</div>
        <div>Add or edit user and assign them in your app</div>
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
        ) : (
          <UsersTable
            usersDetails={userDetailsMap || []}
            membershipDetails={allActiveRoles || []}
            updateData={() => setUpdateData(true)}
          />
        )}
      </div>
    </div>
  );
}
