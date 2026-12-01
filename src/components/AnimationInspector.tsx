import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Play, Trash2 } from 'lucide-react';
import {
  EasingType,
  HotspotConnection,
  ScreenNode,
  TransitionType,
  TriggerType,
} from '../types/prototype';

interface AnimationInspectorProps {
  connection: HotspotConnection | null;
  screens: ScreenNode[];
  onUpdateConnection: (id: string, patch: Partial<HotspotConnection>) => void;
  onDeleteConnection: (id: string) => void;
  onSelectConnection?: (id: string) => void;
  allConnections: HotspotConnection[];
}

const TRANSITION_OPTIONS: { value: TransitionType; label: string }[] = [
  { value: 'smart-animate', label: 'Smart Animate' },
  { value: 'slide-left', label: 'Slide Left' },
  { value: 'slide-right', label: 'Slide Right' },
  { value: 'slide-up', label: 'Slide Up (Modal)' },
  { value: 'spring-push', label: 'Spring Push' },
  { value: 'dissolve', label: 'Dissolve' },
  { value: 'instant', label: 'Instant' },
];

const EASING_OPTIONS: { value: EasingType; label: string; bezier: string }[] = [
  { value: 'ease-out', label: 'Ease Out', bezier: 'cubic-bezier(0.16, 1, 0.3, 1)' },
  { value: 'spring', label: 'Spring', bezier: 'cubic-bezier(0.34, 1.56, 0.64, 1)' },
  { value: 'gentle', label: 'Gentle', bezier: 'cubic-bezier(0.4, 0, 0.2, 1)' },
  { value: 'linear', label: 'Linear', bezier: 'linear' },
];

export function getMotionTransition(easing: EasingType, durationMs: number) {
  const sec = Math.max(0.05, durationMs / 1000);
  if (easing === 'spring') {
    return { type: 'spring' as const, stiffness: 320, damping: 22, duration: sec };
  }
  if (easing === 'linear') {
    return { duration: sec, ease: 'linear' as const };
  }
  if (easing === 'gentle') {
    return { duration: sec, ease: [0.4, 0, 0.2, 1] as const };
  }
  return { duration: sec, ease: [0.16, 1, 0.3, 1] as const };
}

export function getScreenVariants(transition: TransitionType) {
  switch (transition) {
    case 'slide-left':
      return {
        initial: { x: '100%', opacity: 0.9 },
        animate: { x: 0, opacity: 1 },
        exit: { x: '-28%', opacity: 0.65 },
      };
    case 'slide-right':
      return {
        initial: { x: '-100%', opacity: 0.9 },
        animate: { x: 0, opacity: 1 },
        exit: { x: '28%', opacity: 0.65 },
      };
    case 'slide-up':
      return {
        initial: { y: '100%', opacity: 0.95 },
        animate: { y: 0, opacity: 1 },
        exit: { y: '12%', opacity: 0.7 },
      };
    case 'spring-push':
      return {
        initial: { x: '90%', scale: 0.94, opacity: 0 },
        animate: { x: 0, scale: 1, opacity: 1 },
        exit: { x: '-20%', scale: 0.96, opacity: 0.5 },
      };
    case 'smart-animate':
      return {
        initial: { scale: 0.96, opacity: 0.3 },
        animate: { scale: 1, opacity: 1 },
        exit: { scale: 1.02, opacity: 0 },
      };
    case 'dissolve':
      return {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
      };
    case 'instant':
    default:
      return {
        initial: { opacity: 1 },
        animate: { opacity: 1 },
        exit: { opacity: 1 },
      };
  }
}

