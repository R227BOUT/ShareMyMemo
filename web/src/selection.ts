// ShareMyMemo (2026): picking several memories and acting on them at once. A vault that has been in use for a
// while holds hundreds of rows; cleaning up meant clicking every row's own archive button. The selection lives
// in the view (cleared when the filters change), the action goes to the server in one request.
import { computed, ref, watch, type Ref } from "vue";
import { api, type Kind, type Memory } from "./api";
import { tn } from "./i18n";
import { refresh, toast } from "./store";

export type BatchAction = "archive" | "restore" | "delete" | "move" | "kind";

export function useSelection(rows: Ref<Memory[]>, clearOn: Ref<unknown>[] = []) {
  const selecting = ref(false);
  const picked = ref<Set<string>>(new Set());
  const busy = ref(false);

  /** Rows the current list shows: "select all" never reaches memories a filter hides. */
  const shownIds = computed(() => rows.value.map((m) => m.id));
  const count = computed(() => picked.value.size);
  const allPicked = computed(() => shownIds.value.length > 0 && shownIds.value.every((id) => picked.value.has(id)));

  function toggle(id: string, on: boolean) {
    const next = new Set(picked.value);
    if (on) next.add(id);
    else next.delete(id);
    picked.value = next;
  }

  function selectAll(on = true) {
    picked.value = on ? new Set(shownIds.value) : new Set();
  }

  /** Leave selection mode: nothing picked, checkboxes gone. */
  function clear() {
    picked.value = new Set();
    selecting.value = false;
  }

  // A different filter means a different list; keeping the old picks would act on rows you no longer see.
  watch(clearOn, () => {
    if (picked.value.size) picked.value = new Set();
  });

  async function run(action: BatchAction, extra: { topic?: string; kind?: Kind } = {}) {
    const ids = [...picked.value];
    if (!ids.length || busy.value) return;
    busy.value = true;
    try {
      const res = await api.batchMemories({ ids, action, ...extra });
      await refresh();
      // What did not go through is said plainly, with the count; the rest already happened.
      if (res.failed.length) toast(tn("mem.batch.partial", res.failed.length, { done: res.done.length }), "error");
      else toast(tn(`mem.batch.done.${action}`, res.done.length), "ok");
      clear();
    } catch (e) {
      toast(e instanceof Error ? e.message : String(e), "error");
    } finally {
      busy.value = false;
    }
  }

  return { selecting, picked, busy, count, allPicked, toggle, selectAll, clear, run };
}