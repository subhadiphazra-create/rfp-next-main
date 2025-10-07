'use client';

import { RenderAppBreadcrumb } from '@/ikon/components/app-breadcrumb/index';
import AllApps from '../all-apps';

export default function MyAppsClient() {
  return (
    <>
      <RenderAppBreadcrumb breadcrumb={{ level: 2, title: 'My Apps', href: '/app-store/my-apps' }} />
      <AllApps viewMode='my-apps' />
    </>
  );
}
