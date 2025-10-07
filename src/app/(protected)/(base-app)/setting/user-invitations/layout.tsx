import { RenderAppBreadcrumb } from "@/ikon/components/app-breadcrumb";

export default function ReviewLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <RenderAppBreadcrumb breadcrumb={{ level: 2, title: "User Invitations", href: "/setting/user-invitations" }} />
      {children}
    </>
  );
}
