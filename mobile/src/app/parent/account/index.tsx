// Tài khoản of the parent (#205): PH02 and AUTH06. The role area's layout already requires a PARENT session.
import { useRouter } from "expo-router";
import { AccountMenuScreen } from "@/features/account/screens/AccountMenuScreen";

export default function ParentAccountRoute() {
  const router = useRouter();
  return (
    <AccountMenuScreen
      items={[
        { key: "students", title: "Hồ sơ các con", icon: "person_fill", onPress: () => router.push("/parent/account/students") },
        { key: "security", title: "Bảo mật và phiên", icon: "verified_fill", onPress: () => router.push("/parent/security") },
      ]}
    />
  );
}
