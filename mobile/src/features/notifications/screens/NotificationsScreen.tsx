// COM01 Hộp thông báo (UC15, FR-41, TX30). Thiết kế: docs/design/ui/screens/COM01.md
// Mở thông báo: đánh dấu đã đọc rồi tới CL01 (lớp) hoặc PH09 (đề nghị, phía phụ huynh). Thông báo đề nghị của
// gia sư chỉ đánh dấu đã đọc cho tới khi GS05 có màn hình đọc một đề nghị.
import { formatDateTime } from "@tutorbridge/shared";
import { useEffect, useRef, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Button } from "@/shared/ui/Button";
import { CommandStatus } from "@/shared/ui/CommandStatus";
import { Notice } from "@/shared/ui/Notice";
import { QueryScreen } from "@/shared/ui/QueryScreen";
import { colors, fonts, minTouchSize, radius, spacing, typography } from "@/shared/ui/theme";
import { useMarkNotificationRead, useNotifications, type Notification } from "../api";
import { eventTitle, type InboxRole } from "../eventTitle";

const EMPTY = "Chưa có thông báo. Phản hồi đề nghị và lớp đã chốt sẽ hiện ở đây.";
const NO_ACCESS = "Bạn không còn quyền xem nội dung này.";

type Props = {
  role: InboxRole;
  /** CL01 of the class a notification is about; the server checks the reader's access again there. */
  onOpenClass?: (classId: string) => void;
  /** PH09 (parent) or GS05 (tutor) of the offer a notification is about; the server checks access again there too. */
  onOpenOffer?: (offerId: string) => void;
};

/** What a notification opens. */
export type Target = { kind: "class" | "offer"; id: string };

/** The screen a notification leads to, or null when there is none. */
export function targetOf(_role: InboxRole, notification: Notification): Target | null {
  if (notification.targetType === "CLASS") return { kind: "class", id: notification.targetId };
  // targetId of an OFFER notification is the offer's id: PH09 reads it for the parent, GS05 for the tutor (#74).
  if (notification.targetType === "OFFER") return { kind: "offer", id: notification.targetId };
  return null;
}

type Handlers = Pick<Props, "onOpenClass" | "onOpenOffer">;
const handlerOf = (target: Target, handlers: Handlers) =>
  target.kind === "class" ? handlers.onOpenClass : handlers.onOpenOffer;

