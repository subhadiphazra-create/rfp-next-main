'use client';

import { DataTable } from '@/ikon/components/data-table';
import { ToggleGroup, ToggleGroupItem } from '@/shadcn/ui/toggle-group';
import { Dispatch, SetStateAction, useEffect, useState } from 'react';
import InviteUserButton from './components/InviteUserButton';
import { Ban, LoaderCircle, MailCheck, MailPlus, SquareCheck, UserRoundX } from 'lucide-react';
import { DTActionMenuProps, DTColumnsProps } from '@/ikon/components/data-table/type';
import { getActiveAccountId } from '@/ikon/utils/actions/account';
import { acceptAccountInvitationRequest, cancelAccountInvitationRequest, deactivateInvitedUserFromAccount, getAllInvitedAccountsForUser, rejectAccountInvitationRequest } from '@/ikon/utils/api/accountService';
import { getCurrentUserId } from '@/ikon/utils/actions/auth';
import { getAllInvitationRequestsSentByAccount, getAllPendingInvitationRequestsForUser, inviteUserToMyAccount } from '@/ikon/utils/api/softwareService';
import moment from 'moment';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/shadcn/ui/dialog';
import { Button } from '@/shadcn/ui/button';
import { toast } from 'sonner';
import { mapProcessName, startProcessV2 } from '@/ikon/utils/api/processRuntimeService';
import { Input } from '@/shadcn/ui/input';
import { Label } from '@/shadcn/ui/label';

function getDataTableColumnsFor(view: string): DTColumnsProps<unknown, unknown>[] {
  switch (view) {
    case 'my-invitations':
      return [
        {
          accessorKey: 'accountName',
          header: 'Account Name'
        }
      ];

    case 'pending-requests':
      return [
        {
          accessorKey: 'invitationFrom',
          header: 'Invitation From'
        },
        {
          accessorKey: 'invitedOn',
          header: 'Invited On'
        },
        {
          accessorKey: 'invitedType',
          header: 'Invitation Type'
        },
        {
          accessorKey: 'invitationStatus',
          header: 'Invitation Status'
        }
      ];

    case 'sent-requests':
      return [
        {
          accessorKey: 'loginId',
          header: 'Login ID'
        },
        {
          accessorKey: 'userName',
          header: 'User Name'
        },
        {
          accessorKey: 'status',
          header: 'Status'
        }
      ];
  }

  return [];
}

function getDataTableActionMenuFor({
  view,
  setReloadTableView,
  setActionRowItem,
  openApproveRequestModal,
  openRejectRequestModal,
  openCancelRequestModal,
  openDeactivateUserModal,
  openInviteUserModal
}: {
  view: string;
  setReloadTableView?: Dispatch<SetStateAction<boolean>>;
  setActionRowItem?: Dispatch<any>;
  openApproveRequestModal?: (open: boolean) => void;
  openRejectRequestModal?: (open: boolean) => void;
  openCancelRequestModal?: (open: boolean) => void;
  openDeactivateUserModal?: (open: boolean) => void;
  openInviteUserModal?: (open: boolean) => void;
}): DTActionMenuProps | undefined {
  switch (view) {
    case 'my-invitations':
      return {
        items: [
          {
            label: 'Switch To This Account',
            icon: SquareCheck,
            onClick: () => {
              try {
                window.history.replaceState(null, '', 'http://77.68.30.54/portal/ikon2/user_base.html');
                setReloadTableView?.(true);
              } catch (error) {
                console.error('Could not switch to this account. Error:', error);
              }
            },
          }
        ]
      };

    case 'pending-requests':
      return {
        items: [
          {
            label: 'Approve Request',
            icon: MailCheck,
            visibility: ({ invitationStatus }) => {
              return invitationStatus === 'PENDING';
            },
            onClick: (rowData: any) => {
              setActionRowItem?.(rowData);
              openApproveRequestModal?.(true);
            }
          },
          {
            label: 'Reject Request',
            icon: Ban,
            visibility: ({ invitationStatus }) => {
              return invitationStatus === 'PENDING';
            },
            onClick: (rowData: any) => {
              setActionRowItem?.(rowData);
              openRejectRequestModal?.(true);
            }
          }
        ]
      };

    case 'sent-requests':
      return {
        items: [
          {
            label: 'Cancel',
            icon: Ban,
            visibility: ({ status }) => {
              return status === 'PENDING';
            },
            onClick: (rowData) => {
              setActionRowItem?.(rowData);
              openCancelRequestModal?.(true);
            },
          },
          {
            label: 'Disassociate User',
            icon: UserRoundX,
            visibility: ({ status }) => {
              return status === 'ACCEPTED';
            },
            onClick: (rowData) => {
              setActionRowItem?.(rowData);
              openDeactivateUserModal?.(true);
            },
          },
          {
            label: 'Invite Again',
            icon: MailPlus,
            visibility: ({ status }) => {
              return status === 'REJECTED' || status === 'DEACTIVATED';
            },
            onClick: (rowData) => {
              setActionRowItem?.(rowData);
              openInviteUserModal?.(true);
            },
          }
        ]
      };
  }

  return undefined;
}