export const AnimationInspector: React.FC<AnimationInspectorProps> = ({
  connection,
  screens,
  onUpdateConnection,
  onDeleteConnection,
  onSelectConnection,
  allConnections,
}) => {
  const [previewStep, setPreviewStep] = useState<'A' | 'B'>('A');

  if (!connection) {
    return (
      <div className="p-5 flex flex-col h-full justify-between">
        <div>
          <h3 className="text-sm font-display font-semibold text-slate-900">Interaction Inspector</h3>
          <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
            Select any blue flow connector or hotspot on a screen to configure triggers, Smart Animate curves, and navigation timing.
          </p>

          <div className="mt-5 pt-4 border-t border-slate-200">
            <div className="text-xs font-semibold text-slate-700 mb-2.5">
              Active Flow Connections ({allConnections.length})
            </div>
            <div className="space-y-1.5 max-h-[420px] overflow-y-auto pr-1">
              {allConnections.map((c) => {
                const src = screens.find((s) => s.id === c.sourceScreenId);
                const dst = screens.find((s) => s.id === c.targetScreenId);
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => onSelectConnection?.(c.id)}
                    className="w-full text-left px-3 py-2 rounded-lg border border-slate-200 bg-white hover:border-blue-400 hover:bg-blue-50/30 transition-colors"
                  >
                    <div className="text-xs font-medium text-slate-900 truncate">{c.elementLabel}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-1 truncate">
                      <span>{src?.title.replace(/^\d+\.\s*/, '')}</span>
                      <ArrowRight className="w-3 h-3 shrink-0 text-slate-400" />
                      <span>{dst?.title.replace(/^\d+\.\s*/, '')}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const sourceScreen = screens.find((s) => s.id === connection.sourceScreenId);
  const targetScreen = screens.find((s) => s.id === connection.targetScreenId);

  const curvePath = (() => {
    switch (connection.easing) {
      case 'linear':
        return 'M 8 72 L 192 12';
      case 'gentle':
        return 'M 8 72 C 70 72, 100 12, 192 12';
      case 'spring':
        return 'M 8 72 C 55 72, 85 -4, 130 8 C 155 15, 172 12, 192 12';
      case 'ease-out':
      default:
        return 'M 8 72 C 42 72, 68 12, 192 12';
    }
  })();

  const activeVariants = getScreenVariants(connection.transition);
  const activeTiming =
    connection.transition === 'instant'
      ? { duration: 0.01 }
      : getMotionTransition(connection.easing, connection.durationMs);

  return (
    <div className="p-4 flex flex-col gap-4 overflow-y-auto h-full">
      <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-200">
        <div className="min-w-0">
          <div className="text-[11px] font-medium text-slate-500">Selected Interaction</div>
          <h3 className="text-sm font-display font-semibold text-slate-900 truncate">
            {connection.elementLabel}
          </h3>
          <div className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-1 truncate">
            <span>{sourceScreen?.title.replace(/^\d+\.\s*/, '')}</span>
            <ArrowRight className="w-3 h-3 shrink-0" />
            <span className="font-medium text-slate-800">
              {targetScreen?.title.replace(/^\d+\.\s*/, '')}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onDeleteConnection(connection.id)}
          title="Delete hotspot connection"
          className="p-1.5 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* Trigger & Destination */}
      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <label className="block text-[11px] font-medium text-slate-600 mb-1">Trigger</label>
          <select
            value={connection.trigger}
            onChange={(e) =>
              onUpdateConnection(connection.id, { trigger: e.target.value as TriggerType })
            }
            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-900 focus:outline-none focus:border-blue-500"
          >
            <option value="tap">On Tap</option>
            <option value="drag">On Drag</option>
            <option value="delay">After Delay</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-medium text-slate-600 mb-1">Navigate To</label>
          <select
            value={connection.targetScreenId}
            onChange={(e) =>
              onUpdateConnection(connection.id, { targetScreenId: e.target.value })
            }
            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-900 focus:outline-none focus:border-blue-500"
          >
            {screens
              .filter((s) => s.id !== connection.sourceScreenId)
              .map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title}
                </option>
              ))}
          </select>
        </div>
      </div>

      {/* Transition Type & Easing */}
      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <label className="block text-[11px] font-medium text-slate-600 mb-1">Animation</label>
          <select
            value={connection.transition}
            onChange={(e) =>
              onUpdateConnection(connection.id, {
                transition: e.target.value as TransitionType,
              })
            }
            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-900 focus:outline-none focus:border-blue-500"
          >
            {TRANSITION_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-medium text-slate-600 mb-1">Curve</label>
          <select
            value={connection.easing}
            disabled={connection.transition === 'instant'}
            onChange={(e) =>
              onUpdateConnection(connection.id, { easing: e.target.value as EasingType })
            }
            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-900 disabled:opacity-50 focus:outline-none focus:border-blue-500"
          >
            {EASING_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Duration Slider */}
      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="text-[11px] font-medium text-slate-600">Duration</label>
          <span className="text-xs font-mono font-semibold text-slate-900">
            {connection.transition === 'instant' ? '0ms' : `${connection.durationMs}ms`}
          </span>
        </div>
        <input
          type="range"
          min={120}
          max={800}
          step={20}
          disabled={connection.transition === 'instant'}
          value={connection.durationMs}
          onChange={(e) =>
            onUpdateConnection(connection.id, { durationMs: Number(e.target.value) })
          }
          className="w-full accent-blue-600 cursor-pointer disabled:opacity-40"
        />
        <div className="flex justify-between text-[10px] font-mono text-slate-400 mt-0.5">
          <span>120ms · Snappy</span>
          <span>300ms · Standard</span>
          <span>800ms · Slow</span>
        </div>
      </div>

      {/* Motion Curve & Live Transition Preview */}
      <div className="p-3 rounded-xl border border-slate-200 bg-slate-50/80">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-semibold text-slate-700">Live Transition Preview</span>
          <button
            type="button"
            onClick={() => setPreviewStep((s) => (s === 'A' ? 'B' : 'A'))}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-900 text-white text-[11px] font-medium hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            <Play className="w-3 h-3" />
            <span>Preview</span>
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5 items-center">
          {/* SVG Curve Visualizer */}
          <div className="bg-white rounded-lg border border-slate-200 p-1.5">
            <svg viewBox="0 0 200 84" className="w-full h-16 overflow-visible">
              <line x1="8" y1="72" x2="192" y2="72" stroke="#E2E8F0" strokeWidth="1" />
              <line x1="8" y1="12" x2="192" y2="12" stroke="#E2E8F0" strokeWidth="1" strokeDasharray="3 3" />
              <path
                d={curvePath}
                fill="none"
                stroke="#2563EB"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <circle cx="8" cy="72" r="3" fill="#2563EB" />
              <circle cx="192" cy="12" r="3" fill="#2563EB" />
            </svg>
          </div>

          {/* Live Mini Stage */}
          <div className="relative h-[76px] rounded-lg border border-slate-200 bg-slate-200/70 overflow-hidden">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div
                key={previewStep}
                initial={activeVariants.initial}
                animate={activeVariants.animate}
                exit={activeVariants.exit}
                transition={activeTiming}
                className={`absolute inset-1 rounded-md border flex flex-col justify-between p-2 ${
                  previewStep === 'A'
                    ? 'bg-white border-slate-300 text-slate-800'
                    : 'bg-blue-600 border-blue-700 text-white'
                }`}
              >
                <span className="text-[10px] font-mono opacity-80">
                  {previewStep === 'A' ? 'FROM' : 'TO'}
                </span>
                <span className="text-[11px] font-semibold truncate">
                  {previewStep === 'A'
                    ? sourceScreen?.title.replace(/^\d+\.\s*/, '')
                    : targetScreen?.title.replace(/^\d+\.\s*/, '')}
                </span>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Figma & InVision Parity Reference */}
      <div className="pt-3 border-t border-slate-200 space-y-2">
        <div className="text-[11px] font-semibold text-slate-700">
          Figma & InVision Workflow Mapping
        </div>
        <div className="p-2.5 rounded-lg border border-slate-200 bg-white text-[11px] space-y-1.5">
          <div className="flex justify-between gap-2">
            <span className="font-medium text-slate-500">Figma</span>
            <span className="font-mono text-slate-800 text-right truncate">
              {connection.trigger === 'tap' ? 'On click' : connection.trigger === 'drag' ? 'On drag' : 'After delay'}{' '}
              · {TRANSITION_OPTIONS.find((t) => t.value === connection.transition)?.label}
            </span>
          </div>
          <div className="flex justify-between gap-2 pt-1.5 border-t border-slate-100">
            <span className="font-medium text-slate-500">InVision</span>
            <span className="font-mono text-slate-800 text-right truncate">
              Hotspot → Screen · {connection.durationMs}ms
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
