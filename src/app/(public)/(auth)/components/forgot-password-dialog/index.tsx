import { resetPassword } from "@/ikon/utils/api/loginService";
import { Button } from "@/shadcn/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/shadcn/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/shadcn/ui/form";
import { Input } from "@/shadcn/ui/input";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle, RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

export const ForgotPasswordFormSchema = z
  .object({
    userLogin: z
      .string()
      .min(2, { message: "Login must be at least 2 characters long." })
      .trim()
  });

export default function ForgotPasswordDialog({ children, userName = '' }: {
  children: React.ReactNode;
  userName?: string;
}) {
  const [open, setOpen] = useState<boolean>(false);

  const form = useForm<z.infer<typeof ForgotPasswordFormSchema>>({
    resolver: zodResolver(ForgotPasswordFormSchema),
    defaultValues: { userLogin: '' },
  });

  useEffect(() => {
    if (!userName.length) {
      return;
    }

    form.reset({ userLogin: userName })
  }, [userName]);

  const { isSubmitting } = form.formState;

  const handleResetPassword = async ({ userLogin }: { userLogin: string }) => {
    try {
      await resetPassword({ userName: userLogin });
      toast.success('Password reset successful. An email with the new password is sent.');
      setOpen(false);
    } catch (error) {
      const message = 'Could not reset password.';
      console.error(message, error);

      const errorText = error?.toString?.() || '';
      toast.error(`${message}${errorText ? ' ' : ''}${errorText}`);

      form.setError('userLogin', {
        type: 'manual',
        message: `${message} Please check if the user login is correct.`
      });
    }
  };

  return (
    <Dialog
      modal={true}
      open={open}
      onOpenChange={(open) => {
        setOpen(open);

        if (!open) {
          form.reset({ userLogin: '' })
        }
      }}
    >
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>

      <DialogContent
        onInteractOutside={(e) => e.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle>Forgot Passowrd</DialogTitle>
          <DialogDescription>
            Please provide your user login. We will reset your password and send it to your email.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleResetPassword)} className="grid gap-4">
            <FormField
              control={form.control}
              name="userLogin"
              render={({ field }) => (
                <FormItem className="grid gap-2">
                  <FormLabel>User Login</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Enter user login"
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
                variant='outline'
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <LoaderCircle className='animate-spin' /> Resetting...
                  </>
                ) : (
                  <>
                    <RotateCcw /> Reset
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
