"use client"

import { IconTextButton } from '@/ikon/components/buttons';
import FormInput from '@/ikon/components/form-fields/input';
import FormTextarea from '@/ikon/components/form-fields/textarea';
import { zodResolver } from '@hookform/resolvers/zod';
import { LoaderCircle, Save, Upload } from 'lucide-react';
import React, { useEffect, useMemo, useState } from 'react'
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Form } from '@/shadcn/ui/form';
import { ProfileFormSchema } from './schema';
import FormDateInput from '@/ikon/components/form-fields/date-input';
import { Avatar, AvatarFallback, AvatarImage } from '@/shadcn/ui/avatar';
import { AspectRatioWiseImagesProps, ImageCropperProvider, OriginalImageProps } from '@/ikon/components/image-cropper-upload';
import { imageCropperFilesUpload } from '@/ikon/components/image-cropper-upload/utils';
import { getMyInstancesV2, invokeAction, mapProcessName, startProcessV2 } from '@/ikon/utils/api/processRuntimeService';
import { format } from 'date-fns';
import { ProfileDataProps } from '../type';
import { toast } from 'sonner';
import { updateUserProfile } from '@/ikon/utils/api/loginService';
import { getSrcFromBase64String } from '@/ikon/utils/actions/common/utils';
import PasswordStrengthMeter from '@/ikon/components/password-strength-meter';
import { LoadingSpinner } from '@/ikon/components/loading-spinner';


