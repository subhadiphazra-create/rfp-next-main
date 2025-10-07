import { getActiveAccountId } from "@/ikon/utils/actions/account";
import { inviteUserToMyAccount } from "@/ikon/utils/api/softwareService";
import { Button } from "@/shadcn/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/shadcn/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/shadcn/ui/form";
import { Input } from "@/shadcn/ui/input";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/shadcn/ui/tooltip";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle, MailPlus, UserPlus } from "lucide-react";
import { Dispatch, SetStateAction, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

export default function InviteUserButton({ reloadTable }: { reloadTable: (value: boolean) => void }) {
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [loginId, setLoginId] = useState<string>('');

  const formSchema = z.object({
    loginId: z.string().min(1, {
      message: 'User login is required.',
    })
  });

  const form = useForm({
    resolver: zodResolver(formSchema),
    values: { loginId },
  });

  const { isSubmitting } = form.formState;

  const handleSendInvitation = async ({ loginId }: { loginId: string }) => {
    try {
      const accountId = await getActiveAccountId();
      await inviteUserToMyAccount({ accountId, userLogin: loginId });
      
      toast.success(`Invitation sent to '${loginId}'.`);
      reloadTable(true);
      setIsModalOpen(false);
    } catch (error) {
      toast.error(`Failed to send invitation to '${loginId}'.`);
      console.error(`Failed to send invitation to '${loginId}'. Error:`, error);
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
        setLoginId('');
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
          <p>Invite User</p>
        </TooltipContent>
      </Tooltip>

      <DialogContent onInteractOutside={(e) => e.preventDefault()}>

        <DialogHeader>
          <DialogTitle>User Invitation</DialogTitle>
          <DialogDescription>Enter the Login Id of User You want to invite to your account.</DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSendInvitation)} className="grid gap-4">
            <FormField
              control={form.control}
              name="loginId"
              render={({ field }) => (
                <FormItem className="grid gap-2">
                  <FormLabel>User Login</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Enter login id"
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
