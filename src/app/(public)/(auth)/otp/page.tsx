'use client';

import { setActiveAccountId } from "@/ikon/utils/actions/account";
import { getTicket, setCurrentUserId, setTicket } from "@/ikon/utils/actions/auth";
import { getAccountTree } from "@/ikon/utils/api/accountService";
import { generateOTP, getLoggedInUserProfile, validateOTP } from "@/ikon/utils/api/loginService";
import { Button } from "@/shadcn/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/shadcn/ui/form";
import { Input } from "@/shadcn/ui/input";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

const FormSchema = z.object({
  otp: z.string().min(1, "Please enter otp."),
});

export default function Otp() {
  const [loggingIn, setLoggingIn] = useState<boolean>(false);
  const [regeneratingOtp, setRegeneratingOtp] = useState<boolean>(false);

  const router = useRouter();

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      otp: "",
    },
  });

  const onSubmit = async ({ otp }: z.infer<typeof FormSchema>) => {
    setLoggingIn(true);

    try {
      const temporaryTicket = await getTicket() || '';
      const result: any = await validateOTP({ temporaryTicket, otp });

      if (result?.error) {
        toast.error(result.error.message)
      }

      if (result?.message) {
        toast.info(result.message)
      }

      if (result?.ticket) {
        await setTicket(result.ticket);

        try {
          const profile = await getLoggedInUserProfile();
          await setCurrentUserId(profile.USER_ID);
        } catch (error) {
          toast.warning("Error while feaching profile data.")
        }

        try {
          const account = await getAccountTree();
          await setActiveAccountId(account.ACCOUNT_ID);
        } catch (error) {
          toast.warning("Error while feaching account data.")
        }

        router.push("/");
      }
    } catch (error) {
      toast.error("Error while login.");
      setLoggingIn(false);
    }
  };

  const regenerateOtp = async () => {
    setRegeneratingOtp(true);

    try {
      const temporaryTicket = await getTicket() || '';
      await generateOTP({ temporaryTicket });
      toast.info("New OTP generated and sent to your email.");
      setRegeneratingOtp(false);
    } catch (error) {
      toast.warning("Error while regenerating otp.");
      setRegeneratingOtp(false);
    }
  };

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="flex flex-col justify-between"
      >
        <div className="main-form-section">
          <FormField
            control={form.control}
            name="otp"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Input
                    {...field}
                    placeholder="Enter your OTP here..."
                    id="otp"
                    className="form-input-bg"
                    disabled={loggingIn || regeneratingOtp}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="flex flex-col-reverse lg:flex-row gap-3 justify-between items-center mt-6">
            <Button
              variant={'outline'}
              type="button"
              onClick={(e) => {
                e.preventDefault();
                form.reset();
                regenerateOtp();
              }}
              className="reset-btn"
              disabled={loggingIn || regeneratingOtp}
            >
              {regeneratingOtp ? (
                <><LoaderCircle className={'animate-spin'} />&nbsp;&nbsp; Regenerating...</>
              ) : (
                <>Regenerate OTP</>
              )}
            </Button>
            <Button
              variant={'outline'}
              type="submit"
              className="login-btn"
              disabled={loggingIn || regeneratingOtp}
            >
              {loggingIn ? (
                <><LoaderCircle className={'animate-spin'} />&nbsp;&nbsp; Submitting...</>
              ) : (
                <>Submit</>
              )}
            </Button>
          </div>
        </div>
      </form>
    </Form>
  );
}
