import React, { useEffect, useState } from 'react';
import { Play, RotateCcw } from 'lucide-react';
import { INITIAL_PROJECTS } from './data/prototypeProjects';
import {
  FeedbackPin,
  FidelityMode,
  HotspotConnection,
  PrototypeProject,
  StudioView,
  UsabilitySessionResult,
} from './types/prototype';
import { PrototypeCanvas } from './components/PrototypeCanvas';
import { UserTestRunner } from './components/UserTestRunner';
import { FeedbackWorkbench } from './components/FeedbackWorkbench';
import { DeviceSimulatorModal } from './components/DeviceSimulatorModal';
import { TaskTutorialModal } from './components/TaskTutorialModal';

const STORAGE_KEY = 'frameflow_projects_v1';

export default function App() {
  const [projects, setProjects] = useState<PrototypeProject[]>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return INITIAL_PROJECTS;
  });

  const [activeProjectId, setActiveProjectId] = useState<string>(
    projects[0]?.id || 'vesper-store'
  );
  const [activeView, setActiveView] = useState<StudioView>('canvas');
  const [fidelity, setFidelity] = useState<FidelityMode>('prototype');
  const [selectedConnectionId, setSelectedConnectionId] = useState<string | null>(
    projects[0]?.connections[0]?.id || null
  );
  const [feedbackInitialScreenId, setFeedbackInitialScreenId] = useState<string | null>(
    null
  );
  const [presentModalOpen, setPresentModalOpen] = useState<boolean>(false);
  const [presentStartScreenId, setPresentStartScreenId] = useState<string>('');
  const [tutorialOpen, setTutorialOpen] = useState<boolean>(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
    } catch {
      // ignore quota errors
    }
  }, [projects]);

  const activeProject =
    projects.find((p) => p.id === activeProjectId) || projects[0];

  const updateActiveProject = (
    updater: (project: PrototypeProject) => PrototypeProject
  ) => {
    setProjects((prev) =>
      prev.map((p) => (p.id === activeProject.id ? updater(p) : p))
    );
  };

  const handleSelectProject = (projectId: string) => {
    setActiveProjectId(projectId);
    const nextProj = projects.find((p) => p.id === projectId);
    setSelectedConnectionId(nextProj?.connections[0]?.id || null);
    setFeedbackInitialScreenId(null);
  };

  const handleUpdateConnection = (
    id: string,
    patch: Partial<HotspotConnection>
  ) => {
    updateActiveProject((proj) => ({
      ...proj,
      connections: proj.connections.map((c) =>
        c.id === id ? { ...c, ...patch } : c
      ),
    }));
  };

  const handleDeleteConnection = (id: string) => {
    updateActiveProject((proj) => ({
      ...proj,
      connections: proj.connections.filter((c) => c.id !== id),
    }));
    if (selectedConnectionId === id) {
      setSelectedConnectionId(null);
    }
  };

  const handleAddConnection = (conn: HotspotConnection) => {
    updateActiveProject((proj) => ({
      ...proj,
      connections: [...proj.connections, conn],
    }));
  };

  const handleMoveScreen = (screenId: string, x: number, y: number) => {
    updateActiveProject((proj) => ({
      ...proj,
      screens: proj.screens.map((s) =>
        s.id === screenId ? { ...s, x, y } : s
      ),
    }));
  };

  const handleRecordSession = (session: UsabilitySessionResult) => {
    updateActiveProject((proj) => ({
      ...proj,
      sessions: [session, ...proj.sessions],
    }));
  };

  const handleAddPin = (pin: FeedbackPin) => {
    updateActiveProject((proj) => ({
      ...proj,
      feedbackPins: [pin, ...proj.feedbackPins],
    }));
  };

  const handleTogglePinStatus = (pinId: string) => {
    updateActiveProject((proj) => ({
      ...proj,
      feedbackPins: proj.feedbackPins.map((pin) =>
        pin.id === pinId
          ? { ...pin, status: pin.status === 'open' ? 'resolved' : 'open' }
          : pin
      ),
    }));
  };

  const handleApplyRefinement = (pin: FeedbackPin) => {
    if (!pin.suggestedRefinement) return;
    const { actionType, targetId } = pin.suggestedRefinement;

    updateActiveProject((proj) => ({
      ...proj,
      screens:
        actionType === 'apply-screen-refinement'
          ? proj.screens.map((s) =>
              s.id === targetId ? { ...s, refinedApplied: true } : s
            )
          : proj.screens,
      connections:
        actionType === 'speed-up-transition'
          ? proj.connections.map((c) =>
              c.id === targetId ? { ...c, durationMs: 260 } : c
            )
          : proj.connections,
      feedbackPins: proj.feedbackPins.map((p) =>
        p.id === pin.id ? { ...p, status: 'resolved' } : p
      ),
    }));
  };

  const handleToggleScreenRefined = (screenId: string) => {
    updateActiveProject((proj) => ({
      ...proj,
      screens: proj.screens.map((s) =>
        s.id === screenId ? { ...s, refinedApplied: !s.refinedApplied } : s
      ),
    }));
  };

  const handleResetDemo = () => {
    setProjects(INITIAL_PROJECTS);
    setActiveProjectId(INITIAL_PROJECTS[0].id);
    setSelectedConnectionId(INITIAL_PROJECTS[0].connections[0].id);
    window.localStorage.removeItem(STORAGE_KEY);
  };

  const openPresent = (startScreenId?: string) => {
    const startId =
      startScreenId ||
      activeProject.screens.find((s) => s.isStart)?.id ||
      activeProject.screens[0]?.id ||
      '';
    setPresentStartScreenId(startId);
    setPresentModalOpen(true);
  };

  const openPinsCount = activeProject.feedbackPins.filter(
    (p) => p.status === 'open'
  ).length;

  return (
    <div className="h-screen flex flex-col bg-[#F6F7F9] text-slate-900 overflow-hidden">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="h-14 px-6 bg-white border-b border-slate-200 flex items-center justify-between gap-8 shrink-0">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            setActiveView('canvas');
          }}
          className="text-lg font-display font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
        >
          FrameFlow
        </a>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav
          aria-label="Workspace Sections"
          className="flex items-center gap-6 overflow-x-auto"
        >
          {(
            [
              { id: 'canvas', label: 'Canvas' },
              { id: 'animate', label: 'Animate' },
              { id: 'test', label: 'User Test' },
              { id: 'feedback', label: 'Feedback' },
            ] as const
          ).map((item) => {
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveView(item.id)}
                className={`py-4 text-sm font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'border-blue-600 text-slate-900'
                    : 'border-transparent text-slate-500 hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setTutorialOpen(true)}
            className="py-4 text-sm font-medium border-b-2 border-transparent text-slate-500 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
          >
            Watch Tutorial
          </button>
        </nav>

        {/* Zone 3: 1 Primary CTA */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={() => openPresent()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Present Prototype</span>
          </button>
        </div>
      </header>

      {/* Contextual Project Strip (Below Top Bar) */}
      <div className="px-6 py-2 bg-[#F8FAFC] border-b border-slate-200 flex flex-wrap items-center justify-between gap-4 shrink-0 text-xs">
        <div className="flex items-center gap-3 min-w-0">
          <label htmlFor="project-select" className="text-slate-500 font-medium shrink-0">
            Prototype:
          </label>
          <select
            id="project-select"
            value={activeProject.id}
            onChange={(e) => handleSelectProject(e.target.value)}
            className="font-display font-semibold text-slate-900 bg-white border border-slate-200 rounded-md px-2.5 py-1 text-xs focus:outline-none focus:border-blue-500"
          >
            {projects.map((proj) => (
              <option key={proj.id} value={proj.id}>
                {proj.name}
              </option>
            ))}
          </select>

          <div className="hidden md:flex items-center gap-2 text-slate-500 truncate">
            <span>{activeProject.domain}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">{activeProject.screens.length} screens</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">{activeProject.connections.length} flows</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">{openPinsCount} open pins</span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleResetDemo}
          className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Reset Workspace</span>
        </button>
      </div>

      {/* Main Active Studio View */}
      <main className="flex-1 flex min-h-0 overflow-hidden">
        {(activeView === 'canvas' || activeView === 'animate') && (
          <PrototypeCanvas
            screens={activeProject.screens}
            connections={activeProject.connections}
            fidelity={fidelity}
            onChangeFidelity={setFidelity}
            selectedConnectionId={selectedConnectionId}
            onSelectConnection={setSelectedConnectionId}
            onUpdateConnection={handleUpdateConnection}
            onDeleteConnection={handleDeleteConnection}
            onAddConnection={handleAddConnection}
            onMoveScreen={handleMoveScreen}
            onOpenPresent={(startId) => openPresent(startId)}
            modeFocus={activeView}
          />
        )}

        {activeView === 'test' && (
          <UserTestRunner
            screens={activeProject.screens}
            connections={activeProject.connections}
            tasks={activeProject.tasks}
            sessions={activeProject.sessions}
            fidelity={fidelity}
            onChangeFidelity={setFidelity}
            onRecordSession={handleRecordSession}
            onJumpToFeedback={(screenId) => {
              setFeedbackInitialScreenId(screenId);
              setActiveView('feedback');
            }}
          />
        )}

        {activeView === 'feedback' && (
          <FeedbackWorkbench
            screens={activeProject.screens}
            connections={activeProject.connections}
            pins={activeProject.feedbackPins}
            fidelity={fidelity}
            initialScreenId={feedbackInitialScreenId}
            onAddPin={handleAddPin}
            onTogglePinStatus={handleTogglePinStatus}
            onApplyRefinement={handleApplyRefinement}
            onToggleScreenRefined={handleToggleScreenRefined}
            onGoToUserTest={() => setActiveView('test')}
          />
        )}
      </main>

      {/* Full-Screen Clickable Prototype Presentation Modal */}
      <DeviceSimulatorModal
        isOpen={presentModalOpen}
        onClose={() => setPresentModalOpen(false)}
        projectName={activeProject.name}
        screens={activeProject.screens}
        connections={activeProject.connections}
        initialScreenId={
          presentStartScreenId ||
          activeProject.screens.find((s) => s.isStart)?.id ||
          activeProject.screens[0]?.id ||
          ''
        }
        fidelity={fidelity}
        onChangeFidelity={setFidelity}
      />

      {/* Interactive Task Tutorial Modal */}
      <TaskTutorialModal
        isOpen={tutorialOpen}
        onClose={() => setTutorialOpen(false)}
        onPracticeStep={(targetView) => setActiveView(targetView)}
      />
    </div>
  );
}
