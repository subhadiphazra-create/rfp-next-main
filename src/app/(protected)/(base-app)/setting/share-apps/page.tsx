'use client';

import { DataTable } from '@/ikon/components/data-table';
import { ToggleGroup, ToggleGroupItem } from '@/shadcn/ui/toggle-group';
import { Dispatch, SetStateAction, useEffect, useState } from 'react';
import InviteAccountButton from './components/InviteAccountButton';
import { Ban, CheckCircle2Icon, Info, LoaderCircle, MailCheck, MailX, ShieldMinus, ShieldPlus, UserPlus } from 'lucide-react';
import { DTActionMenuProps, DTColumnsProps, DTExtraParamsProps } from '@/ikon/components/data-table/type';
import { acceptInvitationRequestForSoftware, activateSoftwareInviteForAccount, cancelInvitationRequestForSoftware, deactivateSoftwareInviteForAccount, getAllReceivedSoftwareInviteRequests, getAllSentSoftwareInviteRequests, getAllSoftwareInvitesV2, getAllSubscribedSoftwaresForClient, rejectInvitationRequestForSoftware, requestForFinalSubscription } from '@/ikon/utils/api/softwareService';
import { getActiveAccountId } from '@/ikon/utils/actions/account';
import moment from 'moment';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/shadcn/ui/dialog';
import { Label } from '@/shadcn/ui/label';
import { Input } from '@/shadcn/ui/input';
import { Alert, AlertDescription, AlertTitle } from '@/shadcn/ui/alert';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/shadcn/ui/form';
import { Button } from '@/shadcn/ui/button';
import { toast } from 'sonner';
import { getCurrentUserId } from '@/ikon/utils/actions/auth';

function getDataTableColumnsFor(view: string): DTColumnsProps<unknown, unknown>[] {
  switch (view) {
    case 'sent-invitation-requests':
      return [
        {
          accessorKey: 'softwareName',
          header: 'Software Name'
        },
        {
          accessorKey: 'invitedToAccount',
          header: 'Invited to Account'
        },
        {
          accessorKey: 'invitedBy',
          header: 'Invited By'
        },
        {
          accessorKey: 'invitedOn',
          header: 'Invited On'
        },
        {
          accessorKey: 'invitationStatus',
          header: 'Invitation Status'
        },
        {
          accessorKey: 'acceptedOn',
          header: 'Accepted On'
        }
      ];

    case 'received-invitation-requests':
      return [
        {
          accessorKey: 'softwareName',
          header: 'Software Name'
        },
        {
          accessorKey: 'invitedByAccount',
          header: 'Invited By Account'
        },
        {
          accessorKey: 'invitedOn',
          header: 'Invited On'
        },
        {
          accessorKey: 'invitationStatus',
          header: 'Invitation Status'
        }
      ];

    case 'software-invitations':
      return [
        {
          accessorKey: 'softwareName',
          header: 'Software Name'
        },
        {
          accessorKey: 'invitedByAccount',
          header: 'Invited By Account'
        },
        {
          accessorKey: 'invitationStatus',
          header: 'Invitation Status'
        },
        {
          accessorKey: 'acceptedOn',
          header: 'Accepted On'
        }
      ];
  }

  return [];
}

