import type { components } from "@tutorbridge/api-client";
import type { IconName } from "@/shared/ui/Icon";
import type { StatusTone } from "@/shared/ui/StatusLabel";

type Class = components["schemas"]["Class"];

/** `03` "Nhãn trạng thái theo hợp đồng", on CL01 and the class list. ENDED does not happen in Lát 1 (no UC08), so it has no label. */
export const CLASS_LABELS: Partial<Record<Class["state"], { label: string; tone: StatusTone; icon: IconName }>> = {
  WAITING: { label: "Chưa bắt đầu", tone: "info", icon: "schedule" },
  ACTIVE: { label: "Đang học", tone: "success", icon: "check_circle" },
};
