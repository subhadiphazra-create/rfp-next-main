'use client'

import { Button } from "@/shadcn/ui/button";
import CreateOrEditAppDialog from "../create-edit-app";
import { BookmarkPlus } from "lucide-react";
import { useState } from "react";
import { useAppState } from "../app-context";

export default function CreateAppButton() {
  const { fetchingCurrentMainContent } = useAppState();
  const [isDialogOpen, setIsDialogOpen] = useState<boolean>(false);

  return (
    <CreateOrEditAppDialog
      dialogState='create'
      trigger={(
        <Button
          variant='outline'
          className='h-8 w-9'
          onClick={() => setIsDialogOpen(true)}
          disabled={fetchingCurrentMainContent}
        >
          <BookmarkPlus />
        </Button>
      )}
      triggerTooltip='Create App'
      isOpen={isDialogOpen}
      onOpenChange={setIsDialogOpen}
    />
  );
}
