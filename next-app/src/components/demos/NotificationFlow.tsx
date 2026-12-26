"use client";

import { useState } from "react";
import { messages, routeFor, stepsFor, type AppState, type Lesson } from "@/lib/notification";
import { Phone } from "../Phone";
import { useTown } from "../TownState";

const kinds = Object.keys(messages) as Lesson[];
const states: { id: AppState; label: string }[] = [
  { id: "open", label: "Open" },
  { id: "background", label: "In background" },
  { id: "closed", label: "Closed" },
];

interface StepProps {
  step: number;
  setStep: (s: number) => void;
}

/** On the map, a letter travels to the campus with each step. */
export function NotificationFlowOnMap() {
  const { letterStep, setLetterStep } = useTown();
  return <NotificationFlow step={letterStep} setStep={setLetterStep} />;
}

export function NotificationFlowAlone() {
  const [step, setStep] = useState(0);
  return <NotificationFlow step={step} setStep={setStep} />;
}

function NotificationFlow({ step, setStep }: StepProps) {
  const [kind, setKind] = useState<Lesson>("quiz");
  const [state, setState] = useState<AppState>("background");
  const steps = stepsFor(kind, state);
  const { title, why, code } = steps[step];
  const last = step === steps.length - 1;

  return (
    <div className="demo flow">
      <div className="flow-ctl">
        <p id="flow-state">The app is</p>
        <div className="seg-ctl" role="group" aria-labelledby="flow-state">
          {states.map((s) => <button key={s.id} type="button" aria-pressed={s.id === state} onClick={() => setState(s.id)}>{s.label}</button>)}
        </div>
      </div>
      <div className="flow-step">
        <div aria-live="polite">
          <p className="flow-n">Step {step + 1} of {steps.length}</p>
          <p className="flow-t">{title}</p>
          <p>{why}</p>
        </div>
        <pre tabIndex={0} role="region" aria-label="Code for this step"><code>{code}</code></pre>
        <div className="tb">
          <button type="button" disabled={!step} onClick={() => setStep(step - 1)}>Back</button>
          <button type="button" className="b" onClick={() => setStep(last ? 0 : step + 1)}>{last ? "Start again" : "Next step"}</button>
        </div>
      </div>
      <Phone>
        <Screen step={step} last={last} kind={kind} onTap={(k) => { setKind(k); setStep(1); }} />
      </Phone>
      <p className="demo-note">Simplified example written for this page. It is not client code.</p>
    </div>
  );
}

/** What the phone shows at each step. */
function Screen({ step, last, kind, onTap }: { step: number; last: boolean; kind: Lesson; onTap: (k: Lesson) => void }) {
  const route = routeFor({ type: kind, id: messages[kind].id });
  if (step === 0)
    return (
      <div className="lock">
        <p className="lock-h">Tap a notification</p>
        {kinds.map((k) => (
          <button key={k} type="button" className="notif" onClick={() => onTap(k)}><b>{messages[k].title}</b><span>{messages[k].body}</span></button>
        ))}
      </div>
    );
  if (last) return <div className="opened"><p className="route">{route}</p><p className="opened-t">{messages[kind].title}</p><Landing kind={kind} /></div>;
  return <div className="opening"><i /><p>{step === 1 ? "Reading the message" : `Going to ${route}`}</p></div>;
}

function Landing({ kind }: { kind: Lesson }) {
  const [answer, setAnswer] = useState<string | null>(null);
  if (kind === "lesson")
    return <><div className="vid"><span>Lesson video</span><div><u /></div></div><p><b>Resumed at 12:40</b></p><p>Playback starts where the student stopped.</p></>;
  if (kind === "assignment")
    return <><p><b>Due tomorrow</b></p><ul className="bl"><li>Read the brief</li><li>Attach your file</li><li>Submit</li></ul></>;
  return (
    <div className="quiz">
      <p><b>Which planet is closest to the Sun?</b></p>
      {["Venus", "Mercury"].map((o) => <button key={o} type="button" aria-pressed={answer === o} onClick={() => setAnswer(o)}>{o}</button>)}
      <p role="status">{answer && (answer === "Mercury" ? "Correct. Progress saved." : "Not quite. Try the other one.")}</p>
    </div>
  );
}
