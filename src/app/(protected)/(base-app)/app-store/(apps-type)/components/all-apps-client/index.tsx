'use client';

import { RenderAppBreadcrumb } from '@/ikon/components/app-breadcrumb/index';
import AllApps from '../all-apps';

export default function AllAppsClient() {
  return (
    <>
      <RenderAppBreadcrumb breadcrumb={{ level: 2, title: 'All Apps', href: '/app-store/all-apps' }} />
      <AllApps viewMode='all-apps' />
    </>
  );
}
