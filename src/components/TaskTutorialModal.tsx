import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Layers,
  Play,
  X,
} from 'lucide-react';
import { PRODUCT_IMAGES } from '../data/prototypeProjects';
import { StudioView } from '../types/prototype';

interface TaskTutorialModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPracticeStep: (targetView: StudioView) => void;
}

interface TutorialChapter {
  id: string;
  number: string;
  title: string;
  duration: string;
  summary: string;
  figmaWorkflow: string;
  inVisionWorkflow: string;
  checklist: string[];
  targetView: StudioView;
  actionLabel: string;
}

const CHAPTERS: TutorialChapter[] = [
  {
    id: 'wireframe-to-proto',
    number: '01',
    title: 'Convert Wireframes to Interactive Prototypes',
    duration: '02:15',
    summary:
      'Start with low-fidelity structural frames to validate user flow before polishing visuals. Link primary triggers—buttons, cards, and navigation bars—to destination artboards.',
    figmaWorkflow:
      'Switch to the Prototype tab (Shift+E), select a frame or button, and drag the blue circular node to the target screen.',
    inVisionWorkflow:
      'Enter Build Mode (B), click and drag a bounding box over any button or icon, and choose the destination screen in the popover.',
    checklist: [
      'Define one clear Starting Frame for the user journey',
      'Keep clickable hotspot targets at least 44×44px for touch ergonomics',
      'Always wire a back or close path so testers never hit a dead end',
    ],
    targetView: 'canvas',
    actionLabel: 'Open Prototype Canvas',
  },
  {
    id: 'animations-transitions',
    number: '02',
    title: 'Add Animations, Transitions & Navigation Flows',
    duration: '02:40',
    summary:
      'Motion communicates spatial hierarchy. Use directional slides for drill-in pages, slide-up sheets for drawers/modals, and Smart Animate for seamless state morphs.',
    figmaWorkflow:
      'Under Interaction details, pick Smart Animate or Move In, set easing to Ease Out or Spring, and tune duration between 220ms–350ms.',
    inVisionWorkflow:
      'Set the Hotspot Transition dropdown to Slide Left, Slide Up, or Dissolve and verify the transition speed in Preview Mode.',
    checklist: [
      'Keep micro-transitions snappy (220ms–320ms) to avoid perceived lag',
      'Match motion direction to mental model (Back = Slide Right, Modal = Slide Up)',
      'Reserve Spring curves for playful drawers or confirmation moments',
    ],
    targetView: 'animate',
    actionLabel: 'Tune Transitions',
  },
  {
    id: 'user-testing',
    number: '03',
    title: 'Conduct Quick User Testing on the Prototype',
    duration: '03:10',
    summary:
      'Give participants a realistic goal rather than step-by-step instructions. Watch where they hesitate or tap unwired regions—every misclick exposes unclear visual hierarchy.',
    figmaWorkflow:
      'Click Present (Option+Command+Enter), share the prototype link with "Show hotspot hints on click" disabled for unbiased testing.',
    inVisionWorkflow:
      'Share the LiveShare / Preview URL and observe participant navigation paths without guiding them verbally.',
    checklist: [
      'Write a scenario task with a clear start and end goal',
      'Disable hotspot flashing during real tests to capture genuine misclicks',
      'Measure both task completion time and unwired click coordinates',
    ],
    targetView: 'test',
    actionLabel: 'Run Usability Test',
  },
  {
    id: 'feedback-refine',
    number: '04',
    title: 'Gather Feedback & Refine Designs',
    duration: '02:20',
    summary:
      'Anchor stakeholder and tester observations directly onto the exact screen coordinates where friction occurred, prioritize blockers, apply layout fixes, and re-test to confirm.',
    figmaWorkflow:
      'Press C to enter Comment mode, click directly on the UI element, tag teammates, and resolve threads once the frame is updated.',
    inVisionWorkflow:
      'Switch to Comment Mode (C), drop a numbered pin on the screen, categorize feedback, and mark resolved after syncing new artboards.',
    checklist: [
      'Classify issues into Blocker, Friction, or Polish to prioritize fixes',
      'Pair every refinement with a follow-up test run to verify faster completion',
      'Resolve feedback pins only after verifying the updated interaction',
    ],
    targetView: 'feedback',
    actionLabel: 'Inspect Feedback Pins',
  },
];

