import { useMainSidebarState } from "@/ikon/components/contexts/main-sidebar";
import { DataTable } from "@/ikon/components/data-table";
import { DTColumnsProps, DTExtraParamsProps } from "@/ikon/components/data-table/type";
import { getCurrentUserId } from "@/ikon/utils/actions/auth";
import { getLoggedInUserProfile } from "@/ikon/utils/api/loginService";
import { getMyInstancesV2, invokeAction, mapProcessName, startProcessV2 } from "@/ikon/utils/api/processRuntimeService";
import { Button } from "@/shadcn/ui/button";
import { Switch } from "@/shadcn/ui/switch";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/shadcn/ui/tooltip";
import { Loader, Save } from "lucide-react";
import moment from "moment";
import { useState } from "react";
import { toast } from "sonner";

interface Props {
  data: any[];
  onUpdate?: () => void;
}

export default function AppsTable({ data, onUpdate }: Props) {
  const { setIsSidebarLoading } = useMainSidebarState();

  const [checkedVisibleApps, setCheckedVisibleApps] = useState<Record<string, boolean>>(data.reduce((map, obj) => ({
    ...map, [obj.softwareId]: obj.appIsVisible
  }), {}) || {});
  const [checkedDefaultApp, setCheckedDefaultApp] = useState<string>(data.find((obj) => obj.appIsDefault)?.softwareId || '');
  const [checkedDefaultAppAfterInvisible, setCheckedDefaultAppAfterInvisible] = useState<string>('');
  const [saving, setSaving] = useState<boolean>(false);

  const columns: DTColumnsProps<unknown, unknown>[] = [
    {
      header: 'Visible',
      accessorKey: 'appIsVisible',
      cell: ({ row }) => {
        const softwareId: string = (row.original as any)?.softwareId || '';

        return (
          <Switch
            checked={checkedVisibleApps[softwareId] || false}
            onCheckedChange={(checked) => {
              setCheckedVisibleApps((prev) => ({ ...prev, [softwareId]: checked }));

              if (!checked && softwareId === checkedDefaultApp) {
                setCheckedDefaultApp('');
                setCheckedDefaultAppAfterInvisible(softwareId);
              } else {
                if (checkedDefaultAppAfterInvisible && !checkedDefaultApp) {
                  setCheckedDefaultApp(checkedDefaultAppAfterInvisible);
                }
                setCheckedDefaultAppAfterInvisible('');
              }
            }}
            disabled={saving}
          />
        );
      }
    },
    {
      header: 'Default',
      accessorKey: 'appIsDefault',
      cell: ({ row }) => {
        const softwareId: string = (row.original as any)?.softwareId || '';

        return (
          <Switch
            checked={softwareId === checkedDefaultApp}
            onCheckedChange={(checked) => setCheckedDefaultApp(checked ? softwareId : '')}
            disabled={!checkedVisibleApps[softwareId] || saving}
          />
        );
      }
    },
    {
      header: 'App Name',
      accessorKey: 'appName'
    },
    {
      header: 'Version',
      accessorKey: 'appVersion'
    },
    {
      header: 'Category',
      accessorKey: 'appCategory'
    },
    {
      header: 'Accessibility',
      accessorKey: 'appAccessibility'
    }
  ];

  const handleSave = async () => {
    setSaving(true);

    try {
      const currentDateTime = moment().format('YYYY-MM-DDTHH:mm:ss.SSSZZ');
      const userId = await getCurrentUserId();

      const appDisplayInstances = await getMyInstancesV2({
        processName: 'App Display',
        predefinedFilters: { taskName: 'Edit Display' },
        processVariableFilters: { userId }
      });

      const userSelectedApps = Object.keys(checkedVisibleApps).filter((id) => checkedVisibleApps[id])

      if (appDisplayInstances.length > 0) {
        const data = {
          ...(appDisplayInstances[0].data || {}),
          userSelectedDefaultApp: checkedDefaultApp,
          userSelectedApps,
          updatedOn: currentDateTime
        };

        await invokeAction({
          taskId: appDisplayInstances[0]?.taskId,
          transitionName: 'Update Edit Display',
          data,
          processInstanceIdentifierField: 'userId,userLogin,userSelectedDefaultApp,createdOn,updatedOn'
        });
      } else {
        const userData = await getLoggedInUserProfile();
        const processId = await mapProcessName({ processName: 'App Display' });

        const data = {
          userId,
          userLogin: userData.USER_LOGIN,
          userSelectedDefaultApp: checkedDefaultApp,
          userSelectedApps,
          createdOn: currentDateTime,
          updatedOn: currentDateTime
        };

        await startProcessV2({
          processId,
          data,
          processIdentifierFields: 'userId,userLogin,userSelectedDefaultApp,createdOn,updatedOn'
        });
      }

      toast.success('Saved your app display preference.');
      setSaving(false);
      setIsSidebarLoading(true);
    } catch (error) {
      const message = 'Could not save your app display preference.';
      console.error(message, error);
      toast.error(message);
      setSaving(false);
    }
  };

  const extraParams: DTExtraParamsProps = {
    grouping: false,
    extraTools: [
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant='outline'
            className='h-8'
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? (
              <><Loader className='animate-spin' /> Saving...</>
            ) : (
              <><Save /> Save</>
            )}
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          {saving ? (
            <p>Saving your app display preference...</p>
          ) : (
            <p>Save your app display preference.</p>
          )}
        </TooltipContent>
      </Tooltip>
    ]
  };

  return (
    <DataTable
      columns={columns}
      data={data}
      extraParams={extraParams}
    />
  );
}
