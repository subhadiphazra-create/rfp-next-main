'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/shadcn/ui/card'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/shadcn/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shadcn/ui/tabs'
import React, { ChangeEvent, useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { UserDetailsForm } from './schema'
import { zodResolver } from '@hookform/resolvers/zod'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/shadcn/ui/form'
import FormInput from '@/ikon/components/form-fields/input'
import { TextButton } from '@/ikon/components/buttons'
import { Eye, EyeOff, KeyRound, LoaderCircle, Save } from 'lucide-react'
import { DTColumnsProps, DTExtraParamsProps } from '@/ikon/components/data-table/type'
import { DataTable } from '@/ikon/components/data-table'
import { createUserV2, editUser } from '@/ikon/utils/api/userService'
import { LoadingSpinner } from '@/ikon/components/loading-spinner'
import RoleMembershipInfo from './roleMembershipInfo'
import SaveUsersData from './saveUsersData'
import { getEmailData } from './saveNewUserData'
import { getActiveAccountId } from '@/ikon/utils/actions/account'
import PasswordStrengthMeter from '@/ikon/components/password-strength-meter'
import { Button } from '@/shadcn/ui/button'
import { Input } from '@/shadcn/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shadcn/ui/select'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/shadcn/ui/tooltip'
import { getBaseSoftwareId } from '@/ikon/utils/actions/software'
import getCurrentCountryCode from './utils/getCurrentCountryCode'
import countryCodes from "./data/country-codes.json";
import { COUNTRY_CODE_WISE_COUNTRY_NAME, COUNTRY_CODE_WISE_DIAL_CODE, CURRENT_COUNTRY_CODE, DIAL_CODE_WISE_COUNTRY_CODE } from './data/constants'
import ReactCountryFlag from "react-country-flag"
import { toast } from 'sonner';
import { Badge } from '@/shadcn/ui/badge';
import getUserMapForCurrentAccount from './utils/getUserMapForCurrentAccount';

function generateRandomPassword() {
    const length = 20;
    const charset = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    const specialChars = "@#$";
    let retVal = "";
    retVal += specialChars.charAt(Math.floor(Math.random() * specialChars.length));
    for (var i = 1, n = charset.length; i < length; ++i) {
        retVal += charset.charAt(Math.floor(Math.random() * n));
    }
    return charset.charAt(Math.floor(Math.random() * charset.length)) + retVal.split('').sort(function () { return 0.5 - Math.random() }).join('');
}

export default function UsersFormRoleModal({ open, setOpen, editUserDetails, membershipDetails, updateData }: any) {
    const [isEditMode, setIsEditMode] = useState<boolean>(false);
    const [currentLogin, setCurrentLogin] = useState<string>('');
    const [isPending, setIsPending] = useState<boolean>(false);
    const [selectedRoleForUser, setSelectedRoleForUser] = useState<Record<string, any>>({})
    const [membershipLoading, setMembershipLoading] = useState<boolean>(false);
    const [currentUserId, setCurrentUserId] = useState<string>('');
    const [showPassword, setShowPassword] = useState(false);
    const [randomPassword, setRandomPassword] = useState('');
    const [selectedCountryCode, setSelectedCountryCode] = useState<string>(CURRENT_COUNTRY_CODE);
    const [userCountryCode, setUserCountryCode] = useState<string>('');
    const [tableData, setTableData] = useState<any[]>([]);
    const [isValidating, setIsValidating] = useState<boolean>(false);

    const form = useForm<z.infer<typeof UserDetailsForm>>({
        resolver: zodResolver(UserDetailsForm),
        defaultValues: {
            USER_NAME: '',
            USER_EMAIL: '',
            USER_LOGIN: '',
            USER_PHONE: '',
            USER_PASSWORD: "",
            confirmPassword: "",
        },
    });
    const { watch, getValues } = form;

    useEffect(() => {
        if (userCountryCode.length) {
            return;
        }

        const fetchCode = async () => {
            try {
                const code = await getCurrentCountryCode();
                if (code) {
                    setUserCountryCode(code);
                }
            } catch (error) {
                const message = `Could not determine country code. Using fallback code: '${CURRENT_COUNTRY_CODE}'`;
                console.error(message, error);
                toast.info(message);
            }
        }

        fetchCode();
    }, [userCountryCode]);

    useEffect(() => {
        if (!userCountryCode.length) {
            return;
        }

        if (!selectedCountryCode.length) {
            setSelectedCountryCode(userCountryCode);
        }
    }, [userCountryCode, selectedCountryCode]);

    useEffect(() => {
        const getGroupMembership = async () => {
            setMembershipLoading(true);
            try {
                const userId = editUserDetails?.userId;
                if (userId) {
                    const allRoleMembershipForUser = await RoleMembershipInfo({ userId });
                    allRoleMembershipForUser.map((e: Record<string, string>) => {
                        setSelectedRoleForUser((prev) => {
                            const roleId = e?.ROLE_ID;
                            const softwareId = e?.SOFTWARE_ID;
                            const userSelection = prev[userId] || {};
                            return {
                                ...prev,
                                [userId]: {
                                    ...userSelection,
                                    [softwareId]: [roleId]
                                },
                            };
                        })
                    })
                }
            } catch (error) {
                console.error('Error in fetching data from getUserGroupMembershipV2');
                console.log(error);
            } finally {
                setMembershipLoading(false);
            }
        }
        if (Object.keys(editUserDetails).length !== 0) {
            getGroupMembership();
        }

    }, []);

    useEffect(() => {
        const userPhone: string = editUserDetails?.userPhone || getValues('USER_PHONE') || '';
        const phoneNoSpace = userPhone.replaceAll(' ', '');
        let phoneNo = phoneNoSpace;

        if (phoneNoSpace.startsWith('+') || phoneNoSpace.length > 10) {
            phoneNo = phoneNoSpace.slice(-10);
            const dialCode = phoneNoSpace.replace(phoneNo, '').trim();
            const countryCode = DIAL_CODE_WISE_COUNTRY_CODE[dialCode] || '';
            setSelectedCountryCode(countryCode);
        }

        const s1 = phoneNo.slice(0, 5);
        const s2 = phoneNo.slice(5);
        phoneNo = `${s1} ${s2}`;

        const userLogin = editUserDetails?.userLogin || getValues('USER_LOGIN') || '';

        form.reset({
            USER_NAME: editUserDetails?.userName || getValues('USER_NAME') || '',
            USER_EMAIL: editUserDetails?.userEmail || getValues('USER_EMAIL') || '',
            USER_LOGIN: userLogin,
            USER_PHONE: phoneNo,
            USER_PASSWORD: randomPassword || "",
            confirmPassword: randomPassword || "",
        });

        setCurrentLogin(userLogin);
        setCurrentUserId(editUserDetails?.userId || '');

        if (Object.keys(editUserDetails).length) {
            setIsEditMode(true);
        }
    }, [editUserDetails, randomPassword]);

    useEffect(() => {
        if (tableData.length) {
            return;
        }

        const fn = async () => {
            const baseSoftwareId = await getBaseSoftwareId();
            setTableData(membershipDetails.filter((obj: any) => obj.SOFTWARE_ID !== baseSoftwareId));
        };

        fn();
    }, [tableData, membershipDetails]);

    const extraParams: DTExtraParamsProps = {
        defaultGroups: ["displayAppName"],
        grouping: false,
    };

    const AppColumnsForUserRole: DTColumnsProps<any>[] = [
        {
            id: "select",
            cell: ({ row }) => {
                const userId = editUserDetails?.userId || 'newUserTemporaryUserId';
                const softwareId = userId ? row.original.SOFTWARE_ID : null;
                const roleId = userId ? row.original.ROLE_ID : null;
                return (
                    <input
                        type="checkbox"
                        name={softwareId}
                        checked={selectedRoleForUser[userId]?.[softwareId]?.includes(roleId) || false}
                        onChange={() =>
                            setSelectedRoleForUser((prev) => {
                                const userSelection = prev[userId] || {};
                                const softwareSelection = userSelection[softwareId] || [];

                                return {
                                    ...prev,
                                    [userId]: {
                                        ...userSelection,
                                        [softwareId]: softwareSelection.includes(roleId)
                                            ? [] // If already selected, deselect all
                                            : [roleId], // Otherwise, select only this roleId
                                    },
                                };
                            })
                        }
                    />
                )
            },
        },

        {
            accessorKey: "displayAppName",
            header: "Software Name",
        },
        {
            accessorKey: "ROLE_NAME",
            header: "Role Name",
        }
    ]

    function setRandomPasswordForUser() {
        const password = generateRandomPassword();
        setRandomPassword(password);
    }

    async function saveUserInfo(data: z.infer<typeof UserDetailsForm>) {
        setIsValidating(true);

        try {
            const userMapForCurrentAccount = await getUserMapForCurrentAccount({});
            for (let id in userMapForCurrentAccount) {
                const login = userMapForCurrentAccount[id].userLogin;

                if (login !== currentLogin && login === data.USER_LOGIN) {
                    form.setError('USER_LOGIN', {
                        type: 'manual',
                        message: 'This login is already taken. Please choose another.',
                    });
                    setIsValidating(false);
                    return;
                }
            }

            setIsValidating(false);
            setIsPending(true);

            const dialCode = COUNTRY_CODE_WISE_DIAL_CODE[selectedCountryCode] || '';
            const phoneNo = dialCode + (dialCode ? ' ' : '') + data.USER_PHONE;
            const selectedRoleIdForCurrentUsers: string[] = []
            const roledWiseId = Object.values(selectedRoleForUser)[0];
            for (let roleid in roledWiseId) {
                if (roleid) {
                    selectedRoleIdForCurrentUsers.push(roledWiseId[roleid][0])
                }
                console.log(roledWiseId[roleid][0])
            }
            const membershipInfo = await SaveUsersData({ currentUserId, membershipDetails, selectedRoleIdForCurrentUsers });
            console.warn('Saved data')
            console.warn({ membershipDetails, membershipInfo });

            if (currentUserId.length > 0) {
                await editUser({
                    userId: currentUserId,
                    userName: data.USER_NAME,
                    userPassword: data.confirmPassword || '',
                    userPhone: phoneNo,
                    userEmail: data.USER_EMAIL,
                    userThumbnail: null,
                    chargeable: true,
                    membershipMap: membershipInfo
                });

                setOpen(false);
                setIsPending(false);
                updateData?.();
            } else {
                console.log('Save Button Clicked For New User');
                const accountId = await getActiveAccountId();
                const emailDataInstance = await getEmailData();
                let emailData: any = emailDataInstance?.[0]?.data || {};
                if (emailData) {
                    let subject = emailData?.subject || "User Created - IKON";
                    let emailBody = emailData?.body || '';
                    emailBody = emailBody.replaceAll("__UserName__", data.USER_NAME);
                    emailBody = emailBody.replaceAll("__UserLogin__", data.USER_LOGIN);
                    emailBody = emailBody.replaceAll("__UserPassword__", data.confirmPassword || '');

                    // emailBody = emailBody.replaceAll("__ServerURL__", emailData.serverUrl);
                    // This will be removed later
                    emailBody = emailBody.replaceAll("__ServerURL__", process.env.NEXT_BASE_PATH_URL);

                    await createUserV2({
                        userName: data.USER_NAME,
                        userLogin: data.USER_LOGIN,
                        userPassword: data.confirmPassword || '',
                        userPhone: phoneNo,
                        userEmail: data.USER_EMAIL,
                        userThumbnail: null,
                        userType: 'Human',
                        chargeable: true,
                        accountId: accountId,
                        membershipMap: membershipInfo,
                        emailSubject: subject,
                        emailContent: emailBody
                    });

                    setOpen(false);
                    setIsPending(false);
                    updateData?.();
                } else {
                    console.error('Data not Saved');
                    setIsPending(false);
                }
            }
        } catch (error) {
            console.log(error);
            setIsPending(false);
            setIsValidating(false);
        }
    }

    return (
        <>
            <Dialog
                modal={true}
                open={open}
                onOpenChange={(open) => {
                    setOpen(open);

                    if (!open) {
                        setTableData([]);
                        setIsPending(false);
                        setIsEditMode(false);
                    }
                }}
            >
                <DialogContent
                    className="md:max-w-[90%] md:max-h-[90%] sm:max-w-[445px] sm:max-h-[100vh]"
                    onInteractOutside={(e) => e.preventDefault()}
                >
                    <DialogHeader>
                        <DialogTitle>User Details</DialogTitle>
                    </DialogHeader>

                    {
                        membershipLoading ? <div className='md:h-[50vh] sm:h-[100vh] overflow-y-auto p-4' ><LoadingSpinner size={60} /></div> :
                            <Tabs defaultValue="userInfo" className="">
                                <TabsList className="w-full self-start">
                                    <TabsTrigger value="userInfo" disabled={isPending || isValidating}>User Info</TabsTrigger>
                                    <TabsTrigger value="membership" disabled={isPending || isValidating}>Membership</TabsTrigger>
                                </TabsList>

                                <TabsContent value="userInfo">
                                    <Card>
                                        <CardHeader>
                                            <CardTitle></CardTitle>
                                        </CardHeader>
                                        <CardContent className="space-y-2 md:h-[50vh] sm:h-[100vh] overflow-y-auto p-4">
                                            <Form {...form}>
                                                <form>
                                                    <div className='grid grid-cols-1 gap-3'>
                                                        <FormInput formControl={form.control} name={"USER_LOGIN"} label={"Login"} placeholder={"Enter User Login"} disabled={isEditMode || isPending || isValidating} />
                                                        <FormInput formControl={form.control} name={"USER_NAME"} label={"Name"} placeholder={"Enter User Name"} disabled={isPending || isValidating} />
                                                        <FormInput formControl={form.control} name={"USER_EMAIL"} label={"Email"} placeholder={"Enter User Email"} disabled={isPending || isValidating} />

                                                        <FormField
                                                            control={form.control}
                                                            name="USER_PHONE"
                                                            render={({ field }) => {
                                                                const handleOnChange = (e: ChangeEvent<HTMLInputElement>) => {
                                                                    const numericValue = e.target.value.replace(/\D/g, '');
                                                                    const truncatedValue = numericValue.slice(0, 10);

                                                                    if (truncatedValue.length > 5) {
                                                                        const s1 = truncatedValue.slice(0, 5);
                                                                        const s2 = truncatedValue.slice(5);
                                                                        field.onChange(`${s1} ${s2}`);
                                                                        return;
                                                                    }

                                                                    field.onChange(truncatedValue);
                                                                };

                                                                return (
                                                                    <FormItem>
                                                                        <FormLabel htmlFor='selectUserPhone'>Phone Number</FormLabel>
                                                                        <FormControl>
                                                                            <div className='flex'>
                                                                                <Select
                                                                                    value={selectedCountryCode}
                                                                                    onValueChange={setSelectedCountryCode}
                                                                                    disabled={isPending || isValidating}
                                                                                >
                                                                                    <SelectTrigger className="w-fit rounded-none rounded-s-md bg-gray-600 hover:bg-gray-700">
                                                                                        {selectedCountryCode ? (
                                                                                            <Tooltip>
                                                                                                <TooltipTrigger asChild>
                                                                                                    <div className='flex items-center justify-center gap-2'>
                                                                                                        <ReactCountryFlag
                                                                                                            countryCode={selectedCountryCode}
                                                                                                            svg
                                                                                                            style={{
                                                                                                                width: '1em',
                                                                                                                height: '1em',
                                                                                                            }}
                                                                                                            title={selectedCountryCode}
                                                                                                        />
                                                                                                        <span>{COUNTRY_CODE_WISE_DIAL_CODE[selectedCountryCode] || ''}</span>
                                                                                                    </div>
                                                                                                </TooltipTrigger>
                                                                                                <TooltipContent sideOffset={10}>
                                                                                                    <p>{COUNTRY_CODE_WISE_COUNTRY_NAME[selectedCountryCode] || ''}</p>
                                                                                                </TooltipContent>
                                                                                            </Tooltip>
                                                                                        ) : (
                                                                                            <SelectValue placeholder="Choose a code" />
                                                                                        )}
                                                                                    </SelectTrigger>
                                                                                    <SelectContent>
                                                                                        {countryCodes.map(({ name, dial_code, code }) => (
                                                                                            <SelectItem
                                                                                                key={code}
                                                                                                value={code}
                                                                                            >
                                                                                                <div className='flex items-center justify-center gap-4'>
                                                                                                    <div className='flex items-center justify-center gap-2'>
                                                                                                        <ReactCountryFlag
                                                                                                            countryCode={code}
                                                                                                            svg
                                                                                                            style={{
                                                                                                                width: '1em',
                                                                                                                height: '1em',
                                                                                                            }}
                                                                                                        />
                                                                                                        <div>
                                                                                                            <span>{name}</span>&nbsp;
                                                                                                            <Badge variant="secondary" className='px-1'>{dial_code}</Badge>
                                                                                                        </div>
                                                                                                    </div>
                                                                                                </div>
                                                                                            </SelectItem>
                                                                                        ))}
                                                                                    </SelectContent>
                                                                                </Select>
                                                                                <Input
                                                                                    id='selectUserPhone'
                                                                                    {...field}
                                                                                    type="tel"
                                                                                    placeholder='Enter User Phone'
                                                                                    pattern='^\d{10}$'
                                                                                    className='border-s-0 rounded-none rounded-e-md'
                                                                                    disabled={isPending || isValidating}
                                                                                    onChange={handleOnChange}
                                                                                />
                                                                            </div>
                                                                        </FormControl>
                                                                        <FormMessage />
                                                                    </FormItem>
                                                                );
                                                            }}
                                                        />

                                                        <div className='flex flex-row gap-1'>

                                                            <div className='flex-grow'>
                                                                <FormInput type={showPassword ? "text" : "password"} formControl={form.control} name={"USER_PASSWORD"} label={"Password"} placeholder={"Enter Password"}
                                                                    formDescription="* Please keep password blank if you would like to preserve old password."
                                                                    extraFormComponent={(value) => <PasswordStrengthMeter value={value || ""} />}
                                                                    autoComplete='new-password'
                                                                    disabled={isPending || isValidating}
                                                                />
                                                            </div>

                                                            <Tooltip>
                                                                <TooltipTrigger asChild>
                                                                    <Button type='button' onClick={() => { setShowPassword(!showPassword) }} className='self-center mb-3' disabled={isPending || isValidating}>
                                                                        {showPassword ? <Eye /> : <EyeOff />}
                                                                    </Button>
                                                                </TooltipTrigger>
                                                                <TooltipContent>
                                                                    <p>{showPassword ? 'Hide password' : 'Show password'}</p>
                                                                </TooltipContent>
                                                            </Tooltip>

                                                            <Tooltip>
                                                                <TooltipTrigger asChild>
                                                                    <Button type='button' onClick={setRandomPasswordForUser} className='self-center mb-3' disabled={isPending || isValidating}>
                                                                        <KeyRound />
                                                                    </Button>
                                                                </TooltipTrigger>
                                                                <TooltipContent>
                                                                    <p>Generate random password</p>
                                                                </TooltipContent>
                                                            </Tooltip>

                                                        </div>
                                                        <FormInput type={showPassword ? "text" : "password"} formControl={form.control} name={"confirmPassword"} label={"Confirm Password"} placeholder={"Enter Confirm Password"} disabled={isPending || isValidating} />
                                                    </div>
                                                </form>
                                            </Form>
                                        </CardContent>
                                    </Card>
                                </TabsContent>

                                <TabsContent value="membership">
                                    <Card>
                                        <CardHeader>
                                            <CardTitle></CardTitle>
                                        </CardHeader>
                                        <CardContent className="space-y-2">

                                            <div className='md:max-h-[50vh] sm:max-h-[100vh] overflow-y-auto p-4' >
                                                <DataTable
                                                    columns={AppColumnsForUserRole as DTColumnsProps<unknown, unknown>[]}
                                                    data={tableData}
                                                    extraParams={extraParams}
                                                />
                                            </div>

                                        </CardContent>
                                    </Card>
                                </TabsContent>
                            </Tabs>
                    }
                    <DialogFooter>
                        <TextButton
                            className='mt-3 flex gap-2 items-center'
                            onClick={form.handleSubmit(saveUserInfo)}
                            disabled={isPending || isValidating}
                        >
                            {isValidating ? (
                                <>
                                    <LoaderCircle className='animate-spin' />
                                    Validating...
                                </>
                            ) : isPending ? (
                                <>
                                    <LoaderCircle className='animate-spin' />
                                    {isEditMode ? 'Updating...' : 'Saving...'}
                                </>
                            ) : (
                                <>
                                    <Save />
                                    {isEditMode ? 'Update' : 'Save'}
                                </>
                            )}
                        </TextButton>
                    </DialogFooter>
                </DialogContent>
            </Dialog >
        </>
    )
}
