'use client'

import { Button } from "@/shadcn/ui/button";
import CreateOrEditAppDialog from "../create-edit-app";
import { SquarePen } from "lucide-react";
import { useState } from "react";
import { useAppState } from "../app-context";

interface Props {
  appId: string;
}

export default function EditAppButton({ appId }: Props) {
  const { fetchingCurrentMainContent } = useAppState();
  const [isDialogOpen, setIsDialogOpen] = useState<boolean>(false);

  return (
    <CreateOrEditAppDialog
      dialogState='edit'
      trigger={(
        <Button
          variant='outline'
          className='p-0 h-7 w-7 bg-yellow-700/75 hover:bg-yellow-800/50'
          onClick={() => setIsDialogOpen(true)}
          disabled={fetchingCurrentMainContent}
        >
          <SquarePen size={16} />
        </Button>
      )}
      triggerTooltip='Edit App'
      isOpen={isDialogOpen}
      onOpenChange={setIsDialogOpen}
      appId={appId}
    />
  );
}
