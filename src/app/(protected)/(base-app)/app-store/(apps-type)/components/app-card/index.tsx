import { AspectRatio } from "@/shadcn/ui/aspect-ratio";
import { Card, CardContent } from "@/shadcn/ui/card";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/shadcn/ui/tooltip";
import { BadgeCheckIcon, Banknote, Blocks, ExternalLink, Eye, ShieldCheck, ShieldX, Star } from "lucide-react";
import EditAppButton from "../edit-app";
import DeactivateAppButton from "../deactivate-app";
import ActivateAppButton from "../activate-app";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useAppState } from "../app-context";
import { Button } from "@/shadcn/ui/button";

interface Props {
  appId: string;
  appName: string;
  appImageUrl?: string;
  appPrice: string;
  appVersion: number | string;
  appSubscriptionStatus: string;
  appIsActive: boolean;
  isEditable?: boolean;
}

export default function AppCard({
  appId,
  appName,
  appImageUrl,
  appPrice,
  appVersion,
  appSubscriptionStatus,
  appIsActive,
  isEditable
}: Props) {
  const { setFetchingCurrentMainContent } = useAppState();

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const handleOpenApp = () => {
    setFetchingCurrentMainContent(true);

    const basePath = pathname
      .replace('/my-apps', '')
      .replace('/subscribed-apps', '');

    const newPath = `${basePath}/${appId}`;

    const params = new URLSearchParams(searchParams.toString());
    params.set('name', appName);

    router.push(`${newPath}?${params.toString()}`);
  };

  return (
    <Card className="max-h-max">
      <CardContent className="relative p-1 cursor-default">
        <AspectRatio
          ratio={16 / 10}
          className='flex items-center justify-center absolute top-0 bottom-0 left-0 right-0'
        >
          {appImageUrl ? (
            <img
              src={appImageUrl}
              alt={appName}
              className="rounded-md h-full w-full object-cover"
              onClick={handleOpenApp}
            />
          ) : (
            <Blocks size={52} />
          )}
        </AspectRatio>

        <div className="absolute top-1 bottom-1 left-1 right-1 px-3 bg-black/30"></div>

        <div className="absolute top-1 left-1 right-1 px-3 py-2 rounded-t-md bg-black/50 flex items-center justify-between gap-2 cursor-default">
          <h3>{appName}</h3>
          <div className="flex items-center justify-between gap-2">

            {appIsActive && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant='outline'
                    className='p-0 h-7 w-7'
                    onClick={handleOpenApp}
                  >
                    <Eye size={16} />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p className='flex gap-2'>View App <ExternalLink size={16} /></p>
                </TooltipContent>
              </Tooltip>
            )}

            {isEditable && (appIsActive ? (
              <>
                <EditAppButton appId={appId} />
                <DeactivateAppButton appId={appId} />
              </>
            ) : (
              <ActivateAppButton appId={appId} />
            ))}

          </div>
        </div>

        <div className={`absolute left-2 top-14 p-2 rounded-md bg-black/50 text-xs max-w-max flex flex-col gap-2 cursor-default`}>
          {isEditable && (appIsActive ? (
            <div className="bg-teal-500 text-white dark:bg-teal-600 text-xs flex gap-1 ps-1 pe-2 py-[.125rem] rounded-md max-w-max">
              <ShieldCheck size={16} />
              <span>Active</span>
            </div>
          ) : (
            <div className="bg-red-500 text-white dark:bg-red-600 text-xs flex gap-1 ps-1 pe-2 py-[.125rem] rounded-md max-w-max">
              <ShieldX size={16} />
              <span>Inactive</span>
            </div>
          ))}

          <div className="bg-blue-500 text-white dark:bg-blue-600 text-xs flex gap-1 ps-1 pe-2 py-[.125rem] rounded-md max-w-max">
            <BadgeCheckIcon size={16} />
            <span>Version {appVersion}</span>
          </div>

          {appSubscriptionStatus && (
            <div className="bg-violet-600 text-white dark:bg-violet-700 text-xs flex gap-1 ps-1 pe-2 py-[.125rem] rounded-md max-w-max">
              <Star size={16} />
              <span>{appSubscriptionStatus}</span>
            </div>
          )}
        </div>

        <Tooltip>
          <TooltipTrigger asChild>
            <div className={`absolute bottom-2 right-2 rounded-md border flex items-center overflow-hidden cursor-default${appPrice === 'Free' ? ' bg-green-700' : ' bg-teal-700'}`}>
              <div className="px-2 py-0 bg-gray-500 h-9 border-e flex items-center">
                <Banknote size={20} />
              </div>

              <div className="px-2 py-0">
                {appPrice}
              </div>
            </div>
          </TooltipTrigger>
          <TooltipContent>
            <p>App price</p>
          </TooltipContent>
        </Tooltip>
      </CardContent>
    </Card>
  );
}
