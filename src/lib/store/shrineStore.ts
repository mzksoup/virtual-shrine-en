/**
 * 神社参拝体験のメインストア
 * Main Zustand store for shrine worship experience
 */

import { create } from "zustand";
import { devtools } from "zustand/middleware";
import { ShrineFlowState, WorshipState, TemizuyaState } from "@/types/shrine";
import {
  Wish,
  Pledge,
  Offering,
  DigitalEma,
  GoEnMikuji,
  Goshuin,
} from "@/types/wish";
import { UserData, AppSettings } from "@/types/storage";
import {
  getStorageData,
  setStorageData,
  updateUserData,
  updateSettings,
  updateWishes,
  updatePledges,
  updateOfferings,
  updateEmas,
  updateMikujis,
  updateGoshuin,
} from "@/lib/storage/localStorage";

// ストアの状態型定義
interface ShrineState {
  // 現在の参拝フロー状態
  currentFlow: ShrineFlowState;

  // ユーザーデータ
  user: UserData;

  // アプリケーション設定
  settings: AppSettings;

  // 参拝作法の状態
  worshipState: WorshipState;

  // 手水舎の状態
  temizuyaState: TemizuyaState;

  // 現在の参拝セッションデータ
  currentSession: {
    wish: Wish | null;
    pledge: Pledge | null;
    offering: Offering | null;
    ema: DigitalEma | null;
    mikuji: GoEnMikuji | null;
  };

  // 履歴データ
  history: {
    wishes: Wish[];
    pledges: Pledge[];
    offerings: Offering[];
    emas: DigitalEma[];
    mikujis: GoEnMikuji[];
    goshuin: Goshuin[];
  };

  // ローディング状態
  loading: {
    ai: boolean;
    storage: boolean;
    audio: boolean;
  };

  // エラー状態
  errors: {
    ai: string | null;
    storage: string | null;
    audio: string | null;
  };
}

// ストアのアクション型定義
interface ShrineActions {
  // フロー制御
  setCurrentFlow: (flow: ShrineFlowState) => void;
  nextFlow: () => void;
  resetFlow: () => void;

  // ユーザーデータ管理
  incrementVisitCount: () => void;
  updateUserSettings: (settings: Partial<AppSettings>) => void;

  // 参拝作法管理
  updateWorshipState: (state: Partial<WorshipState>) => void;
  resetWorshipState: () => void;
  bow: () => void;
  clap: () => void;
  completeWorship: () => void;

  // 手水舎管理
  updateTemizuyaState: (state: Partial<TemizuyaState>) => void;
  resetTemizuyaState: () => void;
  activateLadle: () => void;
  startWaterFlow: () => void;
  completeTemizuya: () => void;

  // 現在のセッション管理
  setCurrentWish: (wish: Wish) => void;
  setCurrentPledge: (pledge: Pledge) => void;
  setCurrentOffering: (offering: Offering) => void;
  setCurrentEma: (ema: DigitalEma) => void;
  setCurrentMikuji: (mikuji: GoEnMikuji) => void;
  clearCurrentSession: () => void;

  // 履歴管理
  addToHistory: () => void;
  loadHistory: () => Promise<void>;
  clearHistory: () => void;

  // ローディング状態管理
  setLoading: (type: keyof ShrineState["loading"], loading: boolean) => void;

  // エラー管理
  setError: (type: keyof ShrineState["errors"], error: string | null) => void;
  clearErrors: () => void;

  // データ永続化
  saveToStorage: () => Promise<void>;
  loadFromStorage: () => Promise<void>;

  // 初期化
  initialize: () => Promise<void>;
}

// 初期状態
const initialState: ShrineState = {
  currentFlow: ShrineFlowState.TORII,
  user: {
    id: "",
    visitCount: 0,
    lastVisit: new Date(),
    firstVisit: new Date(),
  },
  settings: {
    soundEnabled: true,
    animationsEnabled: true,
    volume: 0.7,
    language: "ja",
  },
  worshipState: {
    bowCount: 0,
    clapCount: 0,
    isCompleted: false,
  },
  temizuyaState: {
    isLadleActive: false,
    waterFlowActive: false,
    isCompleted: false,
  },
  currentSession: {
    wish: null,
    pledge: null,
    offering: null,
    ema: null,
    mikuji: null,
  },
  history: {
    wishes: [],
    pledges: [],
    offerings: [],
    emas: [],
    mikujis: [],
    goshuin: [],
  },
  loading: {
    ai: false,
    storage: false,
    audio: false,
  },
  errors: {
    ai: null,
    storage: null,
    audio: null,
  },
};