function ProfileForm({
    profileData,
    showLoading,
    onUpdate
}: {
    profileData: ProfileDataProps;
    showLoading: boolean;
    onUpdate?: () => void;
}) {
    const [isEditing, setIsEditing] = useState<boolean>(false);

    const form = useForm<z.infer<typeof ProfileFormSchema>>({
        resolver: zodResolver(ProfileFormSchema),
        defaultValues: {
            USER_NAME: "",
            USER_EMAIL: "",
            USER_LOGIN: "",
            USER_PHONE: "",
            USER_PASSWORD: "",
            confirmPassword: "",
            about_me: "",
            designation: "",
            dob: '',
        },
    });

    useEffect(() => {
        if (profileData) {
            form.reset({
                USER_NAME: profileData.USER_NAME,
                USER_EMAIL: profileData.USER_EMAIL,
                USER_LOGIN: profileData.USER_LOGIN,
                USER_PHONE: profileData.USER_PHONE,
                about_me: profileData.about_me || '',
                designation: profileData.designation || '',
                dob: profileData.dob ? new Date(profileData.dob) : '',
                USER_PASSWORD: "",
                confirmPassword: "",
            });

            setIsEditing(true);
        }
    }, [profileData, form.reset]);

    const [isHovering, setIsHovering] = useState(false);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [saving, setSaving] = useState(false);

    const [aspectRatioWiseImages, setAspectRatioWiseImages] = useState<AspectRatioWiseImagesProps>();
    const [originalImage, setOriginalImage] = useState<OriginalImageProps>();

    function onCropperChange(originalImage: OriginalImageProps, aspectRatioWiseImages: AspectRatioWiseImagesProps) {
        setOriginalImage(originalImage);
        setAspectRatioWiseImages(aspectRatioWiseImages)
    }

    const [uploadedImages, setUploadedImages] = useState(profileData.imageDetails);
    const userThumbnail = useMemo(() => getSrcFromBase64String(profileData?.USER_THUMBNAIL), [profileData.USER_THUMBNAIL])

    async function saveProfile(data: z.infer<typeof ProfileFormSchema>) {
        setSaving(true);

        let updating = false;

        try {
            await updateUserProfile({
                userName: data.USER_NAME,
                userPassword: data.USER_PASSWORD || '',
                userPhone: data.USER_PHONE,
                userEmail: data.USER_EMAIL,
                userThumbnail: aspectRatioWiseImages?.icon?.split(",")[1] || profileData?.USER_THUMBNAIL || null
            });

            let imageDetails = null;
            if (originalImage) {
                imageDetails = await imageCropperFilesUpload(originalImage, aspectRatioWiseImages);
            }

            const profileInst = await getMyInstancesV2({
                processName: "Profile",
                predefinedFilters: { taskName: "User Profile Edit" },
                projections: ['Data'],
            });

            const newProfileData = {
                userId: profileData.USER_ID,
                userLogin: profileData.USER_LOGIN,
                dob: data.dob ? format(data.dob, "yyyy-MM-dd") : '',
                about_me: data.about_me,
                designation: data.designation,
                imageDetails: imageDetails || profileData.imageDetails
            };

            if (profileInst.length > 0) {
                updating = true;

                await invokeAction({
                    taskId: profileInst[0].taskId,
                    transitionName: "Update User Profile Edit",
                    data: newProfileData,
                    processInstanceIdentifierField: "userId",
                }, []);

                toast.success("Profile updated successfully.");
                setSaving(false);
                onUpdate?.();
                return;
            }

            const processId = await mapProcessName({ processName: 'Profile' });
            await startProcessV2({
                processId,
                data: newProfileData,
                processIdentifierFields: 'userId'
            });

            toast.success("Profile created successfully.");
            setSaving(false);
            onUpdate?.();
        } catch (error) {
            console.error(`An error occured while ${updating ? 'updating' : 'creating'} your profile.`, error);
            toast.error(`An error occured while ${updating ? 'updating' : 'creating'} your profile.`);
            setSaving(false);
        }
    }

    return (
        <>
            {showLoading ? (
                <LoadingSpinner size={60} />
            ) : (
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(saveProfile)}>
                        <div className='flex gap-3'>
                            <ImageCropperProvider
                                uploadedImages={uploadedImages}
                                onCropperChange={onCropperChange}
                                modalOpen={dialogOpen}
                                onModalOpenChange={setDialogOpen}
                            >
                                <div
                                    className={`relative rounded-full${saving ? ' cursor-not-allowed' : ' cursor-pointer'}`}
                                    onMouseEnter={() => setIsHovering(true)}
                                    onMouseLeave={() => setIsHovering(false)}
                                    onClick={() => saving ? () => { } : setDialogOpen(true)}
                                >
                                    <Avatar className="w-32 h-32">
                                        <AvatarImage src={aspectRatioWiseImages?.icon || userThumbnail} />
                                        <AvatarFallback className='bg-muted'>{profileData.USER_NAME?.match(/\b([A-Z])/g)?.join('')}</AvatarFallback>
                                    </Avatar>
                                    {isHovering && !saving && (
                                        <div className="w-full h-full rounded-full bg-accent text-accent-foreground absolute top-0 flex justify-center items-center opacity-75"><Upload /></div>
                                    )}
                                </div>
                            </ImageCropperProvider>
                            <div className='grow h-100'>
                                <FormTextarea formControl={form.control} name={"about_me"} placeholder={"About me..."} formItemClass="h-full" className='h-full' disabled={saving} />
                            </div>
                        </div>

                        <div className='grid grid-cols-3 gap-3 mt-3'>
                            <FormInput formControl={form.control} name={"USER_LOGIN"} label={"User Login"} placeholder={"Enter User Login"} disabled={saving || isEditing} />
                            <FormInput formControl={form.control} name={"USER_NAME"} label={"User Name"} placeholder={"Enter User Name"} disabled={saving} />
                            <FormInput formControl={form.control} name={"USER_EMAIL"} label={"User Email"} placeholder={"Enter User Email"} disabled={saving} />
                            <FormInput formControl={form.control} name={"USER_PHONE"} label={"User Phone"} placeholder={"Enter User Phone"} disabled={saving} />
                            <FormInput formControl={form.control} name={"designation"} label={"Designation"} placeholder={"Enter Designation"} disabled={saving} />
                            <FormDateInput formControl={form.control} name={"dob"} label={"Date of Birth"} placeholder={"Enter Date of Birth"} disabled={saving} />
                            <FormInput type="password" formControl={form.control} name={"USER_PASSWORD"} label={"User Password"} placeholder={"Enter Password"} disabled={saving}
                                formDescription="* Please keep password blank if you would like to preserve old password."
                                extraFormComponent={(value) => <PasswordStrengthMeter value={value || ""} />}
                            />
                            <FormInput type="password" formControl={form.control} name={"confirmPassword"} label={"Confirm Password"} placeholder={"Enter Confirm Password"} disabled={saving} />
                        </div>
                        <IconTextButton
                            className='mt-3'
                            disabled={saving}
                        >
                            {saving ? (
                                <><LoaderCircle className='animate-spin' /> Saving...</>
                            ) : (
                                <><Save /> Save</>
                            )}
                        </IconTextButton>
                    </form>
                </Form>
            )}
        </>
    );
}

export default ProfileForm;
