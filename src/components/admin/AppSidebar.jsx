import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import {
  BarChart3,
  ClipboardList,
  Package,
  Plus,
  Store,
  Truck,
  Users,
} from "lucide-react";
import { UserButton, useUser } from "@clerk/react";
import Logo from "/logo.svg";
import LogoIcon from "/favicon.svg";
import { Link } from "react-router-dom";

const navigationGroups = [
  {
    label: "Overview",
    items: [
      {
        name: "Analytics",
        icon: BarChart3,
        page: "analytics",
      },
    ],
  },

  {
    label: "Manage",
    items: [
      {
        name: "Products",
        icon: Package,
        page: "products",
      },

      {
        name: "Add product",
        icon: Plus,
        page: "add-product",
      },

      {
        name: "Orders",
        icon: ClipboardList,
        page: "orders",
      },

      {
        name: "Delivery",
        icon: Truck,
        page: "delivery",
      },
    ],
  },

  {
    label: "Accounts",
    items: [
      {
        name: "Users",
        icon: Users,
        page: "users",
      },

      {
        name: "Sellers",
        icon: Store,
        page: "sellers",
      },
    ],
  },
];

const AppSidebar = ({ active, setActive }) => {
  const { user } = useUser();

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="h-14 shrink-0 items-center justify-center border-b px-4 group-data-[collapsible=icon]:px-1">
        <Link
          to="/"
          aria-label="SNOPEX home"
          className="flex size-full items-center justify-center rounded-md focus-visible:ring-2 focus-visible:ring-sidebar-ring"
        >
          <img
            src={Logo}
            alt=""
            className="h-8 max-w-full object-contain dark:invert group-data-[collapsible=icon]:hidden"
          />
          <img
            src={LogoIcon}
            alt=""
            className="hidden size-6 object-contain group-data-[collapsible=icon]:block"
          />
        </Link>
      </SidebarHeader>

      <SidebarContent>
        {navigationGroups.map((group) => (
          <SidebarGroup key={group.label}>
            <SidebarGroupLabel className="group-data-[collapsible=icon]:hidden  font-sora tracking-wider">
              {group.label}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map(({ name, icon: Icon, page }) => (
                  <SidebarMenuItem key={name}>
                    <SidebarMenuButton
                      isActive={active === page}
                      tooltip={name}
                      onClick={() => setActive(page)}
                    >
                      <Icon />
                      <span>{name}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg">
              <UserButton />
              <span>{user?.fullName}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
};

export default AppSidebar;
