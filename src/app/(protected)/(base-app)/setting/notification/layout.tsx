import { RenderAppBreadcrumb } from "@/ikon/components/app-breadcrumb";

export default function ReviewLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <RenderAppBreadcrumb breadcrumb={{ level: 2, title: "Notification", href: "/setting/notification" }} />
      {children}
    </>
  );
}
