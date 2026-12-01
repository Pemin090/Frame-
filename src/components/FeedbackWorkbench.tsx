import React, { useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  MapPin,
  MessageSquarePlus,
  RotateCcw,
  Sparkles,
  Wrench,
} from 'lucide-react';
import {
  FeedbackPin,
  FeedbackSeverity,
  FidelityMode,
  HotspotConnection,
  ScreenNode,
} from '../types/prototype';
import { ScreenRenderer } from './ScreenRenderer';

interface FeedbackWorkbenchProps {
  screens: ScreenNode[];
  connections: HotspotConnection[];
  pins: FeedbackPin[];
  fidelity: FidelityMode;
  initialScreenId?: string | null;
  onAddPin: (pin: FeedbackPin) => void;
  onTogglePinStatus: (pinId: string) => void;
  onApplyRefinement: (pin: FeedbackPin) => void;
  onToggleScreenRefined: (screenId: string) => void;
  onGoToUserTest: () => void;
}

export const FeedbackWorkbench: React.FC<FeedbackWorkbenchProps> = ({
  screens,
  connections,
  pins,
  fidelity,
  initialScreenId,
  onAddPin,
  onTogglePinStatus,
  onApplyRefinement,
  onToggleScreenRefined,
  onGoToUserTest,
}) => {
  const [activeScreenId, setActiveScreenId] = useState<string>(
    initialScreenId || pins[0]?.screenId || screens[0]?.id || ''
  );
  const [selectedPinId, setSelectedPinId] = useState<string | null>(
    pins[0]?.id || null
  );
  const [placePinMode, setPlacePinMode] = useState<boolean>(false);
  const [pendingCoords, setPendingCoords] = useState<{
    xPercent: number;
    yPercent: number;
  } | null>(null);

  const [newComment, setNewComment] = useState<string>('');
  const [newAuthor, setNewAuthor] = useState<string>('Alex Rivera');
  const [newSeverity, setNewSeverity] = useState<FeedbackSeverity>('friction');
  const [statusFilter, setStatusFilter] = useState<'all' | 'open' | 'resolved'>('all');

  const activeScreen =
    screens.find((s) => s.id === activeScreenId) || screens[0];
  const screenPins = pins.filter((p) => p.screenId === activeScreen?.id);
  const filteredPins = pins.filter((p) =>
    statusFilter === 'all' ? true : p.status === statusFilter
  );

  const handlePlacePin = (xPercent: number, yPercent: number) => {
    setPendingCoords({ xPercent, yPercent });
    setPlacePinMode(false);
  };

  const handleSubmitPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingCoords || !newComment.trim() || !activeScreen) return;
    const created: FeedbackPin = {
      id: `pin-${Date.now()}`,
      screenId: activeScreen.id,
      xPercent: pendingCoords.xPercent,
      yPercent: pendingCoords.yPercent,
      author: newAuthor.trim() || 'Reviewer',
      role: 'Design Reviewer',
      comment: newComment.trim(),
      severity: newSeverity,
      status: 'open',
      createdAt: 'Just now',
    };
    onAddPin(created);
    setSelectedPinId(created.id);
    setPendingCoords(null);
    setNewComment('');
  };

  const openCount = pins.filter((p) => p.status === 'open').length;
  const resolvedCount = pins.filter((p) => p.status === 'resolved').length;

  return (
    <div className="flex-1 flex min-h-0 overflow-hidden bg-[#F6F7F9]">
      {/* Left: Interactive Pin Placement Stage */}
      <div className="w-[460px] shrink-0 border-r border-slate-200 bg-white flex flex-col">
        <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-display font-semibold text-slate-900">
              Screen Review & Pinning
            </h2>
            <p className="text-xs text-slate-500">
              Drop pins on UI friction points and preview refined layouts
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setPlacePinMode((v) => !v);
              setPendingCoords(null);
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              placePinMode
                ? 'bg-blue-600 text-white'
                : 'border border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
            }`}
          >
            <MessageSquarePlus className="w-3.5 h-3.5" />
            <span>{placePinMode ? 'Click Screen to Pin' : 'Add Pin'}</span>
          </button>
        </div>

        {/* Screen Picker Bar */}
        <div className="px-5 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2">
          <select
            value={activeScreen?.id}
            onChange={(e) => setActiveScreenId(e.target.value)}
            className="text-xs font-semibold text-slate-900 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 flex-1"
          >
            {screens.map((s) => {
              const count = pins.filter((p) => p.screenId === s.id).length;
              return (
                <option key={s.id} value={s.id}>
                  {s.title} ({count} pins)
                </option>
              );
            })}
          </select>

          {activeScreen && (
            <button
              type="button"
              onClick={() => onToggleScreenRefined(activeScreen.id)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                activeScreen.refinedApplied
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Wrench className="w-3.5 h-3.5" />
              <span>{activeScreen.refinedApplied ? 'Refined View' : 'Baseline View'}</span>
            </button>
          )}
        </div>

        {/* Device Frame with Pins */}
        <div className="flex-1 flex flex-col items-center justify-center p-4 bg-[#F1F3F6] overflow-y-auto">
          <div className="w-[270px] h-[495px] rounded-[32px] p-2 bg-slate-900 shadow-lg border border-slate-800 relative">
            <div className="w-full h-full rounded-[24px] overflow-hidden bg-white relative">
              {activeScreen && (
                <ScreenRenderer
                  screen={activeScreen}
                  fidelity={fidelity}
                  connections={connections.filter(
                    (c) => c.sourceScreenId === activeScreen.id
                  )}
                  feedbackPins={screenPins}
                  selectedPinId={selectedPinId}
                  allowPlacePin={placePinMode}
                  onPlacePin={handlePlacePin}
                  onSelectPin={(pinId) => setSelectedPinId(pinId)}
                />
              )}

              {pendingCoords && (
                <div
                  style={{
                    left: `${pendingCoords.xPercent}%`,
                    top: `${pendingCoords.yPercent}%`,
                  }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full rounded-bl-none bg-blue-600 border-2 border-white shadow-md flex items-center justify-center text-white z-40"
                >
                  <MapPin className="w-3 h-3" />
                </div>
              )}
            </div>
          </div>

          {activeScreen?.refinementSummary && (
            <div className="mt-3 w-[270px] text-[11px] text-slate-600 text-center">
              {activeScreen.refinedApplied
                ? `Refinement active: ${activeScreen.refinementSummary}`
                : 'Click "Baseline View" above or Apply Refinement on a pin to test improvements.'}
            </div>
          )}
        </div>
      </div>

      {/* Right: Feedback Queue & Design Refinement Log */}
      <div className="flex-1 p-6 overflow-y-auto">
        <div className="max-w-3xl mx-auto space-y-5">
          {/* Header & Filter Controls */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-display font-semibold text-slate-900">
                Feedback & Design Refinements
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {openCount} open · {resolvedCount} resolved across {screens.length} screens
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-200/70">
                {(['all', 'open', 'resolved'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setStatusFilter(tab)}
                    className={`px-3 py-1 rounded-md text-xs font-medium capitalize transition-colors ${
                      statusFilter === tab
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={onGoToUserTest}
                className="px-3.5 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 whitespace-nowrap shrink-0"
              >
                Re-test Prototype
              </button>
            </div>
          </div>

          {/* Pending New Pin Form */}
          {pendingCoords && (
            <form
              onSubmit={handleSubmitPin}
              className="p-4 rounded-xl bg-white border border-blue-300 shadow-sm space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-blue-700">
                  New Pin on {activeScreen?.title} · X:{pendingCoords.xPercent}% Y:
                  {pendingCoords.yPercent}%
                </span>
                <button
                  type="button"
                  onClick={() => setPendingCoords(null)}
                  className="text-xs text-slate-500 hover:text-slate-800"
                >
                  Cancel
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  value={newAuthor}
                  onChange={(e) => setNewAuthor(e.target.value)}
                  placeholder="Reviewer name"
                  className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs"
                />
                <select
                  value={newSeverity}
                  onChange={(e) => setNewSeverity(e.target.value as FeedbackSeverity)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs bg-white"
                >
                  <option value="blocker">Severity: Blocker</option>
                  <option value="friction">Severity: Friction</option>
                  <option value="polish">Severity: Polish</option>
                </select>
              </div>

              <textarea
                rows={2}
                required
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Describe the usability issue or proposed design change..."
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-blue-500"
              />

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-medium hover:bg-blue-700"
                >
                  Post Feedback Pin
                </button>
              </div>
            </form>
          )}

          {/* Feedback Cards List */}
          {filteredPins.length === 0 ? (
            <div className="p-8 rounded-xl bg-white border border-slate-200 text-center">
              <CheckCircle2 className="w-7 h-7 text-slate-300 mx-auto mb-2" />
              <div className="text-sm font-medium text-slate-800">
                No feedback pins in this filter
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Click "Add Pin" and tap anywhere on a screen to record a new design note.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredPins.map((pin, idx) => {
                const scr = screens.find((s) => s.id === pin.screenId);
                const isSelected = selectedPinId === pin.id;

                return (
                  <div
                    key={pin.id}
                    onClick={() => {
                      setActiveScreenId(pin.screenId);
                      setSelectedPinId(pin.id);
                    }}
                    className={`p-4 rounded-xl bg-white border transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-blue-500 shadow-xs'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <span className="font-mono font-bold text-slate-900">
                          #{idx + 1}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-slate-800">{pin.author}</span>
                        <span aria-hidden="true">·</span>
                        <span>{scr?.title}</span>
                        <span aria-hidden="true">·</span>
                        <span>{pin.createdAt}</span>
                      </div>

                      <div className="flex items-center gap-2 text-xs font-medium shrink-0">
                        {pin.status === 'resolved' ? (
                          <span className="inline-flex items-center gap-1 text-emerald-700">
                            <Check className="w-3.5 h-3.5" />
                            Resolved
                          </span>
                        ) : (
                          <span
                            className={`inline-flex items-center gap-1 ${
                              pin.severity === 'blocker'
                                ? 'text-rose-700'
                                : pin.severity === 'friction'
                                ? 'text-amber-700'
                                : 'text-blue-700'
                            }`}
                          >
                            <AlertTriangle className="w-3.5 h-3.5" />
                            <span className="capitalize">{pin.severity}</span>
                          </span>
                        )}
                      </div>
                    </div>

                    <p className="mt-2 text-sm text-slate-800 leading-relaxed">
                      {pin.comment}
                    </p>

                    <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-mono text-slate-400">
                        Pin X:{pin.xPercent}% Y:{pin.yPercent}%
                      </span>

                      <div className="flex items-center gap-2">
                        {pin.suggestedRefinement && pin.status === 'open' && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onApplyRefinement(pin);
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-medium hover:bg-blue-700 transition-colors"
                          >
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>{pin.suggestedRefinement.label}</span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onTogglePinStatus(pin.id);
                          }}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          {pin.status === 'open' ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                              <span>Mark Resolved</span>
                            </>
                          ) : (
                            <>
                              <RotateCcw className="w-3.5 h-3.5" />
                              <span>Reopen</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
