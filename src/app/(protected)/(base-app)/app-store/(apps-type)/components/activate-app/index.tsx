import { Button } from "@/shadcn/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/shadcn/ui/tooltip";
import { Ban, LoaderCircle, ShieldCheck } from "lucide-react";
import { useAppState } from "../app-context";
import { useEffect, useState } from "react";
import { activateSoftware } from "@/ikon/utils/api/softwareService";
import { toast } from "sonner";

interface Props {
  appId: string;
}

export default function ActivateAppButton({ appId }: Props) {
  const { setFetchCurrentMainContent, fetchingCurrentMainContent, addActivatingApp, removeActivatingApp, isAppActivating } = useAppState();

  const [activating, setActivating] = useState<boolean>(false);

  const isActivating = isAppActivating(appId);

  useEffect(() => {
    if (!isActivating) {
      return;
    }

    const activate = async () => {
      try {
        await activateSoftware({ softwareId: appId });
        setFetchCurrentMainContent(true);
      } catch (error) {
        console.error(`Could not activate app.`, error);
        toast.error(`Could not activate app.`);
        removeActivatingApp(appId);
        setActivating(false);
      }
    };

    activate();
  }, [isActivating]);

  const handleActivate = () => {
    setActivating(true);
    addActivatingApp(appId);
  };

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant='outline'
          className={`p-0 h-7 hover:bg-teal-700/60 disabled:opacity-85${activating ? ' px-2 bg-teal-500' : ' w-7 bg-teal-600/85'}`}
          disabled={fetchingCurrentMainContent || activating}
          onClick={handleActivate}
        >
          {activating ? (
            <><LoaderCircle size={16} className='animate-spin' /> Activating...</>
          ) : (
            <ShieldCheck size={16} />
          )}
        </Button>
      </TooltipTrigger>
      <TooltipContent>
        <p>Activate App</p>
      </TooltipContent>
    </Tooltip>
  )
}
