import { usePathname, useRouter, type Href } from "expo-router";
import { useUnreadNotifications } from "@/features/notifications/api";
import { NavigationBar, type NavigationTab } from "@/shared/ui/NavigationBar";

type Role = "PARENT" | "TUTOR";
type Tab = Omit<NavigationTab, "unread"> & { href: Href; path: string };

/**
 * The tabs of each role (05-dieu-huong-luong.md), only those with a screen in Lát 1. The tutor has no class
 * list (CL01's list frame is the parent's, Đính #73, 01/12/2026), so the tutor's "Lớp học" tab is hidden until
 * one exists: CL01, CL02 and GS04 stay reachable from GS01 (#205).
 */
const TABS: Record<Role, Tab[]> = {
  PARENT: [
    { key: "home", label: "Tổng quan", icon: "home_fill", href: "/parent", path: "/parent" },
    { key: "search", label: "Tìm gia sư", icon: "search", href: "/parent/needs", path: "/parent/needs" },
    { key: "classes", label: "Lớp học", icon: "event", href: "/parent/classes", path: "/parent/classes" },
    { key: "notifications", label: "Thông báo", icon: "notifications_fill", href: "/parent/notifications", path: "/parent/notifications" },
    { key: "account", label: "Tài khoản", icon: "person_fill", href: "/parent/account", path: "/parent/account" },
  ],
  TUTOR: [
    { key: "home", label: "Tổng quan", icon: "home_fill", href: "/tutor", path: "/tutor" },
    { key: "offers", label: "Đề nghị", icon: "description_fill", href: "/tutor/offers", path: "/tutor/offers" },
    { key: "notifications", label: "Thông báo", icon: "notifications_fill", href: "/tutor/notifications", path: "/tutor/notifications" },
    { key: "account", label: "Tài khoản", icon: "person_fill", href: "/tutor/account", path: "/tutor/account" },
  ],
};

/**
 * The bottom tab bar of a role area (#205). It shows on the screen at the root of each tab; a screen reached
 * from one (a need, a class, a form) has its own way back instead. Choosing a tab replaces the screen, so going
 * back never walks through other tabs.
 */
export function RoleTabBar({ role }: { role: Role }) {
  const pathname = usePathname();
  const tabs = TABS[role];
  const current = tabs.find((tab) => tab.path === pathname);
  if (!current) return null;
  return <Bar tabs={tabs} selectedKey={current.key} />;
}

/** "99+" from 100 on (NavigationBar), so counting further changes nothing. */
const BADGE_ENOUGH = 100;

function Bar({ tabs, selectedKey }: { tabs: Tab[]; selectedKey: string }) {
  const router = useRouter();
  // "3 thông báo chưa đọc" (05). The contract has no unread count, so the shared inbox is read page after page
  // until 100 unread ones are found, where the badge says "99+", or the inbox ends (Codex review of #298): a
  // page of read ones never hides the rest. While that is not known, or the current read failed (even with older
  // pages cached, INV-06), there is no badge rather than a partial or old number.
  const unread = useUnreadNotifications(BADGE_ENOUGH)?.length ?? 0;
  return (
    <NavigationBar
      tabs={tabs.map(({ key, label, icon }) => ({ key, label, icon, unread: key === "notifications" ? unread : undefined }))}
      selectedKey={selectedKey}
      onSelect={(key) => {
        const tab = tabs.find((t) => t.key === key);
        if (tab && key !== selectedKey) router.replace(tab.href);
      }}
    />
  );
}
