export type StudioView = 'canvas' | 'animate' | 'test' | 'feedback';

export type FidelityMode = 'wireframe' | 'prototype';

export type TriggerType = 'tap' | 'drag' | 'delay';

export type TransitionType =
  | 'smart-animate'
  | 'slide-left'
  | 'slide-right'
  | 'slide-up'
  | 'dissolve'
  | 'spring-push'
  | 'instant';

export type EasingType = 'ease-out' | 'spring' | 'gentle' | 'linear';

export type FeedbackSeverity = 'blocker' | 'friction' | 'polish';

export interface HotspotRect {
  x: number; // percentage 0-100
  y: number; // percentage 0-100
  w: number; // percentage 0-100
  h: number; // percentage 0-100
}

export interface HotspotConnection {
  id: string;
  sourceScreenId: string;
  elementId: string;
  elementLabel: string;
  rect: HotspotRect;
  targetScreenId: string;
  trigger: TriggerType;
  delayMs?: number;
  transition: TransitionType;
  easing: EasingType;
  durationMs: number;
}

export interface ScreenNode {
  id: string;
  title: string;
  subtitle: string;
  templateType:
    | 'store-catalog'
    | 'store-detail'
    | 'store-cart'
    | 'store-checkout'
    | 'store-confirmed'
    | 'bank-overview'
    | 'bank-send'
    | 'bank-confirm'
    | 'bank-sent'
    | 'bank-cards';
  x: number;
  y: number;
  isStart?: boolean;
  refinedApplied?: boolean;
  refinementSummary?: string;
}

export interface FeedbackPin {
  id: string;
  screenId: string;
  xPercent: number;
  yPercent: number;
  author: string;
  role: string;
  comment: string;
  severity: FeedbackSeverity;
  status: 'open' | 'resolved';
  createdAt: string;
  linkedConnectionId?: string;
  suggestedRefinement?: {
    label: string;
    actionType: 'apply-screen-refinement' | 'speed-up-transition';
    targetId: string;
  };
}

export interface ClickEventRecord {
  id: string;
  screenId: string;
  xPercent: number;
  yPercent: number;
  hitHotspot: boolean;
  hotspotLabel?: string;
  elapsedMs: number;
}

export interface UsabilityTask {
  id: string;
  title: string;
  prompt: string;
  startScreenId: string;
  goalScreenId: string;
  optimalSteps: number;
}

export interface UsabilitySessionResult {
  id: string;
  taskId: string;
  taskTitle: string;
  participantLabel: string;
  fidelity: FidelityMode;
  completed: boolean;
  durationMs: number;
  stepsTaken: number;
  misclicks: number;
  screenPath: string[];
  clicks: ClickEventRecord[];
  timestamp: string;
}

export interface PrototypeProject {
  id: string;
  name: string;
  domain: string;
  platform: 'iOS 375×740';
  screens: ScreenNode[];
  connections: HotspotConnection[];
  feedbackPins: FeedbackPin[];
  tasks: UsabilityTask[];
  sessions: UsabilitySessionResult[];
}
