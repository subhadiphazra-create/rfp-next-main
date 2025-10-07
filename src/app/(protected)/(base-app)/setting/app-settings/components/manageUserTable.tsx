'use client'

import { DTColumnsProps } from '@/ikon/components/data-table/type';
import { Button } from '@/shadcn/ui/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/shadcn/ui/dialog';
import React, { useEffect, useReducer, useRef, useState } from 'react'
import { AppSettingUsersTable } from './type';
import { DataTable } from '@/ikon/components/data-table';
import { getAllRoleForSoftwaresV2, saveMembershipForUsers } from '@/ikon/utils/api/roleService';
import { getAccount, getActiveAccountId } from '@/ikon/utils/actions/account';
import { LoadingSpinner } from '@/ikon/components/loading-spinner';
import { FailureToast, SuccessToast } from './toasterSettingTable';
import { GetUserMembershipForApp } from './getUserMembershipForApp';
import { getBaseSoftwareId } from '@/ikon/utils/actions/software';
import { getAllSubscribedSoftwaresForClient } from '@/ikon/utils/api/softwareService';
import { LoaderCircle } from 'lucide-react';

export default function ManageUserTable({ open, setOpen, roleId, activeUserDetails }: any) {
    const [userMemberForApp, setUserMemberForApp] = useState<string[]>([]);
    const [checkedRows, setCheckeRows] = useState<string[]>([]);
    const [loading, setLoading] = useState(true);
    const [isSaved, setIsSaved] = useState(false);
    const [updateInitialCheckboxes, setUpdateInitialCheckboxes] = useState<boolean>(false);
    const [roleIdWiseSoftwareId, setRoleIdWiseSoftwareId] = useState<Record<string, string>>({});
    const [saving, setSaving] = useState<boolean>(false);
    const [, forceUpdate] = useReducer(x => x + 1, 0);

    const tableRef = useRef<any>(null);

    useEffect(() => {
        if (!open) {
            return;
        }

        const fetchDataForParticularRole = async () => {
            setLoading(true);
            try {
                const baseSoftwareId = await getBaseSoftwareId();
                const accountId = await getActiveAccountId();
                const subscribedSoftwares: any[] = await getAllSubscribedSoftwaresForClient({ accountId }) || [];
                const membershipForParticularRole = await GetUserMembershipForApp({ roleId });

                let roleIdMap: Record<string, string> = {};

                const subscribedSoftwareIds = subscribedSoftwares
                    .filter((softwareObject: any) => softwareObject.SOFTWARE_ID !== baseSoftwareId)
                    .map((softwareObject: any) => softwareObject.SOFTWARE_ID);

                if (subscribedSoftwareIds.length > 0) {
                    const allRoles = await getAllRoleForSoftwaresV2({ softwareIds: subscribedSoftwareIds }) || [];
                    roleIdMap = allRoles.reduce((map, roleObject) => ({ ...map, [roleObject.ROLE_ID]: roleObject.SOFTWARE_ID }), {});
                }

                setUserMemberForApp(membershipForParticularRole);
                setCheckeRows(membershipForParticularRole);
                setRoleIdWiseSoftwareId(roleIdMap);
                setUpdateInitialCheckboxes(true);
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        }
        if (roleId) {
            fetchDataForParticularRole();
        }
    }, [roleId, open]);

    useEffect(() => {
        if (!updateInitialCheckboxes || !tableRef.current) {
            return;
        }

        const newSelection: Record<any, boolean> = {};
        const userMemberForAppSet = new Set(userMemberForApp);

        tableRef.current.getCoreRowModel().rows.forEach((row: any) => {
            if (userMemberForAppSet.has(row.original.userId)) {
                newSelection[row.id] = true;
            }
        });

        tableRef.current.setRowSelection(newSelection);
        setUpdateInitialCheckboxes(false);
        forceUpdate();
    }, [updateInitialCheckboxes, userMemberForApp]);

    useEffect(() => {
        const saveUserAppData = async () => {
            try {
                const { ACCOUNT_ID } = await getAccount();
                await saveMembershipForUsers({
                    roleId: roleId,
                    userIds: userMemberForApp,
                    softwareId: roleIdWiseSoftwareId[roleId],
                    accountId: ACCOUNT_ID
                });

                SuccessToast();
                setOpen(false);
            } catch (error) {
                FailureToast();
                console.log("Error Saving Data", error);
            }

            setIsSaved(false);
            setSaving(false);
        }

        if (isSaved) {
            saveUserAppData();
        }
    }, [isSaved])

    const onSaveChange = () => {
        setSaving(true);
        setIsSaved(true);
    }

    const AppSettingUsersColumns: DTColumnsProps<AppSettingUsersTable>[] = [
        // {
        //     id: "select",
        //     header: ({ table }) => (
        //         <Checkbox
        //             checked={
        //                 table.getIsAllPageRowsSelected() ||
        //                 (table.getIsSomePageRowsSelected() && "indeterminate")
        //             }
        //             onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        //             aria-label="Select all"
        //         />
        //     ),
        //     cell: ({ row }) => {
        //         const isSelected = checkedRows?.some(user => {
        //             return user === row.original.userId
        //         });
        //         useEffect(() => {
        //             if (isSelected) {
        //                 row.toggleSelected(true)
        //             }
        //         }, [isSelected, row])
        //         return (
        //             <Checkbox
        //                 checked={row.getIsSelected()}
        //                 onCheckedChange={(value) => {
        //                     row.toggleSelected(!!value);
        //                     userIdofCheckedRows(row);
        //                 }}
        //                 aria-label="Select row"
        //             />
        //         )
        //     },
        // },
        {
            accessorKey: "userName",
            header: "User Name",
        },
        {
            accessorKey: "userEmail",
            header: "User Email",
        },
        {
            accessorKey: "userLogin",
            header: "User Login",
        },

    ]

    const handleCheckboxEvent = () => {
        if (tableRef.current && !loading) {
            const allSelectedData = tableRef.current
                ?.getCoreRowModel?.()
                ?.rows
                ?.filter((row: any) => row.getIsSelected())
                ?.map((row: any) => row.original.userId);

            setCheckeRows(allSelectedData);
            setUserMemberForApp(allSelectedData);
        }
    };

    return (
        <>
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent className="md:max-w-[90%] md:max-h-[90%] sm:max-w-[445px] sm:max-h-[100vh]">
                    <DialogHeader>
                        <DialogTitle className='pl-4'>Manage Users</DialogTitle>
                    </DialogHeader>
                    {
                        loading ?
                            <div className='h-[75vh] overflow-y-auto p-4'>
                                <LoadingSpinner size={60} />
                            </div> : (
                                <div className={`overflow-y-auto p-4 max-h-[75vh] relative`}>
                                    <DataTable
                                        ref={tableRef}
                                        columns={AppSettingUsersColumns as DTColumnsProps<unknown, unknown>[]}
                                        data={activeUserDetails}
                                        extraParams={{
                                            checkBoxColumn: true,
                                            checkBoxColumnCallback: handleCheckboxEvent
                                        }}
                                    />
                                    {saving && (
                                        <div className='absolute top-0 bottom-0 left-0 right-0 bg-black/50'>
                                            <LoadingSpinner size={60} />
                                        </div>
                                    )}
                                </div>
                            )
                    }
                    {
                        !loading &&
                        <DialogFooter>
                            <Button
                                onClick={() => { onSaveChange() }}
                                disabled={saving}
                            >
                                {saving ? (<><LoaderCircle className='animate-spin' /> Saving...</>) : ('Save')}
                            </Button>
                        </DialogFooter>
                    }
                </DialogContent>
            </Dialog>

        </>
    )
}
