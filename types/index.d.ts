export type ProviderFamily =
  | "Gemini"
  | "GPT"
  | "Claude"
  | "DeepSeek"
  | "Qwen"
  | "GLM"
  | "MiniMax"
  | "Grok"
  | "其他模型";

export type EffortLevel = 0 | 1 | 2 | 3;
export type EffortLabel = "Low" | "Medium" | "High" | "XHigh";
export type EffortInput = EffortLevel | number | "low" | "medium" | "med" | "high" | "xhigh" | "extra" | "max";
export type ThemeMode = "light" | "dark" | "auto";
export type ResolvedTheme = "light" | "dark";

export interface CustomProviderMatcher {
  family: ProviderFamily;
  test: RegExp | ((name: string) => boolean);
}

export interface ResolveProviderOptions {
  strict?: boolean;
  customMatchers?: CustomProviderMatcher[];
}

export interface ProviderMeta {
  family: ProviderFamily;
  kind: string;
  accent: string;
  monochrome: boolean;
}

export interface IconEntry {
  color: string;
}

export type IconMap = Partial<Record<ProviderFamily, IconEntry>>;

export interface CreateRendererOptions {
  canvas: HTMLCanvasElement;
  family?: string;
  effort?: EffortInput;
  theme?: ThemeMode;
  speed?: number;
  iconUrl?: string;
  icons?: IconMap;
  host?: HTMLElement;
  reducedMotion?: boolean | null;
  pauseWhenHidden?: boolean;
  strict?: boolean;
  customMatchers?: CustomProviderMatcher[];
  ariaLabel?: string;
  onError?: (error: Error) => void;
}

export interface RendererState {
  family: ProviderFamily;
  modelName: string | undefined;
  kind: string;
  effort: EffortLevel;
  effortLabel: EffortLabel;
  theme: ThemeMode;
  resolvedTheme: ResolvedTheme;
  speed: number;
  paused: boolean;
  visible: boolean;
  reduced: boolean;
  accent: string;
  genericStyle: number | null;
  destroyed: boolean;
}

export interface SetModelOptions {
  iconUrl?: string;
}

export interface ModelMotionController {
  setEffort(value: EffortInput): void;
  setModel(name: string, options?: SetModelOptions): void;
  setTheme(value: ThemeMode): void;
  setSpeed(value: number): void;
  setReducedMotion(value: boolean | null): void;
  resize(): void;
  pause(): void;
  resume(): void;
  getState(): RendererState;
  destroy(): void;
}

export declare const providers: readonly ProviderFamily[];
export declare const EFFORT_LEVELS: readonly EffortLabel[];
export declare function resolveProvider(input: string, options?: ResolveProviderOptions): ProviderFamily;
export declare function getProviderMeta(
  input: string,
  theme?: ResolvedTheme,
  options?: ResolveProviderOptions & { genericStyle?: number }
): ProviderMeta;
export declare function getInstance(canvas: HTMLCanvasElement | null | undefined): ModelMotionController | null;
export declare function createRenderer(options: CreateRendererOptions): ModelMotionController;
export declare const LicyModelIcons: IconMap;

export interface LicyModelMotionApi {
  readonly providers: readonly ProviderFamily[];
  readonly EFFORT_LEVELS: readonly EffortLabel[];
  resolveProvider: typeof resolveProvider;
  getProviderMeta: typeof getProviderMeta;
  getInstance: typeof getInstance;
  createRenderer: typeof createRenderer;
}

declare const motionDefault: LicyModelMotionApi;
export default motionDefault;
