import { ObservableStateAdapter } from "../runtime/observable-state.ts";

export interface EntryPlaceResultViewModel {
  readonly index: number;
  readonly title: string;
  readonly detail: string;
  readonly meta: string;
  readonly active: boolean;
}

export interface TileSelectionViewModel {
  readonly id: string;
  readonly title: string;
  readonly detail: string;
  readonly selected: boolean;
  readonly loaded: boolean;
  readonly pendingAdd: boolean;
  readonly pendingRemove: boolean;
  readonly status: string;
  readonly statusClassName: string;
  readonly disabled: boolean;
}

export interface PerformanceCategoryViewModel {
  readonly name: string;
  readonly stats: string;
  readonly visible: boolean;
}

export interface MeasureRowViewModel {
  readonly id: string;
  readonly label: string;
  readonly value: string;
}

export interface MeasurePointViewModel {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

export interface MeasureUiSnapshot {
  readonly mode: "distance" | "size";
  readonly unit: "m" | "in";
  readonly pickTarget: "a" | "b" | null;
  readonly hint: string;
  readonly summary: string;
  readonly secondary: string;
  readonly rows: readonly MeasureRowViewModel[];
  readonly hasA: boolean;
  readonly hasB: boolean;
  readonly ready: boolean;
  readonly a: MeasurePointViewModel | null;
  readonly b: MeasurePointViewModel | null;
}

export interface ShellUiSnapshot {
  readonly entryPlaces: readonly EntryPlaceResultViewModel[];
  readonly tiles: readonly TileSelectionViewModel[];
  readonly performanceCategories: readonly PerformanceCategoryViewModel[];
  readonly measure: MeasureUiSnapshot;
}

export interface ShellUiModel {
  readonly store: ObservableStateAdapter<ShellUiSnapshot>;
  readonly updateEntryPlaces: (
    places: readonly EntryPlaceResultViewModel[],
  ) => void;
  readonly updateTiles: (tiles: readonly TileSelectionViewModel[]) => void;
  readonly updatePerformanceCategories: (
    categories: readonly PerformanceCategoryViewModel[],
  ) => void;
  readonly updateMeasure: (patch: Partial<MeasureUiSnapshot>) => void;
  readonly dispose: () => void;
}

export function createShellUiModel(): ShellUiModel {
  let snapshot: ShellUiSnapshot = {
    entryPlaces: [],
    tiles: [],
    performanceCategories: [],
    measure: {
      mode: "distance",
      unit: "m",
      pickTarget: null,
      hint: "Pick point A and point B to start measuring.",
      summary: "--",
      secondary: "",
      rows: [],
      hasA: false,
      hasB: false,
      ready: false,
      a: null,
      b: null,
    },
  };
  const store = new ObservableStateAdapter(() => snapshot);
  let disposed = false;
  const update = (patch: Partial<ShellUiSnapshot>) => {
    if (disposed) return;
    snapshot = { ...snapshot, ...patch };
    store.refresh();
  };
  return {
    store,
    updateEntryPlaces(entryPlaces) {
      update({ entryPlaces: [...entryPlaces] });
    },
    updateTiles(tiles) {
      update({ tiles: [...tiles] });
    },
    updatePerformanceCategories(performanceCategories) {
      update({ performanceCategories: [...performanceCategories] });
    },
    updateMeasure(patch) {
      update({ measure: { ...snapshot.measure, ...patch } });
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      store.dispose();
    },
  };
}