export default function UserInvitations() {
  const [reloadTableView, setReloadTableView] = useState<boolean>(true);
  const [tableView, setTableView] = useState<string>('my-invitations');
  const [showPageLoading, setShowPageLoading] = useState<boolean>(true);
  const [tableData, setTableData] = useState<any[]>([]);
  const [actionRowItem, setActionRowItem] = useState<any>(null);

  const [isApproveRequestModalOpen, setIsApproveRequestModalOpen] = useState<boolean>(false);
  const [approveRequest, setApproveRequest] = useState<boolean>(false);
  const [approvingRequest, setApprovingRequest] = useState<boolean>(false);

  const [isRejectRequestModalOpen, setIsRejectRequestModalOpen] = useState<boolean>(false);
  const [rejectRequest, setRejectRequest] = useState<boolean>(false);
  const [rejectingRequest, setRejectingRequest] = useState<boolean>(false);

  const [isCancelRequestModalOpen, setIsCancelRequestModalOpen] = useState<boolean>(false);
  const [cancelRequest, setCancelRequest] = useState<boolean>(false);
  const [cancellingRequest, setCancellingRequest] = useState<boolean>(false);

  const [isDeactivateUserModalOpen, setIsDeactivateUserModalOpen] = useState<boolean>(false);
  const [deactivateUser, setDeactivateUser] = useState<boolean>(false);
  const [deactivatingUser, setDeactivatingUser] = useState<boolean>(false);

  const [isInviteUserModalOpen, setIsInviteUserModalOpen] = useState<boolean>(false);
  const [inviteUser, setInviteUser] = useState<boolean>(false);
  const [invitingUser, setInvitingUser] = useState<boolean>(false);

  useEffect(() => {
    if (!reloadTableView) {
      return;
    }

    setReloadTableView(false);
    setTableData([]);

    const fetchTableData = async () => {
      if (tableView === 'my-invitations') {
        const userId = await getCurrentUserId();
        const accounts = await getAllInvitedAccountsForUser(userId);
        console.warn(accounts)

        setTableData(accounts.map((accountData: any) => ({
          accountId: accountData.ACCOUNT_ID,
          accountName: accountData.ACCOUNT_NAME
        })));
      }

      if (tableView === 'pending-requests') {
        const userId = await getCurrentUserId();
        const inviteRequests = await getAllPendingInvitationRequestsForUser({ userId });

        setTableData(inviteRequests.map((requestData: any) => {
          const invitedOnMoment = moment(requestData.REQUESTED_ON);

          return {
            requestId: requestData.REQUEST_ID,
            accountId: requestData.ACCOUNT_ID,
            invitationFrom: requestData.ACCOUNT_NAME,
            invitedOn: invitedOnMoment.isValid() ? invitedOnMoment.format('DD-MMM-YYYY hh:mm A') : 'N/A',
            invitedType: requestData.REQUEST_TYPE,
            invitationStatus: requestData.REQUEST_STATUS
          };
        }));
      }

      if (tableView === 'sent-requests') {
        const accountId = await getActiveAccountId();
        const inviteRequests = await getAllInvitationRequestsSentByAccount({ accountId });

        setTableData(inviteRequests.map((requestData: any) => ({
          requestId: requestData.REQUEST_ID,
          requestType: requestData.REQUEST_TYPE,
          userId: requestData.USER_ID,
          loginId: requestData.USER_LOGIN,
          userName: requestData.USER_NAME,
          status: requestData.REQUEST_STATUS,
        })));
      }

      setShowPageLoading(false);
    };

    fetchTableData();
  }, [tableView, reloadTableView]);

  useEffect(() => {
    if (!approveRequest || !actionRowItem) {
      return;
    }

    let approve = () => { };

    if (actionRowItem.invitedType === 'INVITATION') {
      approve = async () => {
        try {
          const userId = await getCurrentUserId();
          await acceptAccountInvitationRequest({ userId, requestId: actionRowItem.requestId });

          const processId = await mapProcessName({ processName: 'Base App Access Assignment Helper' });
          await startProcessV2({
            processId,
            data: { accountId: actionRowItem.accountId, userId },
            processIdentifierFields: 'accountId,userId'
          });

          toast.success(`Approved invitation of '${actionRowItem.invitationFrom}'.`);
          setReloadTableView(true);
          setIsApproveRequestModalOpen(false);
        } catch (error) {
          console.error(`Could not approve invitation of '${actionRowItem.invitationFrom}'. Error:`, error);
          toast.error(`Could not approve invitation of '${actionRowItem.invitationFrom}'.`);
        }

        setActionRowItem(null);
        setApproveRequest(false);
        setApprovingRequest(false);
      }
    } else if (actionRowItem.invitedType === 'USER_ACTIVATION') {
      approve = async () => {
        try {
          const userId = await getCurrentUserId();
          await acceptAccountInvitationRequest({ userId, requestId: actionRowItem.requestId });

          toast.success(`Approved activation of user, '${actionRowItem.invitationFrom}'.`);
          setReloadTableView(true);
          setIsApproveRequestModalOpen(false);
        } catch (error) {
          console.error(`Could not approve activation of user, '${actionRowItem.invitationFrom}'. Error:`, error);
          toast.error(`Could not approve activation of user, '${actionRowItem.invitationFrom}'.`);
        }

        setActionRowItem(null);
        setApproveRequest(false);
        setApprovingRequest(false);
      }
    }

    approve();
  }, [approveRequest, actionRowItem]);

  useEffect(() => {
    if (!rejectRequest || !actionRowItem) {
      return;
    }

    const reject = async () => {
      try {
        const userId = await getCurrentUserId();
        await rejectAccountInvitationRequest({ userId, requestId: actionRowItem.requestId });

        toast.success(`Rejected invitation of '${actionRowItem.invitationFrom}'.`);
        setReloadTableView(true);
        setIsRejectRequestModalOpen(false);
      } catch (error) {
        console.error(`Could not reject invitation of '${actionRowItem.invitationFrom}'. Error:`, error);
        toast.error(`Could not reject invitation of '${actionRowItem.invitationFrom}'.`);
      }

      setActionRowItem(null);
      setRejectRequest(false);
      setRejectingRequest(false);
    }

    reject();
  }, [rejectRequest, actionRowItem]);

  useEffect(() => {
    if (!cancelRequest || !actionRowItem) {
      return;
    }

    const cancel = async () => {
      try {
        const userId = await getCurrentUserId();
        await cancelAccountInvitationRequest({ userId, requestId: actionRowItem.requestId });

        toast.success(`Canceled invitation of '${actionRowItem.userName}'.`);
        setReloadTableView(true);
        setIsCancelRequestModalOpen(false);
      } catch (error) {
        console.error(`Could not cancel invitation of '${actionRowItem.userName}'. Error:`, error);
        toast.error(`Could not cancel invitation of '${actionRowItem.userName}'.`);
      }

      setActionRowItem(null);
      setCancelRequest(false);
      setCancellingRequest(false);
    }

    cancel();
  }, [cancelRequest, actionRowItem]);

  useEffect(() => {
    if (!deactivateUser || !actionRowItem) {
      return;
    }

    const deactivate = async () => {
      try {
        const userId = await getCurrentUserId();
        await deactivateInvitedUserFromAccount({ userId, invitationId: actionRowItem.requestId });

        toast.success(`Disassociate user, '${actionRowItem.userName}'.`);
        setReloadTableView(true);
        setIsDeactivateUserModalOpen(false);
      } catch (error) {
        console.error(`Could not disassociate user, '${actionRowItem.userName}'. Error:`, error);
        toast.error(`Could not disassociate user, '${actionRowItem.userName}'.`);
      }

      setActionRowItem(null);
      setDeactivateUser(false);
      setDeactivatingUser(false);
    }

    deactivate();
  }, [deactivateUser, actionRowItem]);

  useEffect(() => {
    if (!inviteUser || !actionRowItem) {
      return;
    }

    const invite = async () => {
      try {
        const accountId = await getActiveAccountId();
        await inviteUserToMyAccount({ accountId, userLogin: actionRowItem.loginId });

        toast.success(`Invite user, '${actionRowItem.userName}'.`);
        setReloadTableView(true);
        setIsInviteUserModalOpen(false);
      } catch (error) {
        console.error(`Could not invite user, '${actionRowItem.userName}'. Error:`, error);
        toast.error(`Could not invite user, '${actionRowItem.userName}'.`);
      }

      setActionRowItem(null);
      setInviteUser(false);
      setInvitingUser(false);
    }

    invite();
  }, [inviteUser, actionRowItem]);

  const dataTableColumns = getDataTableColumnsFor(tableView);

  const dataTableExtraParams = {
    extraTools: [
      <ToggleGroup
        type='single'
        variant='outline'
        value={tableView}
        onValueChange={(view) => {
          setTableView((previousView) => {
            if (view.length) {
              setReloadTableView(true);
              setShowPageLoading(true);
              return view;
            }

            return previousView;
          });
        }}
      >
        <ToggleGroupItem className='rounded-e-none' value='my-invitations'>
          My Invitations
        </ToggleGroupItem>
        <ToggleGroupItem className='rounded-none' value='pending-requests'>
          Pending Requests
        </ToggleGroupItem>
        <ToggleGroupItem className='rounded-s-none border-s-0' value='sent-requests'>
          Sent Requests
        </ToggleGroupItem>
      </ToggleGroup>,

      <InviteUserButton reloadTable={(reload) => {
        setShowPageLoading(reload);
        setReloadTableView(reload);
      }} />
    ],

    actionMenu: getDataTableActionMenuFor({
      view: tableView,
      setReloadTableView,
      setActionRowItem,
      openApproveRequestModal: setIsApproveRequestModalOpen,
      openRejectRequestModal: setIsRejectRequestModalOpen,
      openCancelRequestModal: setIsCancelRequestModalOpen,
      openDeactivateUserModal: setIsDeactivateUserModalOpen,
      openInviteUserModal: setIsInviteUserModalOpen
    })
  };

  return (
    <div className="flex flex-col gap-3 overflow-hidden h-full relative">

      <div>
        <div className="text-xl font-semibold">My Invitations</div>
        <div>Manage your invitations to other accounts.</div>
      </div>

      <div className="grow overflow-hidden">
        <DataTable
          columns={dataTableColumns}
          data={tableData}
          extraParams={dataTableExtraParams}
        />
      </div>

      <Dialog
        modal={true}
        open={isApproveRequestModalOpen}
        onOpenChange={setIsApproveRequestModalOpen}>
        <DialogContent onInteractOutside={(e) => e.preventDefault()}>

          <DialogHeader>
            <DialogTitle>
              {(actionRowItem && actionRowItem.invitedType === 'INVITATION') ? (
                <>Approve Invitation</>
              ) : (
                <>Approve User Activation</>
              )}
            </DialogTitle>
            <DialogDescription>
              {(actionRowItem && actionRowItem.invitedType === 'INVITATION') ? (
                <>Do you want to approve invitation request?</>
              ) : (
                <>Do you want to approve user activation request?</>
              )}
            </DialogDescription>
          </DialogHeader>

          <DialogFooter>

            <Button
              variant='default'
              onClick={() => {
                setApprovingRequest(true);
                setApproveRequest(true);
              }}
              disabled={approvingRequest}
            >
              {approvingRequest ? (
                <><LoaderCircle className='animate-spin' /> Approving...</>
              ) : (
                <>Yes</>
              )}
            </Button>

            <DialogClose asChild>
              <Button
                variant='destructive'
                onClick={() => setActionRowItem(null)}
                disabled={approvingRequest}
              >
                No
              </Button>
            </DialogClose>

          </DialogFooter>

        </DialogContent>
      </Dialog>

      <Dialog
        modal={true}
        open={isRejectRequestModalOpen}
        onOpenChange={setIsRejectRequestModalOpen}>
        <DialogContent onInteractOutside={(e) => e.preventDefault()}>

          <DialogHeader>
            <DialogTitle>
              {(actionRowItem && actionRowItem.invitedType === 'INVITATION') ? (
                <>Reject Invitation</>
              ) : (
                <>Reject User Activation</>
              )}
            </DialogTitle>
            <DialogDescription>
              {(actionRowItem && actionRowItem.invitedType === 'INVITATION') ? (
                <>Do you want to reject invitation request?</>
              ) : (
                <>Do you want to reject user activation request?</>
              )}
            </DialogDescription>
          </DialogHeader>

          <DialogFooter>

            <Button
              variant='default'
              onClick={() => {
                setRejectingRequest(true);
                setRejectRequest(true);
              }}
              disabled={rejectingRequest}
            >
              {rejectingRequest ? (
                <><LoaderCircle className='animate-spin' /> Rejecting...</>
              ) : (
                <>Yes</>
              )}
            </Button>

            <DialogClose asChild>
              <Button
                variant='destructive'
                onClick={() => setActionRowItem(null)}
                disabled={rejectingRequest}
              >
                No
              </Button>
            </DialogClose>

          </DialogFooter>

        </DialogContent>
      </Dialog>

      <Dialog
        modal={true}
        open={isCancelRequestModalOpen}
        onOpenChange={setIsCancelRequestModalOpen}>
        <DialogContent onInteractOutside={(e) => e.preventDefault()}>

          <DialogHeader>
            <DialogTitle>
              {(actionRowItem && actionRowItem.invitedType === 'INVITATION') ? (
                <>Cancel Invitation</>
              ) : (
                <>Cancel User Activation</>
              )}
            </DialogTitle>
            <DialogDescription>
              {(actionRowItem && actionRowItem.invitedType === 'INVITATION') ? (
                <>Do you want to cancel invitation request?</>
              ) : (
                <>Do you want to cancel user activation request?</>
              )}
            </DialogDescription>
          </DialogHeader>

          <DialogFooter>

            <Button
              variant='default'
              onClick={() => {
                setCancellingRequest(true);
                setCancelRequest(true);
              }}
              disabled={cancellingRequest}
            >
              {cancellingRequest ? (
                <><LoaderCircle className='animate-spin' /> Cancelling...</>
              ) : (
                <>Yes</>
              )}
            </Button>

            <DialogClose asChild>
              <Button
                variant='destructive'
                onClick={() => setActionRowItem(null)}
                disabled={cancellingRequest}
              >
                No
              </Button>
            </DialogClose>

          </DialogFooter>

        </DialogContent>
      </Dialog>

      <Dialog
        modal={true}
        open={isDeactivateUserModalOpen}
        onOpenChange={setIsDeactivateUserModalOpen}>
        <DialogContent onInteractOutside={(e) => e.preventDefault()}>

          <DialogHeader>
            <DialogTitle>Disassociate User</DialogTitle>
            <DialogDescription>Do you want to disassociate/deactivate the user?</DialogDescription>
          </DialogHeader>

          <DialogFooter>

            <Button
              variant='default'
              onClick={() => {
                setDeactivatingUser(true);
                setDeactivateUser(true);
              }}
              disabled={deactivatingUser}
            >
              {deactivatingUser ? (
                <><LoaderCircle className='animate-spin' /> Disassociating...</>
              ) : (
                <>Yes</>
              )}
            </Button>

            <DialogClose asChild>
              <Button
                variant='destructive'
                onClick={() => setActionRowItem(null)}
                disabled={deactivatingUser}
              >
                No
              </Button>
            </DialogClose>

          </DialogFooter>

        </DialogContent>
      </Dialog>

      <Dialog
        modal={true}
        open={isInviteUserModalOpen}
        onOpenChange={setIsInviteUserModalOpen}>
        <DialogContent onInteractOutside={(e) => e.preventDefault()}>

          <DialogHeader>
            <DialogTitle>Invite User</DialogTitle>
            <DialogDescription>Do you want to invite the user again?</DialogDescription>
          </DialogHeader>

          <div className="grid gap-2">

            <div className="grid grid-cols-7 gap-2">
              <Label htmlFor="invitationUserName" className='col-span-2 my-auto'>User Name</Label>
              <Input
                id="invitationUserName"
                name="user-name"
                defaultValue={actionRowItem?.userName || '[NIL]'}
                className='col-span-5'
                disabled
              />
            </div>

            <div className="grid grid-cols-7 gap-2">
              <Label htmlFor="invitationLoginId" className='col-span-2 my-auto'>Login Id</Label>
              <Input
                id="invitationLoginId"
                name="login-id"
                defaultValue={actionRowItem?.loginId || '[NIL]'}
                className='col-span-5'
                disabled
              />
            </div>

          </div>

          <DialogFooter>

            <Button
              variant='default'
              onClick={() => {
                setInvitingUser(true);
                setInviteUser(true);
              }}
              disabled={invitingUser}
            >
              {invitingUser ? (
                <><LoaderCircle className='animate-spin' /> Inviting...</>
              ) : (
                <>Yes</>
              )}
            </Button>

            <DialogClose asChild>
              <Button
                variant='destructive'
                onClick={() => setActionRowItem(null)}
                disabled={invitingUser}
              >
                No
              </Button>
            </DialogClose>

          </DialogFooter>

        </DialogContent>
      </Dialog>

      {showPageLoading && (
        <div className='absolute top-0 right-0 w-full h-full z-40 flex items-center justify-center backdrop-blur-[1px]'>
          <LoaderCircle className='animate-spin' size={40} />
        </div>
      )}

    </div>
  );
}
