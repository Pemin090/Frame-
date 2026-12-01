import React, { useRef, useState } from 'react';
import {
  Eye,
  EyeOff,
  Link2,
  Maximize2,
  Minimize2,
  Play,
  Plus,
  Sparkles,
  X,
} from 'lucide-react';
import {
  FidelityMode,
  HotspotConnection,
  ScreenNode,
  TransitionType,
} from '../types/prototype';
import { ScreenRenderer } from './ScreenRenderer';
import { AnimationInspector } from './AnimationInspector';

interface PrototypeCanvasProps {
  screens: ScreenNode[];
  connections: HotspotConnection[];
  fidelity: FidelityMode;
  onChangeFidelity: (mode: FidelityMode) => void;
  selectedConnectionId: string | null;
  onSelectConnection: (id: string | null) => void;
  onUpdateConnection: (id: string, patch: Partial<HotspotConnection>) => void;
  onDeleteConnection: (id: string) => void;
  onAddConnection: (conn: HotspotConnection) => void;
  onMoveScreen: (screenId: string, x: number, y: number) => void;
  onOpenPresent: (startScreenId?: string) => void;
  modeFocus: 'canvas' | 'animate';
}

const SCREEN_W = 240;
const SCREEN_H = 440;

export const PrototypeCanvas: React.FC<PrototypeCanvasProps> = ({
  screens,
  connections,
  fidelity,
  onChangeFidelity,
  selectedConnectionId,
  onSelectConnection,
  onUpdateConnection,
  onDeleteConnection,
  onAddConnection,
  onMoveScreen,
  onOpenPresent,
  modeFocus,
}) => {
  const [showHotspots, setShowHotspots] = useState<boolean>(true);
  const [zoom, setZoom] = useState<number>(1);
  const [draggingScreen, setDraggingScreen] = useState<{
    id: string;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);

  const [wireModalOpen, setWireModalOpen] = useState<boolean>(false);
  const [newWireSource, setNewWireSource] = useState<string>(screens[0]?.id || '');
  const [newWireTarget, setNewWireTarget] = useState<string>(screens[1]?.id || '');
  const [newWireLabel, setNewWireLabel] = useState<string>('Custom Tap Hotspot');
  const [newWireZone, setNewWireZone] = useState<'top' | 'middle' | 'bottom'>('middle');
  const [newWireTransition, setNewWireTransition] = useState<TransitionType>('smart-animate');

  const canvasRef = useRef<HTMLDivElement | null>(null);

  const selectedConnection =
    connections.find((c) => c.id === selectedConnectionId) || null;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingScreen) return;
    const dx = (e.clientX - draggingScreen.startX) / zoom;
    const dy = (e.clientY - draggingScreen.startY) / zoom;
    onMoveScreen(
      draggingScreen.id,
      Math.max(20, Math.round(draggingScreen.origX + dx)),
      Math.max(30, Math.round(draggingScreen.origY + dy))
    );
  };

  const handlePointerUp = () => {
    setDraggingScreen(null);
  };

  const handleCreateWire = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWireSource || !newWireTarget || newWireSource === newWireTarget) return;

    const rectByZone = {
      top: { x: 8, y: 14, w: 84, h: 14 },
      middle: { x: 8, y: 44, w: 84, h: 18 },
      bottom: { x: 8, y: 80, w: 84, h: 11 },
    };

    const created: HotspotConnection = {
      id: `conn-${Date.now()}`,
      sourceScreenId: newWireSource,
      elementId: `custom-${Date.now()}`,
      elementLabel: newWireLabel.trim() || 'Interactive Hotspot',
      rect: rectByZone[newWireZone],
      targetScreenId: newWireTarget,
      trigger: 'tap',
      transition: newWireTransition,
      easing: 'ease-out',
      durationMs: 300,
    };
    onAddConnection(created);
    onSelectConnection(created.id);
    setShowHotspots(true);
    setWireModalOpen(false);
  };

  // Compute SVG canvas bounds
  const maxRight = Math.max(...screens.map((s) => s.x + SCREEN_W + 140), 1660);
  const maxBottom = Math.max(...screens.map((s) => s.y + SCREEN_H + 120), 700);

  return (
    <div className="flex flex-1 min-h-0 overflow-hidden bg-[#F6F7F9]">
      {/* Left/Center Canvas Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Workspace Sub-Toolbar */}
        <div className="px-5 py-2.5 bg-white border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            {/* Wireframe <-> Interactive Prototype Fidelity Switch */}
            <div
              role="group"
              aria-label="Design Fidelity"
              className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 border border-slate-200/80"
            >
              <button
                type="button"
                onClick={() => onChangeFidelity('wireframe')}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  fidelity === 'wireframe'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Wireframe
              </button>
              <button
                type="button"
                onClick={() => onChangeFidelity('prototype')}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  fidelity === 'prototype'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Interactive Prototype
              </button>
            </div>

            <span className="hidden xl:inline text-xs text-slate-500">
              {modeFocus === 'animate'
                ? 'Click any flow connector noodle to customize Smart Animate curves & timing'
                : 'Drag screen headers to organize layout · Toggle Wireframe to compare fidelity'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowHotspots((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                showHotspots
                  ? 'border-blue-200 bg-blue-50 text-blue-700'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {showHotspots ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              <span>Hotspots</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setNewWireSource(screens[0]?.id || '');
                setNewWireTarget(screens[1]?.id || screens[0]?.id || '');
                setWireModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5 text-blue-600" />
              <span>Wire Hotspot</span>
            </button>

            <div className="inline-flex items-center rounded-lg border border-slate-200 bg-white">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.7, Number((z - 0.15).toFixed(2))))}
                aria-label="Zoom out"
                className="p-1.5 text-slate-600 hover:text-slate-900"
              >
                <Minimize2 className="w-3.5 h-3.5" />
              </button>
              <span className="px-2 text-[11px] font-mono text-slate-700 border-x border-slate-200">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(1.15, Number((z + 0.15).toFixed(2))))}
                aria-label="Zoom in"
                className="p-1.5 text-slate-600 hover:text-slate-900"
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Interactive Dot-Grid Canvas */}
        <div
          ref={canvasRef}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          className="relative flex-1 overflow-auto canvas-dot-grid"
        >
          <div
            style={{
              width: maxRight * zoom,
              height: maxBottom * zoom,
            }}
            className="relative"
          >
            <div
              style={{
                width: maxRight,
                height: maxBottom,
                transform: `scale(${zoom})`,
                transformOrigin: 'top left',
              }}
              className="relative"
            >
              {/* SVG Bezier Flow Noodle Connectors */}
              <svg
                width={maxRight}
                height={maxBottom}
                className="absolute inset-0 pointer-events-none z-10"
              >
                <defs>
                  <marker
                    id="arrow-default"
                    viewBox="0 0 10 10"
                    refX="7"
                    refY="5"
                    markerWidth="6"
                    markerHeight="6"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#64748B" />
                  </marker>
                  <marker
                    id="arrow-selected"
                    viewBox="0 0 10 10"
                    refX="7"
                    refY="5"
                    markerWidth="6.5"
                    markerHeight="6.5"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#2563EB" />
                  </marker>
                </defs>

                {connections.map((conn) => {
                  const src = screens.find((s) => s.id === conn.sourceScreenId);
                  const dst = screens.find((s) => s.id === conn.targetScreenId);
                  if (!src || !dst) return null;

                  const isSelected = selectedConnectionId === conn.id;
                  const srcCenterX = src.x + (conn.rect.x / 100) * SCREEN_W + ((conn.rect.w / 100) * SCREEN_W);
                  const srcCenterY = src.y + 32 + (conn.rect.y / 100) * (SCREEN_H - 32) + ((conn.rect.h / 100) * (SCREEN_H - 32)) / 2;

                  const goingBack = dst.x < src.x;
                  const startX = goingBack ? src.x + (conn.rect.x / 100) * SCREEN_W : srcCenterX;
                  const startY = srcCenterY;
                  const endX = goingBack ? dst.x + SCREEN_W + 4 : dst.x - 4;
                  const endY = dst.y + 180;

                  const curveOffset = Math.max(60, Math.abs(endX - startX) * 0.45);
                  const cp1X = goingBack ? startX - curveOffset : startX + curveOffset;
                  const cp2X = goingBack ? endX + curveOffset : endX - curveOffset;
                  const cp1Y = goingBack ? startY + 60 : startY;
                  const cp2Y = goingBack ? endY + 60 : endY;

                  const d = `M ${startX} ${startY} C ${cp1X} ${cp1Y}, ${cp2X} ${cp2Y}, ${endX} ${endY}`;
                  const midX = (startX + endX) / 2;
                  const midY = (startY + endY) / 2 + (goingBack ? 45 : 0);

                  return (
                    <g
                      key={conn.id}
                      className="pointer-events-auto cursor-pointer"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectConnection(conn.id);
                      }}
                    >
                      {/* Wide transparent hit area */}
                      <path d={d} fill="none" stroke="transparent" strokeWidth="16" />
                      <path
                        d={d}
                        fill="none"
                        stroke={isSelected ? '#2563EB' : '#64748B'}
                        strokeWidth={isSelected ? 2.5 : 1.75}
                        strokeDasharray={conn.transition === 'dissolve' ? '5 4' : undefined}
                        markerEnd={isSelected ? 'url(#arrow-selected)' : 'url(#arrow-default)'}
                        className="transition-colors"
                      />
                      <circle
                        cx={startX}
                        cy={startY}
                        r={isSelected ? 5 : 4}
                        fill={isSelected ? '#2563EB' : '#FFFFFF'}
                        stroke={isSelected ? '#FFFFFF' : '#2563EB'}
                        strokeWidth="2"
                      />
                      {isSelected && (
                        <g transform={`translate(${midX}, ${midY})`}>
                          <rect
                            x="-58"
                            y="-12"
                            width="116"
                            height="22"
                            rx="6"
                            fill="#0F172A"
                          />
                          <text
                            x="0"
                            y="3"
                            textAnchor="middle"
                            fill="#FFFFFF"
                            fontSize="10"
                            fontFamily="JetBrains Mono, monospace"
                          >
                            {conn.transition} · {conn.durationMs}ms
                          </text>
                        </g>
                      )}
                    </g>
                  );
                })}
              </svg>

              {/* Screen Artboards */}
              {screens.map((screen) => {
                const screenConns = connections.filter((c) => c.sourceScreenId === screen.id);
                return (
                  <div
                    key={screen.id}
                    style={{ left: screen.x, top: screen.y, width: SCREEN_W }}
                    className="absolute z-20"
                  >
                    {/* Artboard Header (Draggable) */}
                    <div
                      onPointerDown={(e) => {
                        e.stopPropagation();
                        setDraggingScreen({
                          id: screen.id,
                          startX: e.clientX,
                          startY: e.clientY,
                          origX: screen.x,
                          origY: screen.y,
                        });
                      }}
                      className="flex items-center justify-between mb-1.5 px-1 cursor-grab active:cursor-grabbing select-none"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          {screen.isStart && (
                            <span className="text-[10px] font-mono font-semibold text-blue-600">
                              START ·
                            </span>
                          )}
                          <span className="text-xs font-display font-semibold text-slate-900 truncate">
                            {screen.title}
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        title={`Present from ${screen.title}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenPresent(screen.id);
                        }}
                        className="p-1 rounded text-slate-400 hover:text-blue-600 hover:bg-white transition-colors"
                      >
                        <Play className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Artboard Frame */}
                    <div
                      style={{ height: SCREEN_H }}
                      className={`rounded-[24px] p-1.5 border transition-shadow bg-white ${
                        fidelity === 'wireframe'
                          ? 'border-slate-300 shadow-xs'
                          : 'border-slate-300/90 shadow-md'
                      }`}
                    >
                      <ScreenRenderer
                        screen={screen}
                        fidelity={fidelity}
                        connections={screenConns}
                        showHotspots={showHotspots}
                        selectedConnectionId={selectedConnectionId}
                        onSelectHotspot={(connId) => onSelectConnection(connId)}
                      />
                    </div>

                    {/* Screen Footer Status */}
                    <div className="mt-1.5 px-1 flex items-center justify-between text-[11px] text-slate-500">
                      <span className="truncate">{screen.subtitle}</span>
                      <span className="font-mono shrink-0">{screenConns.length} wires</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Right Inspector Drawer */}
      <aside className="w-[320px] shrink-0 bg-white border-l border-slate-200 flex flex-col">
        <AnimationInspector
          connection={selectedConnection}
          screens={screens}
          allConnections={connections}
          onUpdateConnection={onUpdateConnection}
          onDeleteConnection={onDeleteConnection}
          onSelectConnection={(id) => onSelectConnection(id)}
        />
      </aside>

      {/* Add New Hotspot Wire Modal */}
      {wireModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-xl bg-white border border-slate-200 shadow-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Link2 className="w-4 h-4 text-blue-600" />
                <h3 className="text-sm font-display font-semibold text-slate-900">
                  Create Prototype Hotspot Wire
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setWireModalOpen(false)}
                className="p-1 rounded-md text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateWire} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Hotspot Label
                </label>
                <input
                  type="text"
                  required
                  value={newWireLabel}
                  onChange={(e) => setNewWireLabel(e.target.value)}
                  placeholder="e.g., Quick Checkout Shortcut"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Source Screen
                  </label>
                  <select
                    value={newWireSource}
                    onChange={(e) => setNewWireSource(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-lg border border-slate-200 text-xs bg-white"
                  >
                    {screens.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Target Screen
                  </label>
                  <select
                    value={newWireTarget}
                    onChange={(e) => setNewWireTarget(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-lg border border-slate-200 text-xs bg-white"
                  >
                    {screens.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Hotspot Region
                  </label>
                  <select
                    value={newWireZone}
                    onChange={(e) => setNewWireZone(e.target.value as 'top' | 'middle' | 'bottom')}
                    className="w-full px-2.5 py-2 rounded-lg border border-slate-200 text-xs bg-white"
                  >
                    <option value="top">Top Header Area</option>
                    <option value="middle">Center Content Area</option>
                    <option value="bottom">Bottom Action Dock</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Transition
                  </label>
                  <select
                    value={newWireTransition}
                    onChange={(e) => setNewWireTransition(e.target.value as TransitionType)}
                    className="w-full px-2.5 py-2 rounded-lg border border-slate-200 text-xs bg-white"
                  >
                    <option value="smart-animate">Smart Animate</option>
                    <option value="slide-left">Slide Left</option>
                    <option value="slide-up">Slide Up</option>
                    <option value="dissolve">Dissolve</option>
                    <option value="spring-push">Spring Push</option>
                  </select>
                </div>
              </div>

              {newWireSource === newWireTarget && (
                <p className="text-xs text-rose-600">
                  Source and target screens must be different.
                </p>
              )}

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setWireModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={newWireSource === newWireTarget}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-medium hover:bg-blue-700 disabled:opacity-40"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Add Flow Wire</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
