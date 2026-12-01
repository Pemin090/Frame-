import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  CheckCircle2,
  MousePointerClick,
  Play,
  RotateCcw,
  Square,
  Timer,
} from 'lucide-react';
import {
  ClickEventRecord,
  FidelityMode,
  HotspotConnection,
  ScreenNode,
  TransitionType,
  UsabilitySessionResult,
  UsabilityTask,
} from '../types/prototype';
import { ScreenRenderer } from './ScreenRenderer';
import { getMotionTransition, getScreenVariants } from './AnimationInspector';

interface UserTestRunnerProps {
  screens: ScreenNode[];
  connections: HotspotConnection[];
  tasks: UsabilityTask[];
  sessions: UsabilitySessionResult[];
  fidelity: FidelityMode;
  onChangeFidelity: (mode: FidelityMode) => void;
  onRecordSession: (session: UsabilitySessionResult) => void;
  onJumpToFeedback: (screenId: string) => void;
}

export const UserTestRunner: React.FC<UserTestRunnerProps> = ({
  screens,
  connections,
  tasks,
  sessions,
  fidelity,
  onChangeFidelity,
  onRecordSession,
  onJumpToFeedback,
}) => {
  const [selectedTaskId, setSelectedTaskId] = useState<string>(tasks[0]?.id || '');
  const activeTask = tasks.find((t) => t.id === selectedTaskId) || tasks[0];

  const [participantLabel, setParticipantLabel] = useState<string>(
    `Participant P0${sessions.length + 1}`
  );
  const [isTesting, setIsTesting] = useState<boolean>(false);
  const [currentScreenId, setCurrentScreenId] = useState<string>(
    activeTask?.startScreenId || screens[0]?.id || ''
  );
  const [activeTransition, setActiveTransition] = useState<{
    transition: TransitionType;
    easing: HotspotConnection['easing'];
    durationMs: number;
  }>({
    transition: 'smart-animate',
    easing: 'ease-out',
    durationMs: 280,
  });

  const [elapsedMs, setElapsedMs] = useState<number>(0);
  const [screenPath, setScreenPath] = useState<string[]>([]);
  const [clicks, setClicks] = useState<ClickEventRecord[]>([]);
  const [misclicks, setMisclicks] = useState<number>(0);
  const [showHotspotHints, setShowHotspotHints] = useState<boolean>(false);
  const [inspectedSessionId, setInspectedSessionId] = useState<string | null>(
    sessions[0]?.id || null
  );
  const [inspectScreenId, setInspectScreenId] = useState<string | null>(null);

  const startTimeRef = useRef<number>(0);

  useEffect(() => {
    setParticipantLabel(`Participant P0${sessions.length + 1}`);
  }, [sessions.length]);

  useEffect(() => {
    if (!isTesting) return;
    const interval = window.setInterval(() => {
      setElapsedMs(Date.now() - startTimeRef.current);
    }, 100);
    return () => window.clearInterval(interval);
  }, [isTesting]);

  const startTestSession = () => {
    if (!activeTask) return;
    startTimeRef.current = Date.now();
    setElapsedMs(0);
    setCurrentScreenId(activeTask.startScreenId);
    setScreenPath([activeTask.startScreenId]);
    setClicks([]);
    setMisclicks(0);
    setInspectScreenId(null);
    setIsTesting(true);
  };

  const finishSession = (
    completed: boolean,
    finalPath: string[],
    finalClicks: ClickEventRecord[],
    finalMisclicks: number
  ) => {
    if (!activeTask) return;
    const totalMs = Math.max(400, Date.now() - startTimeRef.current);
    setIsTesting(false);
    setElapsedMs(totalMs);

    const newSession: UsabilitySessionResult = {
      id: `sess-${Date.now()}`,
      taskId: activeTask.id,
      taskTitle: activeTask.title,
      participantLabel: participantLabel.trim() || `Participant P0${sessions.length + 1}`,
      fidelity,
      completed,
      durationMs: totalMs,
      stepsTaken: Math.max(0, finalPath.length - 1),
      misclicks: finalMisclicks,
      screenPath: finalPath,
      clicks: finalClicks,
      timestamp: 'Just now',
    };
    onRecordSession(newSession);
    setInspectedSessionId(newSession.id);
  };

  const handleHotspotTrigger = (
    conn: HotspotConnection,
    clickPos: { xPercent: number; yPercent: number }
  ) => {
    const nowElapsed = isTesting ? Date.now() - startTimeRef.current : 0;
    const clickEntry: ClickEventRecord = {
      id: `clk-${Date.now()}-${Math.random()}`,
      screenId: currentScreenId,
      xPercent: clickPos.xPercent,
      yPercent: clickPos.yPercent,
      hitHotspot: true,
      hotspotLabel: conn.elementLabel,
      elapsedMs: nowElapsed,
    };

    setActiveTransition({
      transition: conn.transition,
      easing: conn.easing,
      durationMs: conn.durationMs,
    });
    setCurrentScreenId(conn.targetScreenId);

    if (isTesting) {
      const nextPath = [...screenPath, conn.targetScreenId];
      const nextClicks = [...clicks, clickEntry];
      setScreenPath(nextPath);
      setClicks(nextClicks);

      if (activeTask && conn.targetScreenId === activeTask.goalScreenId) {
        finishSession(true, nextPath, nextClicks, misclicks);
      }
    }
  };

  const handleMissClick = (clickPos: { xPercent: number; yPercent: number }) => {
    if (!isTesting) return;
    const nowElapsed = Date.now() - startTimeRef.current;
    const clickEntry: ClickEventRecord = {
      id: `clk-${Date.now()}-${Math.random()}`,
      screenId: currentScreenId,
      xPercent: clickPos.xPercent,
      yPercent: clickPos.yPercent,
      hitHotspot: false,
      elapsedMs: nowElapsed,
    };
    setClicks((prev) => [...prev, clickEntry]);
    setMisclicks((m) => m + 1);
  };

  const currentScreen =
    screens.find((s) => s.id === (inspectScreenId || currentScreenId)) || screens[0];
  const currentConnections = connections.filter(
    (c) => c.sourceScreenId === currentScreen?.id
  );

  const inspectedSession =
    sessions.find((s) => s.id === inspectedSessionId) || null;

  const displayedClickMarkers = isTesting
    ? clicks.filter((c) => c.screenId === currentScreen?.id)
    : inspectedSession
    ? inspectedSession.clicks.filter((c) => c.screenId === currentScreen?.id)
    : [];

  const variants = getScreenVariants(activeTransition.transition);
  const timing =
    activeTransition.transition === 'instant'
      ? { duration: 0.01 }
      : getMotionTransition(activeTransition.easing, activeTransition.durationMs);

  const avgDuration =
    sessions.length > 0
      ? (
          sessions.reduce((acc, s) => acc + s.durationMs, 0) /
          sessions.length /
          1000
        ).toFixed(1)
      : '0.0';
  const completionRate =
    sessions.length > 0
      ? Math.round(
          (sessions.filter((s) => s.completed).length / sessions.length) * 100
        )
      : 0;
  const totalMisclicks = sessions.reduce((acc, s) => acc + s.misclicks, 0);

  return (
    <div className="flex-1 flex min-h-0 overflow-hidden bg-[#F6F7F9]">
      {/* Left: Interactive Prototype Test Stage */}
      <div className="w-[460px] shrink-0 border-r border-slate-200 bg-white flex flex-col">
        <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-display font-semibold text-slate-900">
              Usability Test Simulator
            </h2>
            <p className="text-xs text-slate-500">
              Click through the task to record real timing & misclicks
            </p>
          </div>

          <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 border border-slate-200">
            <button
              type="button"
              onClick={() => onChangeFidelity('wireframe')}
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors ${
                fidelity === 'wireframe'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600'
              }`}
            >
              Wireframe
            </button>
            <button
              type="button"
              onClick={() => onChangeFidelity('prototype')}
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors ${
                fidelity === 'prototype'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600'
              }`}
            >
              Hi-Fi
            </button>
          </div>
        </div>

        {/* Task Prompt Card */}
        {activeTask && (
          <div className="px-5 py-3 bg-slate-50 border-b border-slate-200">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <select
                disabled={isTesting}
                value={activeTask.id}
                onChange={(e) => {
                  setSelectedTaskId(e.target.value);
                  const nextTask = tasks.find((t) => t.id === e.target.value);
                  if (nextTask) setCurrentScreenId(nextTask.startScreenId);
                }}
                className="text-xs font-semibold text-slate-900 bg-white border border-slate-200 rounded-md px-2 py-1 disabled:opacity-60"
              >
                {tasks.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))}
              </select>

              <div className="flex items-center gap-2 text-xs font-mono">
                <span className="inline-flex items-center gap-1 text-slate-700 font-semibold">
                  <Timer className="w-3.5 h-3.5 text-blue-600" />
                  {(elapsedMs / 1000).toFixed(1)}s
                </span>
                <span className="text-slate-300">|</span>
                <span className={misclicks > 0 ? 'text-rose-600 font-semibold' : 'text-slate-600'}>
                  {misclicks} misclicks
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">{activeTask.prompt}</p>

            <div className="mt-2.5 flex items-center gap-2">
              <input
                type="text"
                disabled={isTesting}
                value={participantLabel}
                onChange={(e) => setParticipantLabel(e.target.value)}
                placeholder="Participant ID"
                className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-800 disabled:opacity-60"
              />
              {!isTesting ? (
                <button
                  type="button"
                  onClick={startTestSession}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-medium hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>Start Test</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => finishSession(false, screenPath, clicks, misclicks)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-medium hover:bg-rose-700 transition-colors whitespace-nowrap shrink-0"
                >
                  <Square className="w-3 h-3" />
                  <span>End Early</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* Live Mobile Simulator Frame */}
        <div className="flex-1 flex flex-col items-center justify-center p-4 bg-[#F1F3F6] overflow-y-auto">
          <div className="w-[270px] h-[495px] rounded-[32px] p-2 bg-slate-900 shadow-lg border border-slate-800 relative">
            <div className="w-full h-full rounded-[24px] overflow-hidden bg-white relative">
              <AnimatePresence mode="popLayout" initial={false}>
                {currentScreen && (
                  <motion.div
                    key={currentScreen.id}
                    initial={variants.initial}
                    animate={variants.animate}
                    exit={variants.exit}
                    transition={timing}
                    className="w-full h-full"
                  >
                    <ScreenRenderer
                      screen={currentScreen}
                      fidelity={fidelity}
                      connections={currentConnections}
                      interactive={!inspectScreenId}
                      showHotspots={showHotspotHints}
                      clickMarkers={displayedClickMarkers}
                      onHotspotTrigger={handleHotspotTrigger}
                      onMissClick={handleMissClick}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between w-[270px] text-[11px]">
            <button
              type="button"
              onClick={() => {
                setInspectScreenId(null);
                setCurrentScreenId(activeTask?.startScreenId || screens[0]?.id || '');
              }}
              className="inline-flex items-center gap-1 text-slate-600 hover:text-slate-900 font-medium"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset Screen</span>
            </button>

            <button
              type="button"
              onClick={() => setShowHotspotHints((v) => !v)}
              className={`font-medium ${
                showHotspotHints ? 'text-blue-600' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {showHotspotHints ? 'Hide Hints' : 'Show Hints'}
            </button>
          </div>
        </div>
      </div>

      {/* Right: Usability Session Analytics & Click Map Review */}
      <div className="flex-1 p-6 overflow-y-auto">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Summary KPI Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-white border border-slate-200">
              <div className="text-xs text-slate-500">Task Completion Rate</div>
              <div className="mt-1 flex items-baseline justify-between">
                <span className="text-2xl font-mono font-bold text-slate-900">
                  {completionRate}%
                </span>
                <span className="text-xs text-slate-500 font-mono">
                  {sessions.filter((s) => s.completed).length}/{sessions.length} runs
                </span>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-white border border-slate-200">
              <div className="text-xs text-slate-500">Avg. Time to Goal</div>
              <div className="mt-1 flex items-baseline justify-between">
                <span className="text-2xl font-mono font-bold text-slate-900">
                  {avgDuration}s
                </span>
                <span className="text-xs text-slate-500">across tasks</span>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-white border border-slate-200">
              <div className="text-xs text-slate-500">Recorded Misclicks</div>
              <div className="mt-1 flex items-baseline justify-between">
                <span className="text-2xl font-mono font-bold text-slate-900">
                  {totalMisclicks}
                </span>
                <span className="text-xs text-slate-500">unwired taps</span>
              </div>
            </div>
          </div>

          {/* Recorded Sessions Table */}
          <div className="rounded-xl bg-white border border-slate-200 overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-display font-semibold text-slate-900">
                  Recorded Test Sessions
                </h3>
                <p className="text-xs text-slate-500">
                  Select any session to inspect its click map and screen flow path
                </p>
              </div>
              <span className="text-xs font-mono text-slate-500">
                {sessions.length} total
              </span>
            </div>

            {sessions.length === 0 ? (
              <div className="p-8 text-center">
                <MousePointerClick className="w-7 h-7 text-slate-300 mx-auto mb-2" />
                <div className="text-sm font-medium text-slate-800">
                  No usability sessions recorded yet
                </div>
                <p className="text-xs text-slate-500 mt-1 mb-4">
                  Click "Start Test" on the simulator to run your first timed walkthrough.
                </p>
                <button
                  type="button"
                  onClick={startTestSession}
                  className="px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-medium hover:bg-blue-700"
                >
                  Start First Usability Test
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-medium text-slate-500">
                      <th className="py-2.5 px-4">Participant</th>
                      <th className="py-2.5 px-4">Fidelity</th>
                      <th className="py-2.5 px-4">Outcome</th>
                      <th className="py-2.5 px-4 text-right">Duration</th>
                      <th className="py-2.5 px-4 text-right">Steps</th>
                      <th className="py-2.5 px-4 text-right">Misclicks</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {sessions.map((sess) => {
                      const isSelected = inspectedSession?.id === sess.id;
                      return (
                        <tr
                          key={sess.id}
                          onClick={() => {
                            setInspectedSessionId(sess.id);
                            setInspectScreenId(null);
                          }}
                          className={`cursor-pointer transition-colors ${
                            isSelected ? 'bg-blue-50/60' : 'hover:bg-slate-50'
                          }`}
                        >
                          <td className="py-2.5 px-4">
                            <div className="font-medium text-slate-900">
                              {sess.participantLabel}
                            </div>
                            <div className="text-[11px] text-slate-500">{sess.taskTitle}</div>
                          </td>
                          <td className="py-2.5 px-4 text-slate-600 capitalize">
                            {sess.fidelity}
                          </td>
                          <td className="py-2.5 px-4">
                            {sess.completed ? (
                              <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Completed
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-amber-700 font-medium">
                                <AlertCircle className="w-3.5 h-3.5" />
                                Dropped Off
                              </span>
                            )}
                          </td>
                          <td className="py-2.5 px-4 text-right font-mono text-slate-900">
                            {(sess.durationMs / 1000).toFixed(1)}s
                          </td>
                          <td className="py-2.5 px-4 text-right font-mono text-slate-700">
                            {sess.stepsTaken}
                          </td>
                          <td className="py-2.5 px-4 text-right font-mono font-semibold text-slate-900">
                            <span className={sess.misclicks > 0 ? 'text-rose-600' : 'text-emerald-700'}>
                              {sess.misclicks}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Click Map & Path Inspector for Selected Session */}
          {inspectedSession && (
            <div className="rounded-xl bg-white border border-slate-200 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200">
                <div>
                  <h3 className="text-sm font-display font-semibold text-slate-900">
                    Click Path & Heatmap Breakdown · {inspectedSession.participantLabel}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Click any step below to preview its green hit markers and red misclick markers on the device
                  </p>
                </div>
                {inspectedSession.misclicks > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      const missScreen =
                        inspectedSession.clicks.find((c) => !c.hitHotspot)?.screenId ||
                        inspectedSession.screenPath[0];
                      onJumpToFeedback(missScreen);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 whitespace-nowrap shrink-0"
                  >
                    Log Feedback on Friction Screen
                  </button>
                )}
              </div>

              {/* Screen Path Breadcrumbs */}
              <div className="flex flex-wrap items-center gap-2">
                {inspectedSession.screenPath.map((sId, idx) => {
                  const scr = screens.find((s) => s.id === sId);
                  const missesOnScreen = inspectedSession.clicks.filter(
                    (c) => c.screenId === sId && !c.hitHotspot
                  ).length;
                  const activeInspect =
                    (inspectScreenId || currentScreenId) === sId;

                  return (
                    <React.Fragment key={`${sId}-${idx}`}>
                      <button
                        type="button"
                        onClick={() => setInspectScreenId(sId)}
                        className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                          activeInspect
                            ? 'border-blue-600 bg-blue-50 text-blue-800'
                            : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        <span>{scr?.title || sId}</span>
                        {missesOnScreen > 0 && (
                          <span className="ml-1.5 font-mono text-rose-600">
                            ({missesOnScreen} miss)
                          </span>
                        )}
                      </button>
                      {idx < inspectedSession.screenPath.length - 1 && (
                        <span className="text-slate-400 text-xs">/</span>
                      )}
                    </React.Fragment>
                  );
                })}
              </div>

              {/* Click Log Event Table */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pt-1">
                {inspectedSession.clicks.map((clk, idx) => {
                  const scr = screens.find((s) => s.id === clk.screenId);
                  return (
                    <div
                      key={clk.id}
                      onClick={() => setInspectScreenId(clk.screenId)}
                      className="px-3 py-2 rounded-lg border border-slate-200 bg-slate-50/70 flex items-center justify-between text-xs cursor-pointer hover:border-slate-300"
                    >
                      <div className="min-w-0">
                        <div className="font-medium text-slate-900 truncate">
                          #{idx + 1} · {clk.hitHotspot ? clk.hotspotLabel : 'Unwired Area (Misclick)'}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {scr?.title} · X:{clk.xPercent}% Y:{clk.yPercent}%
                        </div>
                      </div>
                      <span
                        className={`font-mono text-[11px] font-semibold shrink-0 ml-2 ${
                          clk.hitHotspot ? 'text-emerald-700' : 'text-rose-600'
                        }`}
                      >
                        {(clk.elapsedMs / 1000).toFixed(1)}s
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
