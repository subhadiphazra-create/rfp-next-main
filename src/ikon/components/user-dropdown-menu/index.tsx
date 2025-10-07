import { BadgeCheck, CreditCard, LogOut } from "lucide-react";
import Link from "next/link";
import {
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/shadcn/ui/dropdown-menu";
import MenuUser from "@/ikon/components/menu-user";
import { signOut } from "@/ikon/utils/actions/auth";
import ReviewDialog from "../review-dialog";
import { Button } from "@/shadcn/ui/button";

function UserDropdownMenu() {
  async function logOut() {
    "use server";
    await signOut();
  }

  return (
    <>
      <DropdownMenuLabel className="p-0 font-normal">
        <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
          <MenuUser />
        </div>
      </DropdownMenuLabel>
      <DropdownMenuSeparator />
      <DropdownMenuGroup>
        <DropdownMenuItem asChild>
          <Link href={"/setting/profile"}>
            <BadgeCheck />
            Profile
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href={"/setting/profile"}>
            <BadgeCheck />
            Setting
          </Link>
        </DropdownMenuItem>
      </DropdownMenuGroup>
      <DropdownMenuSeparator />
      {/* <DropdownMenuItem>
        <LogOut />
        Log out
      </DropdownMenuItem> */}
      <DropdownMenuLabel className="p-0">
        <ReviewDialog>
          <Button
            variant='outline'
            className="px-3 py-0 border-none w-full h-8 flex items-center justify-start hover:bg-red-500/50"
          >
            <LogOut />
            Log out
          </Button>
        </ReviewDialog>
      </DropdownMenuLabel>
    </>
  );
}

export default UserDropdownMenu;
