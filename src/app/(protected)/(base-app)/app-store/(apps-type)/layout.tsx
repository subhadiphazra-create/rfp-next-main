import { ReactNode } from "react";
import MainContent from "./components/main-content";

async function Layout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <MainContent>
      {children}
    </MainContent>
  );
}

export default Layout;
