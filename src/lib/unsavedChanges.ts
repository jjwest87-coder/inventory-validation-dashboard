// Client-side "저장하지 않은 변경사항" guard shared by the dashboard table (which knows whether
// anything is unsaved) and the navigation controls (NavBar links, PeriodFilter, 로그아웃).

let unsaved = false;

export function setUnsavedChanges(value: boolean) {
  unsaved = value;
}

/**
 * Returns true when it's OK to leave: nothing unsaved, or the user confirmed discarding it.
 * On confirm the flag is cleared so a following full page load doesn't ask a second time
 * through the beforeunload prompt.
 */
export function confirmLeave(): boolean {
  if (!unsaved) return true;
  const ok = window.confirm('저장하지 않은 변경사항이 있습니다.\n저장하지 않고 이동할까요?');
  if (ok) unsaved = false;
  return ok;
}

/** For beforeunload: whether the browser should show its own "leave site?" prompt. */
export function hasUnsavedChanges() {
  return unsaved;
}
