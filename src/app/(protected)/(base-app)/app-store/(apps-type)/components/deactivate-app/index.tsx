'use client'

import { Button } from "@/shadcn/ui/button";
import { useAppState } from "../app-context";
import { ShieldX, LoaderCircle } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/shadcn/ui/tooltip";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger
} from "@/shadcn/ui/alert-dialog";
import { useState } from "react";
import { toast } from "sonner";
import { deactivateSoftware } from "@/ikon/utils/api/softwareService";

interface Props {
  appId: string;
}

export default function DeactivateAppButton({ appId }: Props) {
  const { fetchingCurrentMainContent, reloadPath } = useAppState();

  const [dialogOpen, setDialogOpen] = useState<boolean>(false);
  const [deactivating, setDeactivating] = useState<boolean>(false);

  const handleDeactivateApp = async () => {
    setDeactivating(true);

    try {
      await deactivateSoftware({ softwareId: appId });

      setDeactivating(false);
      setDialogOpen(false);
      reloadPath();
    } catch (error) {
      console.error(`Could not deactivate app, '${appId}'.`, error);
      toast.error(`Could not deactivate app, '${appId}'.`);
      setDeactivating(false);
      setDialogOpen(false);
    }
  };

  return (
    <AlertDialog
      open={dialogOpen}
      onOpenChange={setDialogOpen}
    >

      <Tooltip>
        <TooltipTrigger asChild>
          <AlertDialogTrigger asChild>
            <Button
              variant='outline'
              className='p-0 h-7 w-7 bg-red-500/75 hover:bg-red-600/50'
              disabled={fetchingCurrentMainContent}
            >
              <ShieldX size={16} />
            </Button>
          </AlertDialogTrigger>
        </TooltipTrigger>
        <TooltipContent>
          <p>Deactivate App</p>
        </TooltipContent>
      </Tooltip>

      <AlertDialogContent className='p-4'>

        <AlertDialogHeader>

          <AlertDialogTitle>
            {deactivating ? (
              <div className='flex items-center gap-3'>
                <LoaderCircle className='animate-spin' />
                <span>Deactivating app...</span>
              </div>
            ) : (
              <>Deactivate App</>
            )}
          </AlertDialogTitle>

          <AlertDialogDescription className={deactivating ? 'text-gray-500' : ''}>
            Are you sure you want to deactivate &nbsp; <b><u>{appId}</u></b> ?
          </AlertDialogDescription>

        </AlertDialogHeader>

        <AlertDialogFooter>

          <AlertDialogCancel
            disabled={deactivating}
          >
            No
          </AlertDialogCancel>

          <Button
            variant='default'
            onClick={handleDeactivateApp}
            disabled={deactivating}
          >
            Yes
          </Button>

        </AlertDialogFooter>

      </AlertDialogContent>

    </AlertDialog>
  );
}
