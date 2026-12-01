// Client-side "저장하지 않은 변경사항" guard shared by the dashboard table (which knows whether
// anything is unsaved) and the navigation controls (NavBar links, PeriodFilter, 로그아웃).
//
// The table registers a checker that reads its *current* state, and every leave attempt asks it
// at that moment — rather than the table pushing a boolean that could go stale (e.g. cleared by
// an earlier "확인" while the edits were still on screen).

let checker: (() => boolean) | null = null;
let skipBeforeUnload = false;

/** Registers the function that reports whether there are unsaved edits; returns an unregister. */
export function registerUnsavedChecker(fn: () => boolean) {
  checker = fn;
  return () => {
    if (checker === fn) checker = null;
  };
}

function isUnsaved() {
  return checker?.() ?? false;
}

/**
 * Returns true when it's OK to leave: nothing unsaved, or the user confirmed discarding it.
 * After a confirm, the browser's own beforeunload prompt is skipped briefly so a full page load
 * (조회 월 변경, 로그아웃) doesn't ask a second time.
 */
export function confirmLeave(): boolean {
  if (!isUnsaved()) return true;
  const ok = window.confirm('저장하지 않은 변경사항이 있습니다.\n저장하지 않고 이동할까요?');
  if (ok) {
    skipBeforeUnload = true;
    window.setTimeout(() => {
      skipBeforeUnload = false;
    }, 5000);
  }
  return ok;
}

/** For beforeunload: whether the browser should show its own "leave site?" prompt. */
export function shouldPromptBeforeUnload() {
  return !skipBeforeUnload && isUnsaved();
}
