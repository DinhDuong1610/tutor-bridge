import { useInfiniteQuery, useQueries, useQuery } from "@tanstack/react-query";
import { api } from "@/shared/api/client";
import { call } from "@/shared/api/errors";
import type { QueryState } from "@/shared/ui/QueryScreen";
import type { Session } from "./weeks";

const PAGE_LIMIT = 50; // maxItems of SessionPage and ClassPage
// A class in Lát 1 has one cycle of at most 12 sessions (BR04), so one page holds them all. The cap
// keeps a server that kept sending cursors from looping forever.
const MAX_PAGES = 10;

export const classKey = (classId: string) => ["classes", classId] as const;
export const sessionsKey = (classId: string) => ["classes", classId, "sessions"] as const;

/** getClass. The server answers only the class's parent or tutor (TX20); anyone else gets 403 or 404. */
export function useClass(classId: string) {
  return useQuery({
    queryKey: classKey(classId),
    queryFn: () => call(api.GET("/classes/{classId}", { params: { path: { classId } } })),
  });
}

export const classListKey = (studentId: string) => ["classes", "list", studentId] as const;

/**
 * listClasses for one child (OP-27): newest class first, each with its next session. A parent always sends
 * the child (a child of another family answers 404); the next page loads on "Xem thêm".
 */
export function useClassList(studentId: string) {
  return useInfiniteQuery({
    queryKey: classListKey(studentId),
    initialPageParam: null as string | null,
    queryFn: ({ pageParam }) =>
      call(
        api.GET("/me/classes", {
          params: { query: { studentId, limit: PAGE_LIMIT, ...(pageParam ? { cursor: pageParam } : {}) } },
        }),
      ),
    getNextPageParam: (page) => page.nextCursor,
  });
}

/**
 * The first page of listClasses (50 classes, newest first): enough for the home's "Buổi sắp tới" and the
 * switcher's count (Đính, #14, 01/12/2026). A parent names the child; a tutor sends none and gets their own.
 */
const firstClassesKey = (studentId: string | null) => ["classes", "list", studentId ?? "own", "first-page"] as const;
const firstClasses = (studentId: string | null) => () =>
  call(api.GET("/me/classes", { params: { query: { limit: PAGE_LIMIT, ...(studentId ? { studentId } : {}) } } }));

export function useFirstClasses(studentId: string | null) {
  return useQuery({ queryKey: firstClassesKey(studentId), queryFn: firstClasses(studentId) });
}

/**
 * "Có {n} lớp đang học" of the switcher (Đính, #14 Q3): ACTIVE classes on each child's first page. A child
 * whose read fails or is still loading has no count, and the switcher says only the grade.
 */
export function useActiveClassCounts(studentIds: readonly string[]): ReadonlyMap<string, number> {
  return useQueries({
    queries: studentIds.map((studentId) => ({ queryKey: firstClassesKey(studentId), queryFn: firstClasses(studentId) })),
    combine: (results) =>
      new Map(
        results.flatMap((result, i) =>
          result.data ? [[studentIds[i], result.data.items.filter((item) => item.class.state === "ACTIVE").length] as const] : [],
        ),
      ),
  });
}

/** Every session of the class: the week view needs all of them to number weeks and sessions. */
export function useSessions(classId: string) {
  return useQuery({
    queryKey: sessionsKey(classId),
    queryFn: async () => {
      const sessions: Session[] = [];
      let cursor: string | null = null;
      for (let page = 0; page < MAX_PAGES; page += 1) {
        const result: { items: Session[]; nextCursor: string | null } = await call(
          api.GET("/classes/{classId}/sessions", {
            params: { path: { classId }, query: { limit: PAGE_LIMIT, ...(cursor ? { cursor } : {}) } },
          }),
        );
        sessions.push(...result.items);
        cursor = result.nextCursor;
        if (!cursor) break;
      }
      return sessions;
    },
  });
}

/** The tutor's public name for the parent's view (getTutorPublic, PARENT only). */
export function useTutorName(tutorId: string | undefined) {
  return useQuery({
    queryKey: ["tutors", "public", tutorId] as const,
    queryFn: () => call(api.GET("/tutors/{tutorId}/public-profile", { params: { path: { tutorId: tutorId! } } })),
    enabled: tutorId !== undefined,
    select: (tutor) => tutor.displayName,
  });
}

type Part = { isPending: boolean; isError: boolean; error: Error | null; refetch: () => unknown };

/** One frame state for the reads a class screen needs, so a failure of any shows the load error. */
export function combine<T>(parts: Part[], data: T | undefined): QueryState<T> {
  return {
    isPending: parts.some((part) => part.isPending),
    isError: parts.some((part) => part.isError),
    error: parts.find((part) => part.error)?.error ?? null,
    data,
    refetch: () => parts.forEach((part) => void part.refetch()),
  };
}
