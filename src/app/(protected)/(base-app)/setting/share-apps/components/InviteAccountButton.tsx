import { getActiveAccountId } from "@/ikon/utils/actions/account";
import { getBaseSoftwareId } from "@/ikon/utils/actions/software";
import { checkExistingAccount, getFullAccountTree } from "@/ikon/utils/api/accountService";
import { getMyInstancesV2, invokeTaskScript } from "@/ikon/utils/api/processRuntimeService";
import { getAllSubscribedSoftwaresForClient, inviteAccountForSoftware } from "@/ikon/utils/api/softwareService";
import { Button } from "@/shadcn/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/shadcn/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/shadcn/ui/form";
import { Input } from "@/shadcn/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shadcn/ui/select";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/shadcn/ui/tooltip";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle, MailPlus, UserPlus } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

export default function InviteAccountButton({ reloadTable }: { reloadTable: (value: boolean) => void }) {
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [accountName, setAccountName] = useState<string>('');
  const [fetchSoftwareList, setFetchSoftwareList] = useState<boolean>(false);
  const [fetchingSoftwareList, setFetchingSoftwareList] = useState<boolean>(true);
  const [baseSoftwareId, setBaseSoftwareId] = useState<string>('');
  const [subscribedSoftwaresForClient, setSubscribedSoftwaresForClient] = useState<any[]>([]);
  const [softwareList, setSoftwareList] = useState<{ id: string, name: string }[]>([]);
  const [selectedSoftwareId, setSelectedSoftwareId] = useState<string>('');

  useEffect(() => {
    const fetchAllSubscribedSoftwaresForClient = async () => {
      const baseSoftwareId = await getBaseSoftwareId();
      const accountId = await getActiveAccountId();
      const softwares = await getAllSubscribedSoftwaresForClient({ accountId });

      setBaseSoftwareId(baseSoftwareId || '');
      setSubscribedSoftwaresForClient(softwares);
    }

    if (fetchSoftwareList) {
      setSoftwareList([]);
      setFetchingSoftwareList(true);
      fetchAllSubscribedSoftwaresForClient();
    }
  }, [fetchSoftwareList]);

  useEffect(() => {
    if (baseSoftwareId.length > 0 && subscribedSoftwaresForClient.length > 0) {
      setSoftwareList(subscribedSoftwaresForClient
        .filter((softwareData) => softwareData.ACTIVE && softwareData.SOFTWARE_ID !== baseSoftwareId)
        .map((softwareData) => ({
          id: softwareData.SOFTWARE_ID,
          name: softwareData.SOFTWARE_NAME
        }))
        .sort((a: any, b: any) => a.name.localeCompare(b.name))
      );
    }

    setFetchingSoftwareList(false);
  }, [baseSoftwareId, subscribedSoftwaresForClient]);

  const formSchema = z.object({
    accountName: z.string().min(1, {
      message: 'Account name is required.',
    }),
    selectedSoftwareId: z.string().min(1, {
      message: 'Please select a software.',
    }),
  });

  const form = useForm({
    resolver: zodResolver(formSchema),
    values: { accountName, selectedSoftwareId },
  });

  const { isSubmitting } = form.formState;

  const handleSendInvitation = async ({ accountName, selectedSoftwareId }: { accountName: string, selectedSoftwareId: string }) => {
    const accountExists = await checkExistingAccount({ accountName });

    if (accountExists) {
      try {
        const accountTree = await getFullAccountTree();

        if (accountTree && accountTree.children) {
          const accountData = accountTree.children.find((accountData: any) => accountData.ACCOUNT_NAME === accountName) || {};
          const accountId = accountData?.ACCOUNT_ID || await getActiveAccountId();
          const invitationObject = await inviteAccountForSoftware({ accountId, softwareId: selectedSoftwareId });

          if (invitationObject) {
            const instances = await getMyInstancesV2({
              processName: 'Application Invitation Helper',
              predefinedFilters: { taskName: 'Application Invitation Helper Activity' },
              projections: ['Data']
            });

            if (instances && instances.length > 0) {
              await invokeTaskScript({
                taskId: instances[0].taskId,
                parameters: invitationObject
              });
              toast.success(`Invitation sent to '${accountName}'.`);
              reloadTable(true);
              setIsModalOpen(false);
            }
          }
        }
      } catch (error) {
        toast.error(`Failed to send invitation to '${accountName}'.`);
        console.error(`Failed to send invitation to '${accountName}'. Error:`, error);
      }
    } else {
      toast.error(`${accountName} does not exist.`);
      console.warn(`${accountName} does not exist.`);
    }
  };

  useEffect(() => {
    if (!isModalOpen) {
      form.reset();
    }
  }, [isModalOpen, form]);

  return (
    <Dialog
      modal={true}
      open={isModalOpen}
      onOpenChange={(open) => {
        setIsModalOpen(open);
        setFetchSoftwareList(open);
        setAccountName('');
        setSelectedSoftwareId('');
      }}>
      <Tooltip>
        <TooltipTrigger asChild>
          <DialogTrigger asChild>
            <Button variant='outline'>
              <MailPlus />
            </Button>
          </DialogTrigger>
        </TooltipTrigger>
        <TooltipContent>
          <p>Invite Account</p>
        </TooltipContent>
      </Tooltip>

      <DialogContent onInteractOutside={(e) => e.preventDefault()}>

        <DialogHeader>
          <DialogTitle>Invite Account</DialogTitle>
          <DialogDescription>Enter the account name and select the software to send invitation.</DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSendInvitation)} className="grid gap-4">
            <FormField
              control={form.control}
              name="accountName"
              render={({ field }) => (
                <FormItem className="grid gap-2">
                  <FormLabel>Account Name</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Enter account name"
                      {...field}
                      disabled={isSubmitting}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="selectedSoftwareId"
              render={({ field }) => (
                <FormItem className="grid gap-2">
                  <FormLabel>Software Name</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                    disabled={fetchingSoftwareList || isSubmitting}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder={
                          fetchingSoftwareList
                            ? "Fetching software list..."
                            : "Select a software"
                        } />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {softwareList.length > 0 && softwareList.map((software) => (
                        <SelectItem key={software.id} value={software.id}>
                          {software.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button
                type="submit"
                variant="outline"
                disabled={fetchingSoftwareList || isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <LoaderCircle className="animate-spin" />
                    <span>Sending invitation...</span>
                  </>
                ) : (
                  <>
                    <UserPlus />
                    <span>Invite</span>
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>

      </DialogContent>
    </Dialog>
  );
}
