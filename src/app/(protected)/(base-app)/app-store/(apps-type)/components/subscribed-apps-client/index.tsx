'use client';

import { RenderAppBreadcrumb } from '@/ikon/components/app-breadcrumb/index';
import AllApps from '../all-apps';

export default function SubscribedAppsClient() {
  return (
    <>
      <RenderAppBreadcrumb breadcrumb={{ level: 2, title: 'Subscribed Apps', href: '/app-store/subscribed-apps' }} />
      <AllApps viewMode='subscribed-apps' />
    </>
  );
}
