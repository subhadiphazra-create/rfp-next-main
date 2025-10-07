'use client'

import { useImageCropper } from "@/ikon/components/image-cropper-upload";
import CropperForm from "@/ikon/components/image-cropper-upload/cropper-form";
import { imageCropperFilesUpload, uploadedImagesToCropperImgObj } from "@/ikon/components/image-cropper-upload/utils";
import MultiCombobox from "@/ikon/components/multi-combobox";
import { getFullAccountTree } from "@/ikon/utils/api/accountService";
import { getMyInstancesV2, invokeAction, mapProcessName, startProcessV2 } from "@/ikon/utils/api/processRuntimeService";
import { InstanceV2Props } from "@/ikon/utils/api/processRuntimeService/type";
import { createSoftware, editSoftware, getSoftwareById } from "@/ikon/utils/api/softwareService";
import { Button } from "@/shadcn/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/shadcn/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/shadcn/ui/form";
import { Input } from "@/shadcn/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shadcn/ui/select";
import { Textarea } from "@/shadcn/ui/textarea";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/shadcn/ui/tooltip";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowBigDownDash, CircleCheck, CloudUpload, FolderPlus, ImagePlus, ImageUp, Import, LoaderCircle, MousePointerClick, Save } from "lucide-react";
import { ReactNode, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { SingleAppObject, SingleAppStoreItemObject } from "../data/types";
import { useAppState } from "../app-context";
import { fetchAllAppData, fetchAppStoreData } from "../data/all-app-data";
import IconForm from "../icon-form";
import VideoForm from "../video-form";
import { singleFileUpload } from "@/ikon/utils/api/file-upload";
import { FileinfoProps } from "@/ikon/utils/api/file-upload/type";

interface Props {
  trigger?: ReactNode;
  triggerTooltip?: string;
  isModal?: boolean;
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  preventOuterInteractions?: boolean;
  dialogState: 'create' | 'edit';
  appId?: string;
  onSave?: (...args: any) => void;
  onUpdate?: (...args: any) => void;
  onFailure?: (...args: any) => void;
  initialData?: object;
}

interface OwnerAccount {
  accountId: string;
  accountName: string;
}

const APP_CATEGORY = ['Engineering', 'Construction', 'Infrastructure', 'Services', 'Energy', 'IT Infrastructure', 'Data Management', 'Consulting and Strategy and entreprise solution'];
const APP_DEVELOPMENT_STATUS = [
  { name: 'Under Development', value: 'UNDER_DEVELOPEMENT' },
  { name: 'Ready To Use', value: 'READY_TO_USE' },
  { name: 'UAT Deployment In-Progress', value: 'UAT_DEPLOYEMENT_PENDING' },
  { name: 'UAT Deployed', value: 'UAT_DEPLOYEMENT_COMPLETE' },
  { name: 'PROD Deployment In-Progress', value: 'PROD_DEPLOYEMENT_PENDING' },
  { name: 'Prod Deployed', value: 'PROD_DEPLOYEMENT_COMPLETE' },
];
const APP_ACCESSIBILITY = [
  { name: 'Private', value: 'PRIVATE' },
  { name: 'Public', value: 'PUBLIC' },
  { name: 'Default', value: 'DEFAULT' },
];

const FORM_SCHEMA = z.object({
  appName: z.string().min(1, {
    message: 'App name is required.'
  }),
  appVersion: z.union([
    z.string().min(1, { message: 'Version cannot be an empty string.' }),
    z.number().positive({ message: 'Numeric version must be a positive number.' })
  ], {
    required_error: 'App version is required.'
  }),
  appCategory: z.string().min(1, {
    message: 'App category is required.'
  }),
  appLink: z.string().url({
    message: "Please enter a valid URL."
  }).optional(),
  appDevelopmentStatus: z.string().min(1, {
    message: 'App development status is required.'
  }),
  appAccessibility: z.string().min(1, {
    message: 'App accessibility is required.'
  }),
  appOwner: z.string().min(1, {
    message: 'App owner is required.'
  }),
  appPrice: z.coerce.number({
    invalid_type_error: 'App price must be a number.'
  }).min(0, {
    message: 'Price cannot be negative.'
  }).optional(),
  appIkonVersion: z.array(z.string()).min(1, {
    message: 'At least one App Ikon version is required.'
  }),
  appDescription: z.string().min(1, {
    message: 'App description is required.'
  }),
});

type AppFormData = z.infer<typeof FORM_SCHEMA>;

export default function CreateOrEditAppDialog({
  trigger,
  triggerTooltip,
  isModal = true,
  isOpen = false,
  onOpenChange = () => { },
  preventOuterInteractions = true,
  dialogState,
  appId,
  onSave,
  onUpdate,
  onFailure,
  initialData
}: Props) {
  const { setFetchCurrentMainContent, setFetchingCurrentMainContent, setAllApps } = useAppState();
  const { originalImage, setOriginalImage, aspectRatioWiseImages, setAspectRatioWiseImages } = useImageCropper();

  const [isModalOpen, setIsModalOpen] = useState<boolean>(isOpen);
  const [fetchingOwnerAccounts, setFetchingOwnerAccounts] = useState<boolean>(true);
  const [ownerAccounts, setOwnerAccounts] = useState<OwnerAccount[] | null>(null);
  const [imageUploadMode, setImageUploadMode] = useState<boolean>(false);
  const [newImageFileAdded, setNewImageFileAdded] = useState<boolean>(false);
  const [videoUploadMode, setVideoUploadMode] = useState<boolean>(false);
  const [newVideoFileAdded, setNewVideoFileAdded] = useState<boolean>(false);
  const [videoFile, setVideoFile] = useState<any>(null);
  const [selectIconMode, setSelectIconMode] = useState<boolean>(false);
  const [selectedIcon, setSelectedIcon] = useState<string>('');

  const createMode = dialogState === 'create';

  const [appTaskId, setAppTaskId] = useState<string | null>(null);
  const [savedAppData, setSavedAppData] = useState<SingleAppStoreItemObject | null>(null);
  const [savedSoftwareData, setSavedSoftwareData] = useState<SingleAppObject | null>(null);
  const [fetchingAppData, setFetchingAppData] = useState<boolean>(!createMode && (appId !== undefined && appId.length > 0));
  const [resetFormData, setResetFormData] = useState<boolean>(false);
  const [currentAppName, setCurrentAppName] = useState<string>('');
  const [isValidating, setIsValidating] = useState<boolean>(true);

  const form = useForm<AppFormData>({
    resolver: zodResolver(FORM_SCHEMA),
    defaultValues: initialData || {
      appName: '',
      appVersion: 1,
      appCategory: '',
      appLink: '',
      appDevelopmentStatus: '',
      appAccessibility: '',
      appOwner: '',
      appPrice: 0,
      appIkonVersion: [],
      appDescription: '',
    }
  });

  const { isSubmitting } = form.formState;

  useEffect(() => {
    if (!isOpen) {
      form.reset(initialData);
    }
  }, [isOpen, initialData, form]);

  useEffect(() => {
    if (!isModalOpen || ownerAccounts || !fetchingOwnerAccounts) {
      return;
    }

    const fetchOwnerAccounts = async () => {
      const accounts = await getFullAccountTree();

      const accountData: OwnerAccount[] = (accounts?.children || []).filter((accountObject: any) => accountObject.ACTIVE).map((accountObject: any) => ({
        accountId: accountObject.ACCOUNT_ID,
        accountName: accountObject.ACCOUNT_NAME
      })).sort(({ accountName: a }: OwnerAccount, { accountName: b }: OwnerAccount) => {
        if (a.length === 0) return 1;
        if (b.length === 0) return -1;
        return a.localeCompare(b);
      });

      setFetchingOwnerAccounts(false);
      setOwnerAccounts(accountData);
    };

    fetchOwnerAccounts();
  }, [isModalOpen, fetchingOwnerAccounts, ownerAccounts]);

  useEffect(() => {
    if (!isModalOpen || !fetchingAppData) {
      return;
    }

    const fetchSavedAppData = async () => {
      try {
        const appStoreInstance: InstanceV2Props<SingleAppStoreItemObject>[] =
          await getMyInstancesV2<SingleAppStoreItemObject>({
            processName: "App Store",
            predefinedFilters: { taskName: "Edit App" },
            mongoWhereClause: `this.Data.SOFTWARE_ID == '${appId}'`
          });

        const instance = appStoreInstance?.[0] || {};
        const appData = instance.data || null;
        const softwareData = await getSoftwareById({ softwareId: appData.SOFTWARE_ID });

        setAppTaskId(instance.taskId);
        setSavedAppData(appData);
        setSavedSoftwareData(softwareData);
        setFetchingAppData(false);
        setResetFormData(true);
      } catch (error) {
        console.error(`Could not fetch app data.`, error);
        toast.error(`Could not fetch app data.`);
        setFetchingAppData(false);
        onFailure?.(error);
      }
    };

    fetchSavedAppData();
  }, [isModalOpen, fetchingAppData, savedAppData, savedSoftwareData]);

  useEffect(() => {
    if (!isModalOpen || !resetFormData || !savedAppData || !savedSoftwareData) {
      return;
    }

    console.warn({ savedAppData, savedSoftwareData })
    setCurrentAppName(savedAppData.displayAppName || savedSoftwareData.SOFTWARE_NAME);

    form.reset({
      appName: savedAppData.displayAppName,
      appVersion: savedAppData.displayVersion,
      appCategory: savedAppData.appCategory,
      appLink: savedAppData.appLink,
      appDevelopmentStatus: savedSoftwareData.SOFTWARE_STATUS,
      appAccessibility: savedSoftwareData.SOFTWARE_ACCESSIBILITY,
      appOwner: savedSoftwareData.SOFTWARE_OWNER,
      appPrice: savedAppData.appPrice,
      appIkonVersion: savedAppData.ikonVersion,
      appDescription: savedSoftwareData.SOFTWARE_DESCRIPTION,
    });

    setSelectedIcon(savedAppData.appLogo);
    setVideoFile(savedAppData.appVideo);

    const uploadImages = async () => {
      const uploadedImageInfo = await uploadedImagesToCropperImgObj(savedAppData.appImages);
      console.warn({ uploadedImageInfo });
      if (uploadedImageInfo) {
        setOriginalImage(uploadedImageInfo?.originalImage);
        setAspectRatioWiseImages(uploadedImageInfo?.aspectRatioWiseImages);
      }
    };

    uploadImages();
  }, [isModalOpen, savedAppData, savedSoftwareData, resetFormData]);

  let dialogTriggerNode = undefined;

  if (trigger) {
    if (triggerTooltip) {
      dialogTriggerNode = (
        <Tooltip>
          <TooltipTrigger asChild>
            <DialogTrigger asChild>
              {trigger}
            </DialogTrigger>
          </TooltipTrigger>
          <TooltipContent>{triggerTooltip}</TooltipContent>
        </Tooltip>
      );
    } else {
      dialogTriggerNode = (
        <DialogTrigger asChild>
          {trigger}
        </DialogTrigger>
      );
    }
  }

  const reloadView = () => {
    setAllApps(null);
    setFetchingCurrentMainContent(true);
    setFetchCurrentMainContent(true);
  };

  const handleSubmit = async (values: AppFormData) => {
    try {
      const allAppData = await fetchAllAppData();
      const appStoreData = await fetchAppStoreData();
      let appNameAlreadyTaken = false;

      for (let appObject of allAppData) {
        const appName = values.appName;
        appNameAlreadyTaken = appName !== currentAppName && appName === appObject.SOFTWARE_NAME;

        if (appNameAlreadyTaken) {
          break;
        }
      }

      for (let storeObject of appStoreData) {
        const appName = values.appName;
        appNameAlreadyTaken = appName !== currentAppName && appName === storeObject.displayAppName;

        if (appNameAlreadyTaken) {
          break;
        }
      }

      if (appNameAlreadyTaken) {
        form.setError('appName', {
          type: 'manual',
          message: 'This name is already taken. Please choose another.',
        });
        setIsValidating(true);
        return;
      }

      setIsValidating(false);

      let appImages: Record<any, any> | null = null;
      let videoFileInfo: FileinfoProps | null = null;

      if (newImageFileAdded) {
        appImages = await imageCropperFilesUpload(originalImage, aspectRatioWiseImages);
      }

      if (newVideoFileAdded) {
        videoFileInfo = await singleFileUpload(videoFile);
      }

      if (createMode) {
        const softwareId = await createSoftware({
          softwareName: values.appName,
          softwareDescription: values.appDescription,
          softwareVersion: typeof values.appVersion === 'string' ? parseInt(values.appVersion) : values.appVersion,
          softwareOwnerAccount: values.appOwner,
          softwareDeveloperAccount: values.appOwner,
          softwareManagerAccount: null,
          softwareAccessibility: values.appAccessibility,
          softwareStatus: values.appDevelopmentStatus,
        });

        const data = {
          SOFTWARE_ID: softwareId,
          displayAppName: values.appName,
          displayVersion: values.appVersion,
          appCategory: values.appCategory,
          appLink: values.appLink,
          appPrice: values.appPrice,
          ikonVersion: values.appIkonVersion,
          appLogo: selectedIcon,
          appImages,
          appPreview: appImages?.originalImageInfo,
          appDisplayIcon: null,
          appVideo: videoFileInfo
        };

        const processId = await mapProcessName({ processName: 'App Store' });

        await startProcessV2({
          processId,
          data,
          processIdentifierFields: 'SOFTWARE_ID'
        });

        toast.success(`Created app, '${values.appName}'.`);
        onSave?.(data);
      } else {
        if (!savedAppData || !savedSoftwareData || !appTaskId) {
          throw new Error('Saved data was not fetched properly.');
        }

        await editSoftware({
          softwareId: savedAppData.SOFTWARE_ID || savedSoftwareData.SOFTWARE_ID,
          softwareName: values.appName,
          softwareDescription: values.appDescription,
          softwareVersion: typeof values.appVersion === 'string' ? parseInt(values.appVersion) : values.appVersion,
          softwareDeveloperAccount: values.appOwner,
          softwareManagerAccount: null,
          softwareAccessibility: values.appAccessibility,
          softwareStatus: values.appDevelopmentStatus,
        });

        const data = {
          ...savedAppData,

          displayAppName: values.appName,
          displayVersion: values.appVersion,
          appCategory: values.appCategory,
          appLink: values.appLink,
          appPrice: values.appPrice,
          ikonVersion: values.appIkonVersion,
          appLogo: selectedIcon,

          ...(newImageFileAdded ? {
            appImages: appImages,
            appPreview: appImages?.originalImageInfo
          } : {}),

          ...(newVideoFileAdded ? {
            appVideo: videoFileInfo
          } : {})
        };

        await invokeAction({
          taskId: appTaskId,
          transitionName: 'Update App',
          data,
          processInstanceIdentifierField: 'SOFTWARE_ID'
        });

        toast.success(`Updated app, ${values.appName === savedAppData.displayAppName ? `'${values.appName}'` : `'${savedAppData.displayAppName}' -> '${values.appName}'`}.`);
        onUpdate?.(null);
      }

      reloadView();
      setIsModalOpen(false);
    } catch (error) {
      console.error(`Could not ${createMode ? 'create' : 'update'} app.`, error);
      toast.error(`Could not ${createMode ? 'create' : 'update'} app.`);
      setIsValidating(true);
      onFailure?.(error);
    }
  };

  return (
    <Dialog
      modal={isModal}
      open={isModalOpen}
      onOpenChange={(open) => {
        if (imageUploadMode || videoUploadMode || selectIconMode) {
          setImageUploadMode(false);
          setVideoUploadMode(false);
          setSelectIconMode(false);
          return;
        }

        if (!open) {
          form.reset({});
          setCurrentAppName('');
          setIsValidating(true);
          setOwnerAccounts(null);
          setFetchingOwnerAccounts(true);
          setOriginalImage({
            image: '',
            name: '',
            description: '',
          });
          setAspectRatioWiseImages({
            landscape: '',
            potrait: '',
            icon: '',
          });
          setSavedAppData(null);
          setSavedSoftwareData(null);
          setFetchingAppData(!createMode && (appId !== undefined && appId.length > 0));
          setResetFormData(false);
          setNewImageFileAdded(false);
          setNewVideoFileAdded(false);
          setVideoFile(null);
          setSelectedIcon('');
        }

        onOpenChange(open);
        setIsModalOpen(open);
      }}
    >

      {trigger && dialogTriggerNode}

      <DialogContent
        className={imageUploadMode ? 'max-w-full lg:max-w-5xl max-h-full overflow-auto' : 'sm:max-w-[50%]'}
        onInteractOutside={preventOuterInteractions ? (e) => e.preventDefault() : () => { }}
      >

        <DialogHeader>
          <DialogTitle>
            {imageUploadMode ? 'Upload App Logo' : videoUploadMode ? 'Upload App Video' : selectIconMode ? 'Select App Icon' : createMode ? 'Create App' : fetchingAppData ? (
              <div className="flex items-center gap-5">
                <span>Edit App</span>
                <span className="flex items-center text-sm font-light gap-1 px-2 py-0.5 border border-dashed rounded-md">
                  <ArrowBigDownDash size={16} className="animate-bounce" />
                  Fetching app/software info...
                </span>
              </div>
            ) : 'Edit App'}
          </DialogTitle>
          <DialogDescription></DialogDescription>
        </DialogHeader>

        {imageUploadMode ? (
          <CropperForm onNewFileUpload={() => setNewImageFileAdded(true)} />
        ) : videoUploadMode ? (
          <VideoForm
            video={videoFile}
            onNewFileUpload={(file: any) => {
              setNewVideoFileAdded(true);
              setVideoFile(file);
            }} />
        ) : selectIconMode ? (
          <div className='max-h-[75%]'>
            <IconForm icon={selectedIcon} onIconSelection={setSelectedIcon} />
          </div>
        ) : (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleSubmit)} className="grid grid-cols-2 gap-4">

              <div className="space-y-5">
                <FormField
                  control={form.control}
                  name="appName"
                  render={({ field }) => (
                    <FormItem className="grid gap-2">
                      <FormLabel>App Name</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Enter app name"
                          {...field}
                          disabled={isSubmitting || fetchingAppData}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="appCategory"
                  render={({ field }) => (
                    <FormItem className="grid gap-2">
                      <FormLabel>Category</FormLabel>
                      <FormControl>
                        <Select
                          onValueChange={field.onChange}
                          value={field.value}
                          disabled={isSubmitting || fetchingAppData}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select app category" />
                          </SelectTrigger>
                          <SelectContent>
                            {APP_CATEGORY.map((item, index) => (
                              <SelectItem
                                key={`${index}-${item}`}
                                value={item}
                              >
                                {item}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="appDevelopmentStatus"
                  render={({ field }) => (
                    <FormItem className="grid gap-2">
                      <FormLabel>Development Status</FormLabel>
                      <FormControl>
                        <Select
                          onValueChange={field.onChange}
                          value={field.value}
                          disabled={isSubmitting || fetchingAppData}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select app development status" />
                          </SelectTrigger>
                          <SelectContent>
                            {APP_DEVELOPMENT_STATUS.map(({ name, value }, index) => (
                              <SelectItem
                                key={`${index}-${value}`}
                                value={value}
                              >
                                {name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="appOwner"
                  render={({ field }) => (
                    <FormItem className="grid gap-2">
                      <FormLabel>Owner</FormLabel>
                      <FormControl>
                        {fetchingOwnerAccounts ? (
                          <Input
                            placeholder="Fetching owner accounts..."
                            disabled
                          />
                        ) : (
                          <Select
                            value={field.value}
                            onValueChange={field.onChange}
                            disabled={isSubmitting || fetchingAppData}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select app owner" />
                            </SelectTrigger>
                            <SelectContent>
                              {(ownerAccounts || []).map(({ accountId, accountName }) => (
                                <SelectItem
                                  key={accountId}
                                  value={accountId}
                                >
                                  {accountName.length > 0 ? accountName : '[UNNAMED]'}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        )}
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="appIkonVersion"
                  render={({ field }) => {
                    const handleValueChange = (newValues: string[]) => {
                      const sortedNewValues = JSON.stringify([...newValues].sort());
                      const sortedCurrentValues = JSON.stringify([...(field.value || [])].sort());

                      if (sortedNewValues !== sortedCurrentValues) {
                        field.onChange(newValues);
                      }
                    };

                    return (
                      <FormItem className="grid gap-2">
                        <FormLabel>Ikon Version</FormLabel>
                        <FormControl>
                          {fetchingAppData ? (
                            <Input
                              placeholder="Select Ikon version(s)"
                              disabled
                            />
                          ) : isSubmitting ? (
                            <Input
                              placeholder={field.value.length > 0 ? field.value.join(', ') : 'Select Ikon version(s)'}
                              disabled
                            />
                          ) : (
                            <MultiCombobox
                              key={JSON.stringify(field.value)}
                              placeholder='Select Ikon version(s)'
                              defaultValue={field.value}
                              onValueChange={handleValueChange}
                              items={[
                                { value: 'IKONV8', label: 'Ikon V8' },
                                { value: 'IKONV8_5', label: 'Ikon V8.5' },
                              ]}
                            />
                          )}
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    );
                  }}
                />
              </div>

              <div className="space-y-5">
                <FormField
                  control={form.control}
                  name="appVersion"
                  render={({ field }) => (
                    <FormItem className="grid gap-2">
                      <FormLabel>App Version</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Enter app version"
                          {...field}
                          disabled={isSubmitting || fetchingAppData}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="appLink"
                  render={({ field }) => (
                    <FormItem className="grid gap-2">
                      <FormLabel>Link</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Enter app link"
                          {...field}
                          disabled={isSubmitting || fetchingAppData}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="appAccessibility"
                  render={({ field }) => (
                    <FormItem className="grid gap-2">
                      <FormLabel>Accessibility</FormLabel>
                      <FormControl>
                        <Select
                          onValueChange={field.onChange}
                          value={field.value}
                          disabled={isSubmitting || fetchingAppData}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select app accessibility" />
                          </SelectTrigger>
                          <SelectContent>
                            {APP_ACCESSIBILITY.map(({ name, value }, index) => (
                              <SelectItem
                                key={`${index}-${value}`}
                                value={value}
                              >
                                {name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="appPrice"
                  render={({ field }) => (
                    <FormItem className="grid gap-2">
                      <FormLabel>Price</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          min={0}
                          placeholder="Enter app price"
                          {...field}
                          disabled={isSubmitting || fetchingAppData}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className='col-span-2'>
                <FormField
                  control={form.control}
                  name="appDescription"
                  render={({ field }) => (
                    <FormItem className="grid gap-2">
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Enter app description"
                          {...field}
                          disabled={isSubmitting || fetchingAppData}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="col-span-1 flex gap-2">
                <Button
                  type='button'
                  variant='outline'
                  onClick={() => setImageUploadMode(true)}
                  disabled={isSubmitting || fetchingAppData}
                >
                  <ImageUp /> Upload App Logo {newImageFileAdded && <CircleCheck color="#1eff00" />}
                </Button>

                <Button
                  type='button'
                  variant='outline'
                  onClick={() => setVideoUploadMode(true)}
                  disabled={isSubmitting || fetchingAppData}
                >
                  <CloudUpload /> Upload App Video {newVideoFileAdded && <CircleCheck color="#1eff00" />}
                </Button>

                <Button
                  type='button'
                  variant='outline'
                  onClick={() => setSelectIconMode(true)}
                  disabled={isSubmitting || fetchingAppData}
                >
                  <MousePointerClick /> Select App Icon {selectedIcon && <CircleCheck color="#1eff00" />}
                </Button>
              </div>

              <DialogFooter className='col-span-2'>
                <Button
                  type="submit"
                  variant="outline"
                  disabled={isSubmitting || fetchingOwnerAccounts || fetchingAppData}
                >
                  {isSubmitting ? (
                    <><LoaderCircle className='animate-spin' /> {isValidating ? 'Validating...' : createMode ? 'Saving...' : 'Updating...'}</>
                  ) : (
                    <><Save /> {createMode ? 'Save' : 'Update'}</>
                  )}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        )}

        {imageUploadMode && (
          <DialogFooter>
            <Button
              variant='outline'
              onClick={() => setImageUploadMode(false)}
            >
              <ImagePlus /> Save Changes
            </Button>
          </DialogFooter>
        )}

        {videoUploadMode && (
          <DialogFooter>
            <Button
              variant='outline'
              onClick={() => setVideoUploadMode(false)}
            >
              <FolderPlus /> Save Changes
            </Button>
          </DialogFooter>
        )}

      </DialogContent>

    </Dialog>
  );
}
