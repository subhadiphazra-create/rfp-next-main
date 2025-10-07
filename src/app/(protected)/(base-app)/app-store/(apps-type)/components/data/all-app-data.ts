import { getActiveAccountId } from "@/ikon/utils/actions/account/index";
import {
  getAllSubscribedSoftwaresForClient,
  getAvailableSoftwaresForAccount,
} from "@/ikon/utils/api/softwareService/index";
import { toast } from "sonner";
import {
  SingleAppObject,
  SingleAppStoreItemObject,
  SingleDisplayAppObject,
  SingleSubscribedAppObject,
} from "./types";
import { getMyInstancesV2 } from "@/ikon/utils/api/processRuntimeService";
import { InstanceV2Props } from "@/ikon/utils/api/processRuntimeService/type";
import { DOWNLOAD_URL } from "@/ikon/utils/config/urls";
import { getTicket } from "@/ikon/utils/actions/auth";

export async function fetchAllAppData(): Promise<SingleAppObject[]> {
  try {
    const accountId = await getActiveAccountId();
    const allApps: SingleAppObject[] = await getAvailableSoftwaresForAccount({
      accountId,
    });
    return allApps;
  } catch (error) {
    console.error("Could not fetch all apps data.", error);
    toast.error("Could not fetch all apps data.");
    return [];
  }
}

export async function fetchAppStoreData(): Promise<SingleAppStoreItemObject[]> {
  try {
    const appStoreInstances: InstanceV2Props<SingleAppStoreItemObject>[] =
      await getMyInstancesV2<SingleAppStoreItemObject>({
        processName: "App Store",
        predefinedFilters: { taskName: "View App" },
      });

    const appStoreData: SingleAppStoreItemObject[] = appStoreInstances.map(
      (instance: InstanceV2Props<SingleAppStoreItemObject>) => instance.data
    );

    return appStoreData;
  } catch (error) {
    console.error("Could not fetch app store data.", error);
    toast.error("Could not fetch app store data.");
    return [];
  }
}

export async function fetchAllSubscribedApps(): Promise<
  SingleSubscribedAppObject[]
> {
  try {
    const accountId = await getActiveAccountId();
    const subscribedApps: SingleSubscribedAppObject[] =
      await getAllSubscribedSoftwaresForClient({
        accountId,
      });
    return subscribedApps;
  } catch (error) {
    console.error("Could not fetch all subscribed apps.", error);
    toast.error("Could not fetch all subscribed apps.");
    return [];
  }
}

export default async function fetchAllApps(): Promise<
  SingleDisplayAppObject[]
> {
  const accountId = await getActiveAccountId();

  const allAppData: SingleAppObject[] = await getAvailableSoftwaresForAccount({
    accountId,
  });
  console.warn({allAppData})

  const appStoreInstances: InstanceV2Props<SingleAppStoreItemObject>[] =
    await getMyInstancesV2<SingleAppStoreItemObject>({
      processName: "App Store",
      predefinedFilters: { taskName: "View App" },
    });

  const appStoreData: SingleAppStoreItemObject[] = appStoreInstances.map(
    (instance: InstanceV2Props<SingleAppStoreItemObject>) => instance.data
  );
  console.warn({appStoreData})

  const ticket = await getTicket();

  const softwareIdWiseStoreData = appStoreData.reduce((result, storeObject) => {
    result[storeObject.SOFTWARE_ID] = storeObject;
    return result;
  }, {} as Record<string, SingleAppStoreItemObject>);

  const onlyV8_5Softwares = new Set(
    appStoreData
      .filter((storeObject) => storeObject?.ikonVersion?.includes("IKONV8_5"))
      .map((storeObject) => storeObject.SOFTWARE_ID)
  );

  const finalAppData = allAppData
    .filter(
      (appObject) =>
        appObject.SOFTWARE_NAME !== "Base App" &&
        onlyV8_5Softwares.has(appObject.SOFTWARE_ID)
    )
    .map((appObject) => {
      const appId = appObject.SOFTWARE_ID;
      const storeObject = softwareIdWiseStoreData[appId];
      const iconImageInfo = storeObject?.appImages?.iconImageInfo;
      const appImageUrl = iconImageInfo
        ? `${DOWNLOAD_URL}?ticket=${ticket}&resourceId=${iconImageInfo.resourceId}&resourceName=${iconImageInfo.resourceName}&resourceType=${iconImageInfo.resourceType}`
        : undefined;

      return {
        appId,
        appName: storeObject?.displayAppName || appObject.SOFTWARE_NAME,
        appImageUrl,
        appPrice:
          storeObject?.appPrice <= 0
            ? "Free"
            : Intl.NumberFormat("en-IN", {
                style: "currency",
                currency: "USD",
              }).format(storeObject?.appPrice),
        appVersion: storeObject?.displayVersion || appObject.SOFTWARE_VERSION,
        appSubscriptionStatus:
          appObject?.REQUEST_STATUS === "ONTRIAL"
            ? "On Trial"
            : appObject?.REQUEST_STATUS === "SUBSCRIBED" ||
              appObject?.SOFTWARE_ACCESSIBILITY === "DEFAULT" ||
              appObject?.SOFTWARE_OWNER_ID === accountId ||
              appObject?.SOFTWARE_OWNER === accountId
            ? "Subscribed"
            : "",
        isActive: appObject.ACTIVE,
      };
    });

  const subscribedAppData = finalAppData
    .filter((x) => x.appSubscriptionStatus === "Subscribed")
    .sort((a, b) => a.appName.localeCompare(b.appName));

  const onTrialAppData = finalAppData
    .filter((x) => x.appSubscriptionStatus === "On Trial")
    .sort((a, b) => a.appName.localeCompare(b.appName));

  const otherAppData = finalAppData
    .filter((x) => !x.appSubscriptionStatus.length)
    .sort((a, b) => a.appName.localeCompare(b.appName));

  return [...subscribedAppData, ...onTrialAppData, ...otherAppData];
}