// フローの順序定義
const FLOW_ORDER: ShrineFlowState[] = [
  ShrineFlowState.TORII,
  ShrineFlowState.TEMIZUYA,
  ShrineFlowState.HAIDEN,
  ShrineFlowState.EMA_OFFERING,
  ShrineFlowState.RESULTS,
];

// Zustandストアの作成
export const useShrineStore = create<ShrineState & ShrineActions>()(
  devtools(
    (set, get) => ({
      ...initialState,

      // フロー制御
      setCurrentFlow: (flow) => set({ currentFlow: flow }),

      nextFlow: () => {
        const current = get().currentFlow;
        const currentIndex = FLOW_ORDER.indexOf(current);
        if (currentIndex < FLOW_ORDER.length - 1) {
          set({ currentFlow: FLOW_ORDER[currentIndex + 1] });
        }
      },

      resetFlow: () => set({ currentFlow: ShrineFlowState.TORII }),

      // ユーザーデータ管理
      incrementVisitCount: () => {
        const user = get().user;
        const updatedUser = {
          ...user,
          visitCount: user.visitCount + 1,
          lastVisit: new Date(),
        };
        set({ user: updatedUser });
        updateUserData(updatedUser);
      },

      updateUserSettings: (newSettings) => {
        const settings = { ...get().settings, ...newSettings };
        set({ settings });
        updateSettings(settings);
      },

      // 参拝作法管理
      updateWorshipState: (newState) => {
        set({
          worshipState: { ...get().worshipState, ...newState },
        });
      },

      resetWorshipState: () => {
        set({
          worshipState: {
            bowCount: 0,
            clapCount: 0,
            isCompleted: false,
          },
        });
      },

      bow: () => {
        const state = get().worshipState;
        set({
          worshipState: {
            ...state,
            bowCount: state.bowCount + 1,
          },
        });
      },

      clap: () => {
        const state = get().worshipState;
        set({
          worshipState: {
            ...state,
            clapCount: state.clapCount + 1,
          },
        });
      },

      completeWorship: () => {
        set({
          worshipState: {
            ...get().worshipState,
            isCompleted: true,
          },
        });
      },

      // 手水舎管理
      updateTemizuyaState: (newState) => {
        set({
          temizuyaState: { ...get().temizuyaState, ...newState },
        });
      },

      resetTemizuyaState: () => {
        set({
          temizuyaState: {
            isLadleActive: false,
            waterFlowActive: false,
            isCompleted: false,
          },
        });
      },

      activateLadle: () => {
        set({
          temizuyaState: {
            ...get().temizuyaState,
            isLadleActive: true,
          },
        });
      },

      startWaterFlow: () => {
        set({
          temizuyaState: {
            ...get().temizuyaState,
            waterFlowActive: true,
          },
        });
      },

      completeTemizuya: () => {
        set({
          temizuyaState: {
            ...get().temizuyaState,
            isCompleted: true,
          },
        });
      },

      // 現在のセッション管理
      setCurrentWish: (wish) => {
        set({
          currentSession: { ...get().currentSession, wish },
        });
      },

      setCurrentPledge: (pledge) => {
        set({
          currentSession: { ...get().currentSession, pledge },
        });
      },

      setCurrentOffering: (offering) => {
        set({
          currentSession: { ...get().currentSession, offering },
        });
      },

      setCurrentEma: (ema) => {
        set({
          currentSession: { ...get().currentSession, ema },
        });
      },

      setCurrentMikuji: (mikuji) => {
        set({
          currentSession: { ...get().currentSession, mikuji },
        });
      },

      clearCurrentSession: () => {
        set({
          currentSession: {
            wish: null,
            pledge: null,
            offering: null,
            ema: null,
            mikuji: null,
          },
        });
      },

      // 履歴管理
      addToHistory: () => {
        const { currentSession, history } = get();
        const { wish, pledge, offering, ema, mikuji } = currentSession;

        if (wish) {
          const newWishes = [...history.wishes, wish];
          set({ history: { ...history, wishes: newWishes } });
          updateWishes(newWishes);
        }

        if (pledge) {
          const newPledges = [...history.pledges, pledge];
          set({ history: { ...history, pledges: newPledges } });
          updatePledges(newPledges);
        }

        if (offering) {
          const newOfferings = [...history.offerings, offering];
          set({ history: { ...history, offerings: newOfferings } });
          updateOfferings(newOfferings);
        }

        if (ema) {
          const newEmas = [...history.emas, ema];
          set({ history: { ...history, emas: newEmas } });
          updateEmas(newEmas);
        }

        if (mikuji) {
          const newMikujis = [...history.mikujis, mikuji];
          set({ history: { ...history, mikujis: newMikujis } });
          updateMikujis(newMikujis);
        }

        // 御朱印帳エントリを作成
        if (ema && mikuji) {
          const goshuin: Goshuin = {
            id: `goshuin_${Date.now()}_${Math.random()
              .toString(36)
              .substr(2, 9)}`,
            ema,
            mikuji,
            visitNumber: get().user.visitCount,
            createdAt: new Date(),
          };

          const newGoshuin = [...history.goshuin, goshuin];
          set({ history: { ...history, goshuin: newGoshuin } });
          updateGoshuin(newGoshuin);
        }
      },

      loadHistory: async () => {
        try {
          set({ loading: { ...get().loading, storage: true } });
          const data = getStorageData();

          set({
            history: {
              wishes: data.wishes,
              pledges: data.pledges,
              offerings: data.offerings,
              emas: data.emas,
              mikujis: data.mikujis,
              goshuin: data.goshuin,
            },
          });
        } catch (error) {
          console.error("Error loading history:", error);
          set({
            errors: {
              ...get().errors,
              storage: "履歴の読み込みに失敗しました",
            },
          });
        } finally {
          set({ loading: { ...get().loading, storage: false } });
        }
      },

      clearHistory: () => {
        const emptyHistory = {
          wishes: [],
          pledges: [],
          offerings: [],
          emas: [],
          mikujis: [],
          goshuin: [],
        };

        set({ history: emptyHistory });

        // ストレージも更新
        updateWishes([]);
        updatePledges([]);
        updateOfferings([]);
        updateEmas([]);
        updateMikujis([]);
        updateGoshuin([]);
      },

      // ローディング状態管理
      setLoading: (type, loading) => {
        set({
          loading: { ...get().loading, [type]: loading },
        });
      },

      // エラー管理
      setError: (type, error) => {
        set({
          errors: { ...get().errors, [type]: error },
        });
      },

      clearErrors: () => {
        set({
          errors: {
            ai: null,
            storage: null,
            audio: null,
          },
        });
      },

      // データ永続化
      saveToStorage: async () => {
        try {
          set({ loading: { ...get().loading, storage: true } });
          const { user, settings, history } = get();

          const data = {
            user,
            settings,
            wishes: history.wishes,
            pledges: history.pledges,
            offerings: history.offerings,
            emas: history.emas,
            mikujis: history.mikujis,
            goshuin: history.goshuin,
            version: "1.0.0",
          };

          setStorageData(data);
        } catch (error) {
          console.error("Error saving to storage:", error);
          set({
            errors: { ...get().errors, storage: "データの保存に失敗しました" },
          });
        } finally {
          set({ loading: { ...get().loading, storage: false } });
        }
      },

      loadFromStorage: async () => {
        try {
          set({ loading: { ...get().loading, storage: true } });
          const data = getStorageData();

          set({
            user: data.user,
            settings: data.settings,
            history: {
              wishes: data.wishes,
              pledges: data.pledges,
              offerings: data.offerings,
              emas: data.emas,
              mikujis: data.mikujis,
              goshuin: data.goshuin,
            },
          });
        } catch (error) {
          console.error("Error loading from storage:", error);
          set({
            errors: {
              ...get().errors,
              storage: "データの読み込みに失敗しました",
            },
          });
        } finally {
          set({ loading: { ...get().loading, storage: false } });
        }
      },

      // 初期化
      initialize: async () => {
        try {
          await get().loadFromStorage();
          get().incrementVisitCount();
        } catch (error) {
          console.error("Error initializing store:", error);
        }
      },
    }),
    {
      name: "shrine-store",
    }
  )
);
