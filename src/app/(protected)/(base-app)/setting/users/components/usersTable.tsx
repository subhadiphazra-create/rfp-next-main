"use client";
import { DataTable } from "@/ikon/components/data-table";
import {
  DTColumnsProps,
  DTExtraParamsProps,
} from "@/ikon/components/data-table/type";
import React, { useEffect, useReducer, useRef, useState } from "react";
import {
  activateUser,
  deactivateUser,
  editUser,
} from "@/ikon/utils/api/userService";
import { CreateNewUserButton } from "./createNewUsersButton";
import UsersFormRoleModal from "./usersFormRoleModal";
import { ToggleGroup, ToggleGroupItem } from "@/shadcn/ui/toggle-group";
import {
  Loader,
  ShieldCheck,
  ShieldX,
  UserPen,
  UserRoundCheck,
  UserRoundX,
} from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/shadcn/ui/tooltip";
import { toast } from "sonner";
import { CLIENT_ADMIN_GROUP_ID } from "./data/constants";
import { getUserIdWiseUserDetailsMap } from "@/ikon/utils/actions/users";
import fetchMembershipForUser from "./utils/fetchMembershipForUser";

export default function UsersTable({
  usersDetails,
  membershipDetails,
  updateData,
}: {
  usersDetails: Record<string, any>;
  membershipDetails: Record<string, any>;
  updateData: () => void;
}) {
  const [activeUsers, setActiveUser] = useState<Record<string, any>[]>([]);
  const [deactiveUsers, setDeactiveUser] = useState<Record<string, any>[]>([]);
  const [viewActiveUsers, setViewActiveUsers] = useState<boolean>(true);
  const [deactiveUserId, setDeactiveUserId] = useState<Record<string, any>>({});
  const [activeUserId, serActiveUserId] = useState<Record<string, any>>({});
  const [userDetailsLoading, setUserDetailsLoading] = useState<boolean>(false);
  const [openExistingUsersForm, setOpenExistingUsersForm] =
    useState<boolean>(false);
  const [editUserDetails, setEditUserDetails] = useState<
    Record<string, string | boolean>
  >({});
  const [, forceUpdate] = useReducer((x) => x + 1, 0);

  const loadingUserIds = useRef<Record<string, boolean>>({});
  const idWiseUpdateType = useRef<
    Record<string, "" | "add-client-admin" | "remove-client-admin">
  >({});

  useEffect(() => {
    const activeUsers = [];
    const inactiveUsers = [];

    for (const userDetail of Object.values(usersDetails)) {
      if (userDetail.userActive) {
        activeUsers.push(userDetail);
      } else {
        inactiveUsers.push(userDetail);
      }
    }

    setActiveUser(activeUsers);
    setDeactiveUser(inactiveUsers);
  }, [viewActiveUsers]);

  useEffect(() => {
    const deactivateUsersById = async () => {
      setUserDetailsLoading(true);
      try {
        console.log("User Id To Be deactivated: ");
        console.dir(deactiveUserId);
        await deactivateUser({
          userId: deactiveUserId.userId,
        });

        setActiveUser((prevActive) => {
          return prevActive.filter(
            (user) => user.userId !== deactiveUserId.userId
          );
        });

        setDeactiveUser((prevDeactive) => [...prevDeactive, deactiveUserId]);

        setDeactiveUserId({});
      } catch (error) {
        console.log("Error In Deactivating User: " + error);
      } finally {
        setUserDetailsLoading(false);
      }
    };

    const activateUsersById = async () => {
      setUserDetailsLoading(true);
      try {
        console.log("User Id To Be Activated: ");
        console.dir(activeUserId);
        await activateUser({
          userId: activeUserId.userId,
        });

        setDeactiveUser((prevDeactive) => {
          return prevDeactive.filter(
            (user) => user.userId !== activeUserId.userId
          );
        });

        setActiveUser((prevActive) => [...prevActive, activeUserId]);

        serActiveUserId({});
      } catch (error) {
        console.log("Error In Activating User: " + error);
      } finally {
        setUserDetailsLoading(false);
      }
    };

    if (viewActiveUsers && Object.keys(deactiveUserId).length !== 0) {
      deactivateUsersById();
    }
    if (!viewActiveUsers && Object.keys(activeUserId).length !== 0) {
      activateUsersById();
    }
  }, [deactiveUserId, activeUserId]);

  const rowsToDisplay = viewActiveUsers
    ? activeUsers.sort((a, b) => a.userName.localeCompare(b.userName))
    : deactiveUsers.sort((a, b) => a.userName.localeCompare(b.userName));

  const addUserToClientAdmin = async (userId: string) => {
    loadingUserIds.current[userId] = true;
    idWiseUpdateType.current[userId] = "add-client-admin";
    forceUpdate();

    try {
      const membership = await fetchMembershipForUser({ userId });

      if (Object.keys(membership).length > 0) {
        membership[CLIENT_ADMIN_GROUP_ID] = [];
        const userIdWiseDetails = await getUserIdWiseUserDetailsMap();
        const currentUserDetails = userIdWiseDetails[userId];

        await editUser({
          userId,
          userName: currentUserDetails.userName || "",
          userPassword: "",
          userPhone: currentUserDetails.userPhone || "",
          userEmail: currentUserDetails.userEmail || "",
          userThumbnail: null,
          chargeable: true,
          membershipMap: membership,
        });

        loadingUserIds.current[userId] = false;
        idWiseUpdateType.current[userId] = "";
        toast.success(
          `Added ${currentUserDetails.userName ?? "user"} to Client-Admin.`
        );
        updateData();
      } else {
        loadingUserIds.current[userId] = false;
        idWiseUpdateType.current[userId] = "";
        toast.warning("Membership not found.");
        forceUpdate();
      }
    } catch (error) {
      const message = "Could not add user to Client-Admin.";
      console.error(message, error);
      toast.error(message);

      loadingUserIds.current[userId] = false;
      idWiseUpdateType.current[userId] = "";
      forceUpdate();
    }
  };

  const removeUserFromClientAdmin = async (userId: string) => {
    loadingUserIds.current[userId] = true;
    idWiseUpdateType.current[userId] = "remove-client-admin";
    forceUpdate();

    try {
      const membership = await fetchMembershipForUser({ userId });

      if (Object.keys(membership).length > 0) {
        delete membership[CLIENT_ADMIN_GROUP_ID];
        const userIdWiseDetails = await getUserIdWiseUserDetailsMap();
        const currentUserDetails = userIdWiseDetails[userId];

        await editUser({
          userId,
          userName: currentUserDetails.userName || "",
          userPassword: "",
          userPhone: currentUserDetails.userPhone || "",
          userEmail: currentUserDetails.userEmail || "",
          userThumbnail: null,
          chargeable: true,
          membershipMap: membership,
        });

        loadingUserIds.current[userId] = false;
        idWiseUpdateType.current[userId] = "";
        toast.success(
          `Removed ${currentUserDetails.userName ?? "user"} from Client-Admin.`
        );
        updateData();
      } else {
        loadingUserIds.current[userId] = false;
        idWiseUpdateType.current[userId] = "";
        toast.warning("Membership not found.");
        forceUpdate();
      }
    } catch (error) {
      const message = "Could not remove user from Client-Admin.";
      console.error(message, error);
      toast.error(message);

      loadingUserIds.current[userId] = false;
      idWiseUpdateType.current[userId] = "";
      forceUpdate();
    }
  };

  const extraParams: DTExtraParamsProps = {
    actionMenu: {
      items: [
        ...(viewActiveUsers
          ? [
              {
                icon: UserPen,
                label: "Edit User",
                onClick: (rowData: Record<string, string>) => {
                  setEditUserDetails(rowData);
                  setOpenExistingUsersForm(true);
                },
                visibility: (rowData: any) => {
                  return !loadingUserIds.current[rowData.userId];
                },
              },
            ]
          : []),
        {
          icon: viewActiveUsers ? UserRoundX : UserRoundCheck,
          label: viewActiveUsers ? "Deactivate User" : "Activate User",
          onClick: (rowData: Record<string, string>) => {
            console.log(rowData);
            if (viewActiveUsers) {
              setDeactiveUserId(rowData);
            } else {
              serActiveUserId(rowData);
            }
          },
          visibility: (rowData: any) => {
            return !loadingUserIds.current[rowData.userId];
          },
        },
        {
          icon: ShieldCheck,
          label: "Add to Client-Admin",
          onClick: (rowData: Record<string, any>) =>
            addUserToClientAdmin(rowData.userId),
          visibility: (rowData: Record<string, any>) => {
            return (
              !loadingUserIds.current[rowData.userId] &&
              !rowData.isClientAdmin &&
              viewActiveUsers
            );
          },
        },
        {
          icon: ShieldX,
          label: "Remove from Client-Admin",
          onClick: (rowData: Record<string, any>) =>
            removeUserFromClientAdmin(rowData.userId),
          visibility: (rowData: Record<string, any>) => {
            return (
              !loadingUserIds.current[rowData.userId] &&
              rowData.isClientAdmin &&
              viewActiveUsers
            );
          },
        },
        {
          type: "label",
          // label: (rowData: Record<string, any>) => {
          //     return idWiseUpdateType.current[rowData.userId] === 'add-client-admin'
          //         ? 'Adding user to Client-Admin...'
          //         : idWiseUpdateType.current[rowData.userId] === 'remove-client-admin'
          //             ? 'Removing user from Client-Admin...'
          //             : 'Updating...';
          // },
          label: "Updating...",
          visibility: (rowData: Record<string, any>) => {
            return loadingUserIds.current[rowData.userId];
          },
        },
      ],
    },
    extraTools: [
      <ToggleGroup
        type="single"
        variant="outline"
        value={"" + viewActiveUsers}
        onValueChange={(value: string) => {
          setViewActiveUsers(value == "true");
        }}
      >
        <ToggleGroupItem className="rounded-e-none" value="true">
          Active
        </ToggleGroupItem>
        <ToggleGroupItem className="rounded-s-none border-s-0" value="false">
          Inactive
        </ToggleGroupItem>
      </ToggleGroup>,
      <CreateNewUserButton
        membershipDetails={membershipDetails}
        updateData={updateData}
      />,
    ],
    // header: false,
    grouping: false,
  };

  const UsersColumns: DTColumnsProps<Record<string, any>>[] = [
    {
      header: "User Name",
      accessorKey: "userName",
      id: "userDetails",
      accessorFn: (row) => `${row.userEmail} ${row.userName}`,
      cell: ({ row }) => {
        const isLoading = loadingUserIds.current[row.original.userId] || false;
        const updateType = idWiseUpdateType.current[row.original.userId] || "";

        return (
          <div className="flex items-center gap-3">
            <div className="flex items-center space-x-4">
              <span
                className="hidden size-9 shrink-0 items-center justify-center rounded-full border border-gray-300 bg-white text-xs text-gray-700 sm:flex dark:border-gray-800 dark:bg-gray-950 dark:text-gray-300"
                aria-hidden="true"
              >
                {row.original.userName
                  ?.match(/\b([A-Za-z])/g)
                  ?.join("")
                  .toUpperCase()}
              </span>
              <div className="truncate">
                <p className="truncate text-sm font-medium text-gray-900 dark:text-gray-50">
                  {row.original.userName}
                </p>
                <p className="truncate text-xs text-gray-500">
                  {row.original.userEmail}
                </p>
              </div>
            </div>

            {isLoading && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <div>
                    <Loader className="animate-spin" />
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  <p>
                    {updateType === "add-client-admin" ? (
                      <span>Adding to Client-Admin...</span>
                    ) : updateType === "remove-client-admin" ? (
                      <span>Removing from Client-Admin...</span>
                    ) : (
                      <span>Updating...</span>
                    )}
                  </p>
                </TooltipContent>
              </Tooltip>
            )}
          </div>
        );
      },
    },
    {
      header: "User Login",
      accessorKey: "userLogin",
      cell: ({ row }) => {
        return (
          <div>
            {row.original.userActive ? (
              <span className="inline-flex items-center gap-x-1 whitespace-nowrap rounded px-1.5 py-0.5 text-xs font-semibold ring-1 bg-emerald-50 text-emerald-800 ring-emerald-600/30 dark:bg-emerald-400/10 dark:text-emerald-400 dark:ring-emerald-400/20">
                {row.getValue("userLogin")}
              </span>
            ) : (
              <span className="inline-flex items-center gap-x-1 whitespace-nowrap rounded px-1.5 py-0.5 text-xs font-semibold ring-1 bg-red-50 text-red-800 ring-red-600/30 dark:bg-red-400/10 dark:text-red-400 dark:ring-red-400/20">
                {row.getValue("userLogin")}
              </span>
            )}
          </div>
        );
      },
    },
    {
      header: "Phone",
      accessorKey: "userPhone",
    },
    {
      header: "Client-Admin Status",
      accessorKey: "isClientAdmin",
      cell: ({ row }) => {
        return (
          <span>
            {row.original.isClientAdmin ? "CLIENTADMIN" : "NON-CLIENTADMIN"}
          </span>
        );
      },
    },
  ];

  return (
    <>
      {openExistingUsersForm && (
        <UsersFormRoleModal
          open={openExistingUsersForm}
          setOpen={setOpenExistingUsersForm}
          editUserDetails={editUserDetails}
          membershipDetails={membershipDetails}
          updateData={updateData}
        />
      )}
      <DataTable
        columns={UsersColumns as DTColumnsProps<unknown, unknown>[]}
        data={rowsToDisplay}
        extraParams={extraParams}
      />
    </>
  );
}