function getDataTableActionMenuFor({
  view,
  setReloadTableView,
  setShowAcceptInvitationDialog,
  setActionRowItem
}: {
  view: string;
  setReloadTableView?: Dispatch<SetStateAction<boolean>>;
  setShowAcceptInvitationDialog?: Dispatch<SetStateAction<boolean>>;
  setActionRowItem?: Dispatch<any>
}): DTActionMenuProps | undefined {
  switch (view) {
    case 'sent-invitation-requests':
      return {
        items: [
          {
            label: 'Cancel Request',
            icon: Ban,
            visibility: ({ invitationStatus }) => {
              return invitationStatus === 'PENDING';
            },
            onClick: async ({ requestId }: any) => {
              try {
                await cancelInvitationRequestForSoftware({ requestId });
                toast.success('Invitation request cancelled.');
                setReloadTableView?.(true);
              } catch (error) {
                console.error('Could not cancel invitation request. Error:', error);
              }
            },
          }
        ]
      };

    case 'received-invitation-requests':
      return {
        items: [
          {
            label: 'Accept Request',
            icon: MailCheck,
            visibility: ({ invitationStatus }) => {
              return invitationStatus === 'PENDING';
              // return true;
            },
            onClick: (rowData: any) => {
              setActionRowItem?.(rowData);
              setShowAcceptInvitationDialog?.(true);
            },
          },
          {
            label: 'Reject Request',
            icon: MailX,
            visibility: ({ invitationStatus }) => {
              return invitationStatus === 'PENDING';
            },
            onClick: async ({ requestId }: any) => {
              try {
                await rejectInvitationRequestForSoftware({ requestId });
                toast.success('Rejected invitation request.');
                setReloadTableView?.(true);
              } catch (error) {
                console.error('Could not reject invitation request. Error:', error);
              }
            },
          }
        ]
      };

    case 'software-invitations':
      return {
        items: [
          {
            label: 'Activate',
            icon: ShieldPlus,
            visibility: ({ invitationStatus }) => {
              return invitationStatus === 'INACTIVE';
            },
            onClick: async ({ invitationId }: any) => {
              try {
                await activateSoftwareInviteForAccount({ invitationId });
                // const accountId = await getActiveAccountId();
                // const userId = await getCurrentUserId();
                // const softwares = await getAllSubscribedSoftwaresForClient({ accountId });
                // const software = softwares.find((software: any) => software.SOFTWARE_ID === softwareId);

                // if (!software) {
                //   await requestForFinalSubscription({
                //     accountId,
                //     userId,
                //     softwareId: softwareId,
                //   });
                // }
                toast.success('Activated software invitation.');
                setReloadTableView?.(true);
              } catch (error) {
                console.error('Could not activate software invitation. Error:', error);
              }
            },
          },
          {
            label: 'Deactivate',
            icon: ShieldMinus,
            visibility: ({ invitationStatus }) => {
              return invitationStatus === 'ACTIVE';
            },
            onClick: async ({ invitationId }: any) => {
              try {
                await deactivateSoftwareInviteForAccount({ invitationId });
                toast.success('Deactivated software invitation.');
                setReloadTableView?.(true);
              } catch (error) {
                console.error('Could not deactivate software invitation. Error:', error);
              }
            },
          }
        ]
      };
  }

  return undefined;
}

