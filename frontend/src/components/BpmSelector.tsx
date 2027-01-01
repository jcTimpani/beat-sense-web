"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent, PointerEvent } from "react";
import { clampBpm, integrateDial, shortestAngleDelta } from "../lib/bpm-dial";
import styles from "./BpmSelector.module.css";

export interface BpmSelectorProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
}

type Drag = {
  pointerId: number;
  lastAngle: number | null;
  lastTime: number;
  carry: number;
};

function angleAt(element: HTMLElement, x: number, y: number): number | null {
  const bounds = element.getBoundingClientRect();
  const dx = x - (bounds.left + bounds.width / 2);
  const dy = y - (bounds.top + bounds.height / 2);
  // Crossing the middle of the wheel shouldn't produce a large jump.
  if (Math.hypot(dx, dy) < bounds.width * 0.28) return null;
  return Math.atan2(dy, dx) * 180 / Math.PI;
}

export function BpmSelector({ value, onChange, min = 30, max = 300 }: BpmSelectorProps) {
  const dialRef = useRef<HTMLDivElement>(null);
  const current = useRef(value);
  const drag = useRef<Drag | null>(null);
  const wheelCarry = useRef(0);
  const cancelEntry = useRef(false);
  const [dragging, setDragging] = useState(false);
  const [entry, setEntry] = useState<string | null>(null);
  const helpId = useId();

  useEffect(() => {
    current.current = value;
  }, [value]);

  function change(next: number) {
    const clamped = clampBpm(next, min, max);
    if (clamped !== current.current) {
      current.current = clamped;
      onChange(clamped);
    }
  }

  // A non-passive listener is necessary to stop the page from scrolling
  // while a mouse wheel is being used over the dial.
  useEffect(() => {
    const element = dialRef.current;
    if (!element) return;
    function handleWheel(event: WheelEvent) {
      if (event.ctrlKey || event.metaKey || event.deltaY === 0) return;
      event.preventDefault();
      const scale = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 500 : 1;
      const next = integrateDial(current.current, wheelCarry.current,
        -event.deltaY * scale, 45, min, max);
      wheelCarry.current = next.carry;
      if (next.value !== current.current) {
        current.current = next.value;
        onChange(next.value);
      }
    }
    element.addEventListener("wheel", handleWheel, { passive: false });
    return () => element.removeEventListener("wheel", handleWheel);
  }, [min, max, onChange]);

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0 || drag.current) return;
    const angle = angleAt(event.currentTarget, event.clientX, event.clientY);
    if (angle === null) return;
    event.preventDefault();
    event.currentTarget.focus({ preventScroll: true });
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { pointerId: event.pointerId, lastAngle: angle,
      lastTime: event.timeStamp, carry: 0 };
    setDragging(true);
  }

  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    const active = drag.current;
    if (!active || active.pointerId !== event.pointerId) return;
    const angle = angleAt(event.currentTarget, event.clientX, event.clientY);
    if (angle !== null && active.lastAngle !== null) {
      const delta = shortestAngleDelta(active.lastAngle, angle);
      const elapsed = Math.max(16, event.timeStamp - active.lastTime);
      const speed = Math.abs(delta) / elapsed;
      const multiplier = speed > 1.2 ? 1.8 : speed > 0.6 ? 1.3 : 1;
      const next = integrateDial(current.current, active.carry,
        delta * multiplier, 5, min, max);
      active.carry = next.carry;
      change(next.value);
    } else {
      active.carry = 0;
    }
    active.lastAngle = angle;
    active.lastTime = event.timeStamp;
  }

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    if (drag.current?.pointerId !== event.pointerId) return;
    drag.current = null;
    setDragging(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }

  function handleKey(event: KeyboardEvent<HTMLDivElement>) {
    const step = event.shiftKey ? 5 : 1;
    let next: number;
    switch (event.key) {
      case "ArrowRight":
      case "ArrowUp": next = current.current + step; break;
      case "ArrowLeft":
      case "ArrowDown": next = current.current - step; break;
      case "PageUp": next = current.current + 10; break;
      case "PageDown": next = current.current - 10; break;
      case "Home": next = min; break;
      case "End": next = max; break;
      default: return;
    }
    event.preventDefault();
    change(next);
  }

  function finishEntry() {
    if (!cancelEntry.current && entry !== null && /^\d+$/.test(entry)) {
      change(Number(entry));
    }
    cancelEntry.current = false;
    setEntry(null);
  }

  return (
    <div className={styles.selector}>
      <div className={styles.dialFrame}>
        <div className={styles.index} aria-hidden="true" />
        <div
          ref={dialRef}
          className={`${styles.dial} ${dragging ? styles.dragging : ""}`}
          style={{ "--rotation": `${(value - min) * 5}deg` } as CSSProperties}
          role="slider"
          tabIndex={0}
          aria-label="Tempo"
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={value}
          aria-valuetext={`${value} beats per minute`}
          aria-describedby={helpId}
          onPointerDown={startDrag}
          onPointerMove={moveDrag}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onLostPointerCapture={endDrag}
          onKeyDown={handleKey}
        >
          <div className={styles.rotor} aria-hidden="true">
            <div className={styles.ticks} />
            <div className={styles.positionMarker} />
          </div>
          <div className={styles.innerPlate} aria-hidden="true" />
        </div>
        <div className={styles.readout}>
          <label className={styles.readoutLabel} htmlFor={`${helpId}-input`}>TEMPO</label>
          <input
            id={`${helpId}-input`}
            className={styles.bpmInput}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            aria-label="Enter tempo in beats per minute"
            value={entry ?? String(value)}
            onFocus={(event) => {
              cancelEntry.current = false;
              setEntry(String(value));
              event.currentTarget.select();
            }}
            onChange={(event) => {
              if (/^\d{0,6}$/.test(event.target.value)) setEntry(event.target.value);
            }}
            onBlur={finishEntry}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === "Escape") {
                event.preventDefault();
                cancelEntry.current = event.key === "Escape";
                event.currentTarget.blur();
              }
            }}
          />
          <span className={styles.unit}>BPM</span>
        </div>
      </div>
      <div className={styles.adjustments}>
        <button className={styles.step} type="button" aria-label="Decrease tempo by 1 BPM"
          disabled={value <= min} onClick={() => change(current.current - 1)}>−</button>
        <div className={styles.range}><span>{min}</span><span className={styles.rangeLine} /><span>{max}</span></div>
        <button className={styles.step} type="button" aria-label="Increase tempo by 1 BPM"
          disabled={value >= max} onClick={() => change(current.current + 1)}>+</button>
      </div>
      <p className={styles.help} id={helpId}>Drag to spin · scroll · arrow keys</p>
    </div>
  );
}

export function TempoSelectorDemo() {
  const [bpm, setBpm] = useState(120);
  return (
    <main className={styles.page}>
      <div className={styles.topbar}>
        <div className={styles.brand}>
          <span className={styles.brandMark} aria-hidden="true"><i /><i /><i /></span>
          <span>beat<span className={styles.brandAccent}>sense</span></span>
        </div>
        <span className={styles.topLabel}>Tempo selector</span>
      </div>
      <section className={styles.panel}>
        <div className={styles.heading}>
          <h1>Find your tempo.</h1>
          <p>Spin the dial to select a BPM.</p>
        </div>
        <BpmSelector value={bpm} onChange={setBpm} />
        <button className={styles.reset} type="button" onClick={() => setBpm(120)} disabled={bpm === 120}>
          Reset to 120 BPM
        </button>
      </section>
    </main>
  );
}
