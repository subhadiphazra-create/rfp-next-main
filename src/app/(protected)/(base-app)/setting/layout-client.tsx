'use client'

import { RenderAppSidebar } from "@/ikon/components/app-sidebar";
import { MenuItem } from "@/ikon/components/app-sidebar/type";
import { useEffect, useState } from "react";
import { useUserInfo } from "../components/context/user-info";

const CLIENT_ADMIN_MENU_ITEMS: MenuItem[] = [
  {
    title: 'Collaborations',
    iconName: 'user-plus',
    submenu: [
      {
        title: 'User Invitations',
        iconName: 'mail-question-mark',
        href: '/setting/user-invitations'
      },
      {
        title: 'Share Apps',
        iconName: 'send',
        href: '/setting/share-apps'
      },
    ],
  },
  {
    title: 'App Settings',
    href: '/setting/app-settings',
    iconName: "users"
  },
  {
    title: 'Users',
    href: '/setting/users',
    iconName: "user-round"
  },
  {
    title: 'Review',
    href: '/setting/review',
    iconName: "message-circle"
  },
];

const GENERAL_MENU_ITEMS: MenuItem[] = [
  {
    title: 'Profile',
    href: '/setting/profile',
    iconName: "user-round-cog"
  },
  {
    title: 'Appearance',
    href: '/setting/appearance',
    iconName: "palette"
  },
  // {
  //   title: 'App Display',
  //   href: '/setting/app-display',
  //   iconName: "monitor-stop"
  // }
];

export default function LayoutClient() {
  const { isClientAdmin, isLoading } = useUserInfo();
  const [menuItems, setMenuItems] = useState<MenuItem[]>(GENERAL_MENU_ITEMS);

  useEffect(() => {
    if (isClientAdmin) {
      setMenuItems([...GENERAL_MENU_ITEMS, ...CLIENT_ADMIN_MENU_ITEMS]);
    } else if (isLoading) {
      setMenuItems([
        ...GENERAL_MENU_ITEMS,
        {
          title: 'Loading menus...',
          href: '#',
          iconName: "loader",
          iconClass: 'animate-spin'
        }
      ]);
    } else {
      setMenuItems(GENERAL_MENU_ITEMS);
    }
  }, [isLoading, isClientAdmin]);

  return <RenderAppSidebar menuItems={menuItems} />;
}