export default function ShareApps() {
  const [reloadTableView, setReloadTableView] = useState<boolean>(true);
  const [tableView, setTableView] = useState<string>('sent-invitation-requests');
  const [showPageLoading, setShowPageLoading] = useState<boolean>(true);
  const [tableData, setTableData] = useState<any[]>([]);
  const [showAcceptInvitationDialog, setShowAcceptInvitationDialog] = useState<boolean>(false);
  const [actionRowItem, setActionRowItem] = useState<any>({});
  const [shareKey, setShareKey] = useState<string>('');

  useEffect(() => {
    if (!reloadTableView) {
      return;
    }

    setReloadTableView(false);
    setTableData([]);

    const fetchTableData = async () => {
      const accountId = await getActiveAccountId();

      if (tableView === 'sent-invitation-requests') {
        const inviteRequests = await getAllSentSoftwareInviteRequests({ accountId }) || [];

        setTableData(inviteRequests.map((requestData: any) => {
          const invitedOnMoment = moment(requestData.INVITED_ON);
          const acceptedOnMoment = moment(requestData.ACCEPTED_ON);

          return {
            requestId: requestData.REQUEST_ID,
            softwareName: requestData.SOFTWARE_NAME,
            invitedToAccount: requestData.INVITED_TO_ACCOUNT_NAME,
            invitedBy: requestData.INVITED_BY_USER_NAME,
            invitedOn: invitedOnMoment.isValid() ? invitedOnMoment.format('DD-MMM-YYYY hh:mm A') : 'N/A',
            invitationStatus: requestData.STATUS,
            acceptedOn: acceptedOnMoment.isValid() ? acceptedOnMoment.format('DD-MMM-YYYY hh:mm A') : 'N/A',
          };
        }));
      }

      if (tableView === 'received-invitation-requests') {
        const inviteRequests = await getAllReceivedSoftwareInviteRequests({ accountId }) || [];
        console.warn(inviteRequests);

        setTableData(inviteRequests.map((requestData: any) => {
          const invitedOnMoment = moment(requestData.INVITED_ON);

          return {
            requestId: requestData.REQUEST_ID,
            softwareId: requestData.SOFTWARE_ID,
            softwareName: requestData.SOFTWARE_NAME,
            invitedByAccount: requestData.INVITED_BY_ACCOUNT_NAME,
            invitedOn: invitedOnMoment.isValid() ? invitedOnMoment.format('DD-MMM-YYYY hh:mm A') : 'N/A',
            invitationStatus: requestData.STATUS,
          };
        }));
      }

      if (tableView === 'software-invitations') {
        const inviteRequests = await getAllSoftwareInvitesV2({ accountId }) || [];
        console.warn({ inviteRequests })

        setTableData(inviteRequests.map((requestData: any) => {
          const acceptedOnMoment = moment(requestData.ACCEPTED_ON);

          return {
            // softwareId: requestData.SOFTWARE_ID,
            invitationId: requestData.INVITATION_ID,
            softwareName: requestData.SOFTWARE_NAME,
            invitedByAccount: requestData.INVITED_BY_ACCOUNT_NAME,
            invitationStatus: requestData.ACTIVE ? 'ACTIVE' : 'INACTIVE',
            acceptedOn: acceptedOnMoment.isValid() ? acceptedOnMoment.format('DD-MMM-YYYY hh:mm A') : 'N/A',
          };
        }));
      }

      setShowPageLoading(false);
    };

    fetchTableData();
  }, [tableView, reloadTableView]);

  const dataTableColumns = getDataTableColumnsFor(tableView);

  const dataTableExtraParams: DTExtraParamsProps = {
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
        <ToggleGroupItem className='rounded-e-none' value='sent-invitation-requests'>
          Sent Invitation Requests
        </ToggleGroupItem>
        <ToggleGroupItem className='rounded-none' value='received-invitation-requests'>
          Received Invitation Requests
        </ToggleGroupItem>
        <ToggleGroupItem className='rounded-s-none border-s-0' value='software-invitations'>
          Software Invitations
        </ToggleGroupItem>
      </ToggleGroup>,

      <InviteAccountButton reloadTable={(reload) => {
        setShowPageLoading(reload);
        setReloadTableView(reload);
      }} />
    ],

    actionMenu: getDataTableActionMenuFor({ view: tableView, setReloadTableView, setShowAcceptInvitationDialog, setActionRowItem })
  };

  const formSchema = z.object({
    shareKey: z.string().min(1, {
      message: 'Share key is required.',
    })
  });

  const form = useForm({
    resolver: zodResolver(formSchema),
    values: { shareKey },
  });

  const { isSubmitting } = form.formState;

  useEffect(() => {
    if (!showAcceptInvitationDialog) {
      form.reset();
    }
  }, [showAcceptInvitationDialog, form]);

  const handleAcceptInvitation = async ({ shareKey }: any) => {
    try {
      await acceptInvitationRequestForSoftware({ requestId: actionRowItem.requestId, shareKey });
      const accountId = await getActiveAccountId();
      const userId = await getCurrentUserId();
      const softwares = await getAllSubscribedSoftwaresForClient({ accountId });
      const software = softwares.find((software: any) => software.SOFTWARE_ID === actionRowItem.softwareId);

      if (!software) {
        await requestForFinalSubscription({
          accountId,
          userId,
          softwareId: actionRowItem.softwareId,
        });
      }

      toast.success('Invitation accepted.');

      setReloadTableView(true);
      setShowPageLoading(true);
      setShowAcceptInvitationDialog(false);
    } catch (error) {
      const message = 'Could not accept invitation.';
      console.error(message, error);
      toast.error(message);
    }
  };

  return (
    <div className='flex flex-col gap-3 overflow-hidden h-full relative'>

      <div>
        <div className='text-xl font-semibold'>App Sharing</div>
        <div>Manage app invitations for collaboration.</div>
      </div>

      <div className='grow overflow-hidden'>
        <DataTable
          columns={dataTableColumns}
          data={tableData}
          extraParams={dataTableExtraParams}
        />
      </div>

      <Dialog
        modal={true}
        open={showAcceptInvitationDialog}
        onOpenChange={(open) => {
          setShowAcceptInvitationDialog(open);
        }}
      >
        <DialogContent onInteractOutside={(e) => e.preventDefault()}>

          <DialogHeader>
            <DialogTitle>Accept Account Invitation For Software</DialogTitle>
            <DialogDescription></DialogDescription>
          </DialogHeader>

          <div className="grid gap-2">

            <div className="grid grid-cols-7 gap-2">
              <Label htmlFor="invitationRequestId" className='col-span-2 my-auto'>Request Id</Label>
              <Input
                id="invitationRequestId"
                name="request-id"
                defaultValue={actionRowItem.requestId}
                className='col-span-5'
                disabled
              />
            </div>

            <div className="grid grid-cols-7 gap-2">
              <Label htmlFor="invitationSoftwareId" className='col-span-2 my-auto'>Software Id</Label>
              <Input
                id="invitationSoftwareId"
                name="software-id"
                defaultValue={actionRowItem.softwareId}
                className='col-span-5'
                disabled
              />
            </div>

            <div className="grid grid-cols-7 gap-2">
              <Label htmlFor="invitationInvitedByAccount" className='col-span-2 my-auto'>Invited by Account</Label>
              <Input
                id="invitationInvitedByAccount"
                name="invited-by-account"
                defaultValue={actionRowItem.invitedByAccount}
                className='col-span-5'
                disabled
              />
            </div>

            <div className="grid grid-cols-7 gap-2">
              <Label htmlFor="invitationInvitedForSoftware" className='col-span-2 my-auto'>Invited for Software</Label>
              <Input
                id="invitationInvitedForSoftware"
                name="invited-for-software"
                defaultValue={actionRowItem.softwareName}
                className='col-span-5'
                disabled
              />
            </div>

            <Alert>
              <Info />
              <AlertDescription>
                Check your mail for Share Key. You have received a share key for this invitation with reference ID&nbsp;&nbsp;
                <strong>{`KER${actionRowItem?.requestId?.replaceAll('-', '').substring(0, 10).toUpperCase()}`}</strong>
              </AlertDescription>
            </Alert>

          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleAcceptInvitation)} className="grid gap-4">
              <FormField
                control={form.control}
                name="shareKey"
                render={({ field }) => (
                  <FormItem className="grid gap-2">
                    <FormLabel>Share Key</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Paste your share key here..."
                        {...field}
                        disabled={isSubmitting}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <DialogFooter>
                <Button
                  type="submit"
                  variant="outline"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <LoaderCircle className="animate-spin" />
                      <span>Accepting invitation...</span>
                    </>
                  ) : (
                    <>
                      <MailCheck />
                      <span>Accept</span>
                    </>
                  )}
                </Button>
              </DialogFooter>
            </form>
          </Form>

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
