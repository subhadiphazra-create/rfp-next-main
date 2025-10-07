'use client';

import { getProfileData } from "@/ikon/utils/actions/auth";
import { getMyInstancesV2 } from "@/ikon/utils/api/processRuntimeService";
import { useEffect, useReducer, useState } from "react";
import { ProfileDataProps } from "../type";
import { toast } from "sonner";
import ProfileForm from "../profile-form";

const EMPTY_PROFILE_DATA: ProfileDataProps = {
  USER_ID: '',
  USER_LOGIN: '',
  USER_NAME: '',
  USER_EMAIL: '',
  USER_PHONE: ''
};

export default function ProfileClient() {
  const [fetchData, setFetchData] = useState<boolean>(false);
  const [isFetching, setIsFetching] = useState<boolean>(true);
  const [profileData, setProfileData] = useState<ProfileDataProps | null>(null);

  useEffect(() => {
    if (fetchData) {
      setFetchData(false);
      setProfileData(null);
      return;
    }

    if (profileData) {
      return;
    }

    const fetchProfileData = async () => {
      let profileData = await getProfileData();

      try {
        const profileInstanceData = await getMyInstancesV2<any>({
          processName: "Profile",
          predefinedFilters: { taskName: "User Profile View" }
        });

        const data = profileInstanceData?.[0]?.data || {};
        setProfileData({ ...profileData, ...data });
        setIsFetching(false);
      } catch (error) {
        console.error(`Could not fetch profile data.`, error);
        toast.error(`Could not fetch profile data.`);
        setIsFetching(false);
      }
    };

    setIsFetching(true);
    fetchProfileData();
  }, [fetchData, profileData]);

  return (
    <ProfileForm
      profileData={profileData || EMPTY_PROFILE_DATA}
      showLoading={isFetching}
      onUpdate={() => setFetchData(true)}
    />
  );
}
