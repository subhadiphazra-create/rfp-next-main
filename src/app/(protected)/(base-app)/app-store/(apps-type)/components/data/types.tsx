import { FileinfoProps } from "@/ikon/utils/api/file-upload/type";

export interface SingleAppObject {
  SOFTWARE_ID: string;
  SOFTWARE_NAME: string;
  SOFTWARE_DESCRIPTION?: string;
  SOFTWARE_VERSION: number,
  SOFTWARE_STATUS: string;
  SOFTWARE_OWNER: string;
  SOFTWARE_OWNER_ID?: string;
  SOFTWARE_OWNER_ACCOUNT_NAME: string;
  SOFTWARE_DEVELOPER: string;
  SOFTWARE_ACCESSIBILITY: string;
  ACTIVE: boolean;
  REQUEST_TYPE: string | null;
  REQUEST_STATUS: string | null;
  REQUEST_ID: string | null;
}

export interface IkonResource {
  resourceId: string;
  resourceName: string;
  resourceSize: number;
  resourceType: string;
}

export interface SingleAppStoreItemObject {
  SOFTWARE_ID: string;
  displayAppName: string;
  displayVersion: number | string;
  appCategory: string;
  appLink: string;
  appPrice: number;
  appStack: string[];
  ikonVersion: string[];
  appLogo: string;
  appImages: {
    imageName: string;
    imageDescription: string;
    originalImageInfo: IkonResource,
    landscapeImageInfo: IkonResource,
    portaitImageInfo: IkonResource,
    iconImageInfo: IkonResource
  },
  appPreview: IkonResource,
  appDisplayIcon: {} | null,
  appVideo: FileinfoProps | null
}

export interface SingleSubscribedAppObject {
  ACCOUNT_ID: string;
  SOFTWARE_ID: string;
  SOFTWARE_NAME: string;
  SOFTWARE_VERSION: number;
  SOFTWARE_DESCRIPTION: string;
  SOFTWARE_OWNER_ID: string;
  SOFTWARE_OWNER_NAME: string;
  SOFTWARE_ACCESSIBILITY: string;
  ACTIVE: boolean;
  PURCHASE_DATE: string;
  EXPIRES_ON: string | null;
}

export interface SingleDisplayAppObject {
  appId: string;
  appName: string;
  appImageUrl: string | undefined;
  appPrice: string;
  appVersion: string | number;
  appSubscriptionStatus: string;
  isActive: boolean;
}