export const TaskTutorialModal: React.FC<TaskTutorialModalProps> = ({
  isOpen,
  onClose,
  onPracticeStep,
}) => {
  const [activeIdx, setActiveIdx] = useState<number>(0);
  const [completedIds, setCompletedIds] = useState<Record<string, boolean>>({});
  const [coverError, setCoverError] = useState<boolean>(false);

  if (!isOpen) return null;

  const chapter = CHAPTERS[activeIdx];
  const completedCount = Object.values(completedIds).filter(Boolean).length;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-4xl max-h-[90vh] rounded-2xl bg-white border border-slate-200 shadow-2xl flex flex-col overflow-hidden">
        {/* Header Banner */}
        <div className="relative h-44 bg-slate-900 shrink-0 overflow-hidden">
          {!coverError ? (
            <img
              src={PRODUCT_IMAGES.tutorialCover}
              alt="UX wireframes and connected interactive flow diagrams"
              referrerPolicy="no-referrer"
              onError={() => setCoverError(true)}
              className="w-full h-full object-cover opacity-80"
            />
          ) : (
            <div className="w-full h-full bg-slate-900 flex items-center justify-center">
              <Layers className="w-10 h-10 text-slate-600" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/45 to-slate-950/20" />

          <button
            type="button"
            onClick={onClose}
            aria-label="Close tutorial"
            className="absolute top-4 right-4 p-2 rounded-lg bg-slate-950/60 text-white hover:bg-slate-900 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="absolute bottom-4 left-6 right-6 flex flex-wrap items-end justify-between gap-4 text-white">
            <div>
              <div className="text-xs text-slate-300 font-medium">
                Task Tutorial · {completedCount}/{CHAPTERS.length} chapters reviewed
              </div>
              <h2 className="text-xl font-display font-bold mt-0.5">
                Presenting & Testing Interactive Prototypes
              </h2>
            </div>
            <div className="text-xs font-mono text-slate-300">
              Total runtime: 10:25
            </div>
          </div>
        </div>

        {/* Body Split: Chapter Navigation + Active Lesson */}
        <div className="flex-1 flex flex-col md:flex-row min-h-0 overflow-hidden">
          {/* Chapter List */}
          <div className="w-full md:w-72 shrink-0 border-b md:border-b-0 md:border-r border-slate-200 bg-slate-50 p-3 overflow-y-auto space-y-1.5">
            {CHAPTERS.map((ch, idx) => {
              const isActive = idx === activeIdx;
              const isDone = completedIds[ch.id];
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  className={`w-full text-left p-3 rounded-xl border transition-colors ${
                    isActive
                      ? 'bg-white border-blue-500 shadow-xs'
                      : 'bg-transparent border-transparent hover:bg-white/70'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] font-mono text-slate-500">
                    <span>Chapter {ch.number}</span>
                    <span className="flex items-center gap-1">
                      {isDone && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                      {ch.duration}
                    </span>
                  </div>
                  <div className="text-xs font-semibold text-slate-900 mt-1 leading-snug">
                    {ch.title}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Chapter Detail */}
          <div className="flex-1 p-6 overflow-y-auto space-y-5">
            <div>
              <div className="text-xs font-mono text-blue-600 font-semibold">
                Chapter {chapter.number} · {chapter.duration}
              </div>
              <h3 className="text-lg font-display font-bold text-slate-900 mt-1">
                {chapter.title}
              </h3>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                {chapter.summary}
              </p>
            </div>

            {/* Figma vs InVision Side-by-Side */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70">
                <div className="text-xs font-display font-semibold text-slate-900 mb-1">
                  In Figma
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {chapter.figmaWorkflow}
                </p>
              </div>
              <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70">
                <div className="text-xs font-display font-semibold text-slate-900 mb-1">
                  In InVision
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {chapter.inVisionWorkflow}
                </p>
              </div>
            </div>

            {/* Practical Checklist */}
            <div>
              <div className="text-xs font-semibold text-slate-900 mb-2">
                Key Practice Takeaways
              </div>
              <ul className="space-y-2">
                {chapter.checklist.map((item, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2.5 text-xs text-slate-700 leading-relaxed"
                  >
                    <ChevronRight className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Footer Controls */}
            <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() =>
                  setCompletedIds((prev) => ({
                    ...prev,
                    [chapter.id]: !prev[chapter.id],
                  }))
                }
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-medium transition-colors ${
                  completedIds[chapter.id]
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>
                  {completedIds[chapter.id] ? 'Chapter Completed' : 'Mark Chapter Complete'}
                </span>
              </button>

              <div className="flex items-center gap-2">
                {activeIdx < CHAPTERS.length - 1 && (
                  <button
                    type="button"
                    onClick={() => {
                      setCompletedIds((prev) => ({ ...prev, [chapter.id]: true }));
                      setActiveIdx((i) => i + 1);
                    }}
                    className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-800 hover:bg-slate-50"
                  >
                    <span>Next Chapter</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setCompletedIds((prev) => ({ ...prev, [chapter.id]: true }));
                    onPracticeStep(chapter.targetView);
                    onClose();
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-medium hover:bg-blue-700 transition-colors"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>{chapter.actionLabel}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
