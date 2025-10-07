import { getActiveAccountId } from "@/ikon/utils/actions/account";
import {
  getClientGroupsForUserV2,
  getSoftwareGroupsForUserV2,
} from "@/ikon/utils/api/groupService";
import { getAllGroupForRoles } from "@/ikon/utils/api/roleService";
import {
  getAllRoleMembershipForUser,
  getUserGroupMembershipV2,
} from "@/ikon/utils/api/userService";

export default async function fetchMembershipForUser({
  userId,
}: {
  userId: string;
}): Promise<Record<string, any[]>> {
  const membership: Record<string, any[]> = {};
  const groupMemberships: any[] = await getUserGroupMembershipV2({ userId });

  if (groupMemberships.length > 0) {
    const accountId = await getActiveAccountId();
    const roleMemberships: any[] = await getAllRoleMembershipForUser({
      accountId,
      userId,
    });
    const clientGroups = await getClientGroupsForUserV2({ accountId, userId });
    const roleIds = roleMemberships.map(
      (memberShip: any) => memberShip.ROLE_ID
    );
    const roleGroups =
      roleIds.length > 0 ? await getAllGroupForRoles({ roleIds }) : [];
    const softwareGroups = await getSoftwareGroupsForUserV2({
      accountId,
      userId,
    });
    const dynamicGroups = softwareGroups.filter(
      (group: any) => group.GROUP_TYPE === "DYNAMIC"
    );

    for (const group of clientGroups) {
      membership[group.GROUP_ID] = [];
    }

    for (const group of roleGroups) {
      membership[group.GROUP_ID] = [];
    }

    for (const group of dynamicGroups) {
      membership[group.GROUP_ID] = [];
    }
  }

  return membership;
}
