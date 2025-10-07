import { getBaseSoftwareId } from "@/ikon/utils/actions/software";
import { getMyInstancesV2, getParameterizedDataForTaskId } from "@/ikon/utils/api/processRuntimeService";

export async function getUserMapForCurrentAccount({
  parameters = null,
}: {
  parameters?: object | null;
}): Promise<Record<string, any>> {
  const baseSoftwareId = await getBaseSoftwareId();
  const instances = await getMyInstancesV2({
    processName: "User Dashboard Platform Util - All",
    softwareId: baseSoftwareId,
  });

  return await getParameterizedDataForTaskId({
    taskId: instances?.[0]?.taskId || "",
    parameters,
  });
}
