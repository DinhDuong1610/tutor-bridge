import { act, cleanup } from "@testing-library/react-native";
import { getMockContext, renderRouter } from "expo-router/testing-library";

/**
 * #123: renderRouter loads the whole src/app tree, and with a cold Jest cache Babel compiled it inside the
 * first test of the file, past the 5 s test timeout. Call this in beforeAll, with its own timeout, so the
 * route files and the screens they import are compiled before any test starts. It reads the tree the way
 * renderRouter("./src/app") does, and renderRouter then finds every module in the file's registry.
 *
 * Compiling alone still left the first render of the file to pay for the router, the providers and React
 * running for the first time: 1–2.6 s for PH01 on a quiet machine, past 5 s under a full parallel run
 * (Đính, #269 review: PH02 routes, 28/11/2026). So it also renders the tree once, signed out on the sign-in
 * route, which reads nothing from the API, and unmounts it before any test: the first render of PH01 then
 * took 0.4 s. Each test still renders from its own clean state (clearStore, its own mockApi).
 */
export async function preloadRoutes() {
  const context = getMockContext("./src/app");
  for (const key of context.keys()) {
    context(key);
  }
  await renderRouter("./src/app", { initialUrl: "/sign-in" });
  await act(async () => {});
  await cleanup();
  // renderRouter turns on fake timers; each test's own renderRouter turns them on again.
  jest.useRealTimers();
}
