'use client'

import { useEffect, useState } from "react";
import { useAppState } from "../app-context";
import { toast } from "sonner";
import AppCard from "../app-card";
import { LoadingSpinner } from "@/ikon/components/loading-spinner";
import { CircleAlert, OctagonAlert, TriangleAlert } from "lucide-react";
import fetchAllApps from "../data/all-app-data";
import fetchSubscribedApps from "../data/subscribed-app-data";
import fetchMyApps from "../data/my-app-data";

interface Props {
  viewMode: 'all-apps' | 'subscribed-apps' | 'my-apps' | null;
}

export default function AllApps({ viewMode }: Props) {
  const {
    storeViewMode,
    fetchCurrentMainContent,
    setFetchCurrentMainContent,
    fetchingCurrentMainContent,
    setFetchingCurrentMainContent,
    allApps,
    setAllApps,
    filteredApps
  } = useAppState();

  const [errorOccured, setErrorOccured] = useState<boolean>(false);
  const [errorText, setErrorText] = useState<string>('');

  const isSubscribedAppsView = viewMode ? viewMode === 'subscribed-apps' : storeViewMode === 'subscribed-apps';
  const isMyAppsView = viewMode ? viewMode === 'my-apps' : storeViewMode === 'my-apps';

  useEffect(() => {
    if (!fetchCurrentMainContent) {
      return;
    }

    const fetchAndSetAllApps = async () => {
      try {
        let finalAppData = null;

        if (isSubscribedAppsView) {
          finalAppData = await fetchSubscribedApps();
        } else if (isMyAppsView) {
          finalAppData = await fetchMyApps();
        } else {
          finalAppData = await fetchAllApps();
        }

        setAllApps(finalAppData);
        setFetchingCurrentMainContent(false);
        setFetchCurrentMainContent(false);
        setErrorOccured(false);
      } catch (error) {
        const message = `Could not load ${isSubscribedAppsView ? 'subscribed' : isMyAppsView ? 'my' : 'all'} apps data.`;
        console.error(message, error);
        toast.error(message);

        setErrorOccured(true);
        setFetchingCurrentMainContent(false);
        setFetchCurrentMainContent(false);
        setErrorText(error?.toString?.() || '');
      }
    };

    fetchAndSetAllApps();
  }, [fetchCurrentMainContent]);

  let displayableApps = allApps;

  if (filteredApps) {
    displayableApps = filteredApps;
  }

  return (
    <>
      {fetchingCurrentMainContent ? (
        <div className="h-full w-full flex items-center justify-center">
          <LoadingSpinner size={60} />
        </div>
      ) : displayableApps ? displayableApps.length ? (
        <div className="h-full w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 auto-rows-min gap-4 pe-3">
          {displayableApps.map((appObject) => (
            <AppCard
              key={appObject.appId}
              appId={appObject.appId}
              appName={appObject.appName}
              appPrice={appObject.appPrice}
              appImageUrl={appObject.appImageUrl}
              appVersion={appObject.appVersion}
              appSubscriptionStatus={appObject.appSubscriptionStatus}
              appIsActive={appObject.isActive}
              isEditable={isMyAppsView}
            />
          ))}
        </div>
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center">
          <div className="flex flex-col gap-2 items-center">
            <CircleAlert size={60} strokeWidth={1.5} />
            <p>Could not find app.</p>
          </div>
          <div className="min-h-16 w-full"></div>
        </div>
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center">
          <div className="flex flex-col gap-2 items-center">
            {errorOccured ? (
              <>
                <OctagonAlert size={60} color="#ff0000" strokeWidth={1.5} />
                <p className="max-w-md text-center">An error occured while fetching app data. {errorText}</p>
              </>
            ) : (
              <>
                <TriangleAlert size={60} color="#eeff00" strokeWidth={1.5} />
                <p>Apps data not available.</p>
              </>
            )}
          </div>
          <div className="min-h-16 w-full"></div>
        </div>
      )}
    </>
  );
}