export function NotificationsScreen({ role, onOpenClass, onOpenOffer }: Props) {
  const notifications = useNotifications();
  const markRead = useMarkNotificationRead();
  // The notification of the last mark, so a retry after an unknown outcome goes to the same one.
  const [markedId, setMarkedId] = useState<string | null>(null);
  const [markedTarget, setMarkedTarget] = useState<Target | null>(null);

  const handlers: Handlers = { onOpenClass, onOpenOffer };
  const opens = (notification: Notification) => {
    const target = targetOf(role, notification);
    return target !== null && handlerOf(target, handlers) !== undefined;
  };

  // Once the server confirms the mark, go on to its screen, once per confirmed mark. A mark that failed or is in
  // doubt stays here with its message and retry, as before (COM01.md: mark read, then open).
  const latestHandlers = useRef(handlers);
  useEffect(() => {
    latestHandlers.current = handlers;
  });
  const confirmed = markRead.state === "confirmed";
  useEffect(() => {
    if (confirmed && markedTarget) handlerOf(markedTarget, latestHandlers.current)?.(markedTarget.id);
  }, [confirmed, markedTarget]);

  function open(notification: Notification) {
    const target = targetOf(role, notification);
    if (notification.read) {
      // Already read: nothing to mark, only the screen to open.
      if (target) handlerOf(target, handlers)?.(target.id);
      return;
    }
    if (markRead.state === "unknown") {
      if (notification.id === markedId) {
        void markRead.retry();
        return;
      }
      // Another notification is another command: it must not reuse the key kept for the retry,
      // which the server would reject as reused with a different payload (409).
      markRead.reset();
    }
    setMarkedId(notification.id);
    setMarkedTarget(target);
    void markRead.submit(notification.id);
  }

  // 403 or 404: not this member's notification any more (AC-UC15-03). Same words for both, so
  // nothing tells whether it exists (04-trang-thai-cau-chu.md).
  const lostAccess =
    markRead.state === "failed" && (markRead.error?.kind === "forbidden" || markRead.error?.kind === "not-found");

  return (
    <QueryScreen
      title="Thông báo"
      query={notifications}
      empty={{ when: (data) => data.pages.every((page) => page.items.length === 0), message: EMPTY }}
    >
      {(data) => {
        const items = data.pages.flatMap((page) => page.items);
        return (
          <ScrollView contentContainerStyle={styles.list}>
            {lostAccess ? (
              <Notice tone="danger" message={NO_ACCESS} />
            ) : markRead.state === "confirmed" ? null : (
              // Sending, unknown outcome with a retry on the same key, or another failure.
              <CommandStatus command={markRead} confirmedMessage="" />
            )}
            {items.map((item) => (
              <NotificationItem
                key={item.id}
                notification={item}
                title={eventTitle(role, item.eventType)}
                opens={opens(item)}
                disabled={markRead.state === "sending"}
                onOpen={() => open(item)}
              />
            ))}
            {notifications.hasNextPage ? (
              <>
                <Text style={styles.muted}>Đang hiện {items.length} thông báo mới nhất.</Text>
                <Button
                  variant="secondary"
                  title="Xem thêm"
                  busy={notifications.isFetchingNextPage}
                  onPress={() => void notifications.fetchNextPage()}
                />
              </>
            ) : null}
          </ScrollView>
        );
      }}
    </QueryScreen>
  );
}

type ItemProps = { notification: Notification; title: string; opens: boolean; disabled: boolean; onOpen: () => void };

/**
 * Figma `NotificationItem`: unread has the tinted background, a dot, a heavier title and the words
 * "Chưa đọc", so the state never depends on colour alone. An unread item can be pressed to mark it read; a read
 * one only when it leads to a screen (CL01, PH09).
 */
function NotificationItem({ notification, title, opens, disabled, onOpen }: ItemProps) {
  const unread = !notification.read;
  const status = `${unread ? "Chưa đọc" : "Đã đọc"}, ${formatDateTime(notification.createdAt)}`;
  const content = (
    <>
      {unread ? <View style={styles.dot} /> : null}
      <View style={styles.text}>
        <Text style={[styles.title, unread && styles.titleUnread]}>{title}</Text>
        <Text style={styles.muted}>{status}</Text>
      </View>
    </>
  );

  if (!unread && !opens) {
    return (
      <View accessible accessibilityLabel={`${title}, ${status}`} style={styles.item}>
        {content}
      </View>
    );
  }
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${status}`}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onOpen}
      style={({ pressed }) => [styles.item, unread && styles.itemUnread, pressed && styles.pressed]}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.sm, paddingBottom: spacing.md },
  // v2: each notification is a paper row (Figma 89:345, #278).
  item: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
    minHeight: minTouchSize,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.divider,
    backgroundColor: colors.card,
  },
  // text on accentSurface: 12.26:1, textMuted 5.52:1.
  itemUnread: { backgroundColor: colors.accentSurface },
  // Not see-through when pressed (Đính, #192).
  pressed: { backgroundColor: colors.surface },
  // Centred on the first line of the title.
  dot: { width: spacing.sm, height: spacing.sm, marginTop: (typography.body.lineHeight - spacing.sm) / 2, borderRadius: radius.full, backgroundColor: colors.primary },
  text: { flex: 1, gap: spacing.xs },
  title: { ...typography.body, color: colors.text },
  titleUnread: { fontFamily: fonts.semiBold },
  muted: { ...typography.caption, color: colors.textMuted },
});
