import { getActiveAccountId } from "@/ikon/utils/actions/account/index";
import { getAllSubscribedSoftwaresForClient } from "@/ikon/utils/api/softwareService/index";
import {
  SingleAppStoreItemObject,
  SingleDisplayAppObject,
  SingleSubscribedAppObject,
} from "./types";
import { getMyInstancesV2 } from "@/ikon/utils/api/processRuntimeService";
import { InstanceV2Props } from "@/ikon/utils/api/processRuntimeService/type";
import { DOWNLOAD_URL } from "@/ikon/utils/config/urls";
import { getTicket } from "@/ikon/utils/actions/auth";

export default async function fetchSubscribedApps(): Promise<
  SingleDisplayAppObject[]
> {
  const accountId = await getActiveAccountId();

  const appStoreInstances: InstanceV2Props<SingleAppStoreItemObject>[] =
    await getMyInstancesV2<SingleAppStoreItemObject>({
      processName: "App Store",
      predefinedFilters: { taskName: "View App" },
    });

  const appStoreData: SingleAppStoreItemObject[] = appStoreInstances.map(
    (instance: InstanceV2Props<SingleAppStoreItemObject>) => instance.data
  );

  const subscribedApps: SingleSubscribedAppObject[] =
    await getAllSubscribedSoftwaresForClient({
      accountId,
    });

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

  const finalAppData = subscribedApps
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
        appSubscriptionStatus: "",
        isActive: appObject.ACTIVE,
      };
    })
    .sort((a, b) => a.appName.localeCompare(b.appName));

  return finalAppData;
}

// async function SubscribedAppData() {
//     const accountId = await getActiveAccountId();
//     const subscribedApps = await getAllSubscribedSoftwaresForClient({ accountId })
//     return subscribedApps;
// }
// export default SubscribedAppData;
