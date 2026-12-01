import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Eye, RotateCcw, X } from 'lucide-react';
import {
  FidelityMode,
  HotspotConnection,
  ScreenNode,
  TransitionType,
} from '../types/prototype';
import { ScreenRenderer } from './ScreenRenderer';
import { getMotionTransition, getScreenVariants } from './AnimationInspector';

interface DeviceSimulatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  projectName: string;
  screens: ScreenNode[];
  connections: HotspotConnection[];
  initialScreenId: string;
  fidelity: FidelityMode;
  onChangeFidelity: (mode: FidelityMode) => void;
}

export const DeviceSimulatorModal: React.FC<DeviceSimulatorModalProps> = ({
  isOpen,
  onClose,
  projectName,
  screens,
  connections,
  initialScreenId,
  fidelity,
  onChangeFidelity,
}) => {
  const [currentScreenId, setCurrentScreenId] = useState<string>(initialScreenId);
  const [history, setHistory] = useState<string[]>([initialScreenId]);
  const [flashHotspots, setFlashHotspots] = useState<boolean>(false);
  const [showHotspots, setShowHotspots] = useState<boolean>(false);
  const [activeTransition, setActiveTransition] = useState<{
    transition: TransitionType;
    easing: HotspotConnection['easing'];
    durationMs: number;
  }>({
    transition: 'smart-animate',
    easing: 'ease-out',
    durationMs: 300,
  });

  useEffect(() => {
    if (isOpen) {
      setCurrentScreenId(initialScreenId);
      setHistory([initialScreenId]);
    }
  }, [isOpen, initialScreenId]);

  if (!isOpen) return null;

  const currentScreen = screens.find((s) => s.id === currentScreenId) || screens[0];
  const currentConnections = connections.filter(
    (c) => c.sourceScreenId === currentScreen?.id
  );

  const handleTrigger = (conn: HotspotConnection) => {
    setActiveTransition({
      transition: conn.transition,
      easing: conn.easing,
      durationMs: conn.durationMs,
    });
    setCurrentScreenId(conn.targetScreenId);
    setHistory((h) => [...h, conn.targetScreenId]);
  };

  const handleMiss = () => {
    // Classic Figma/InVision behavior: briefly flash interactive hotspots when tapping dead areas
    setFlashHotspots(true);
    window.setTimeout(() => setFlashHotspots(false), 650);
  };

  const variants = getScreenVariants(activeTransition.transition);
  const timing =
    activeTransition.transition === 'instant'
      ? { duration: 0.01 }
      : getMotionTransition(activeTransition.easing, activeTransition.durationMs);

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-xs flex flex-col">
      {/* Presentation Top Bar */}
      <div className="px-6 py-3.5 border-b border-slate-800 flex items-center justify-between text-white">
        <div className="flex items-center gap-4 min-w-0">
          <span className="text-sm font-display font-semibold truncate">{projectName}</span>
          <span className="text-slate-600">·</span>
          <span className="text-xs text-slate-400 truncate">
            {currentScreen?.title} ({history.length} views)
          </span>
        </div>

        <div className="flex items-center gap-3">
          <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-900 border border-slate-700">
            <button
              type="button"
              onClick={() => onChangeFidelity('wireframe')}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                fidelity === 'wireframe' ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Wireframe
            </button>
            <button
              type="button"
              onClick={() => onChangeFidelity('prototype')}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                fidelity === 'prototype' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Prototype
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowHotspots((s) => !s)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
              showHotspots
                ? 'border-blue-500 bg-blue-600/20 text-blue-300'
                : 'border-slate-700 bg-slate-900 text-slate-300 hover:text-white'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Hotspot Hints</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setCurrentScreenId(initialScreenId);
              setHistory([initialScreenId]);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-900 text-xs font-medium text-slate-300 hover:text-white"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restart</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close presentation"
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Centered Device Stage */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 overflow-y-auto">
        <div className="w-[310px] h-[568px] rounded-[38px] p-2.5 bg-slate-900 border border-slate-700 shadow-2xl">
          <div className="w-full h-full rounded-[28px] overflow-hidden bg-white relative">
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
                    interactive
                    showHotspots={showHotspots}
                    flashHotspots={flashHotspots}
                    onHotspotTrigger={(conn) => handleTrigger(conn)}
                    onMissClick={handleMiss}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
        <p className="mt-4 text-xs text-slate-400">
          Click any interactive element to navigate · Tap empty space to flash available hotspots
        </p>
      </div>
    </div>
  );
};
