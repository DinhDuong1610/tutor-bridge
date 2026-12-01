// CL01 Lớp học / Danh sách lớp của con. Until the tab bar (#205), PH01's "Lớp học" button opens it (Đính, #73,
// 01/12/2026). The role area's layout already requires a PARENT session.
import { useRouter } from "expo-router";
import { ClassListScreen } from "@/features/classes/screens/ClassListScreen";

export default function ParentClassesRoute() {
  const router = useRouter();
  return (
    <ClassListScreen
      onAddStudent={() => router.push("/parent/account/students/new")}
      onManageStudents={() => router.push("/parent/account/students")}
      onOpenClass={(classId) => router.push({ pathname: "/parent/classes/[classId]", params: { classId } })}
    />
  );
}
