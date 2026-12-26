/** The routing idea behind the EdTech demo. It mirrors the Dart shown on the page. */
export type Lesson = "quiz" | "lesson" | "assignment";
export type AppState = "open" | "background" | "closed";

export interface Payload {
  type: string;
  id: string;
}

export const messages: Record<Lesson, { title: string; body: string; id: string }> = {
  quiz: { title: "Quiz", body: "Your new quiz is ready", id: "42" },
  lesson: { title: "Lesson", body: "Continue where you stopped", id: "17" },
  assignment: { title: "Assignment", body: "An assignment is due", id: "8" },
};

export function routeFor({ type, id }: Payload) {
  return Object.hasOwn(messages, type) ? `/${type}/${id}` : "/home";
}

const receive: Record<AppState, { why: string; code: string }> = {
  open: {
    why: "The app is on screen, so it shows the banner itself and keeps the data for the tap.",
    code: `FirebaseMessaging.onMessage.listen((m) {
  showLocalNotification(
    m, payload: jsonEncode(m.data));
});`,
  },
  background: {
    why: "The app is still in memory. The tap wakes it up and hands over the data.",
    code: `FirebaseMessaging.onMessageOpenedApp
    .listen((m) => openFrom(m.data));`,
  },
  closed: {
    why: "The app has to start first, then ask which message opened it.",
    code: `final m = await FirebaseMessaging.instance
    .getInitialMessage();
if (m != null) openFrom(m.data);`,
  },
};

export interface Step {
  title: string;
  why: string;
  code: string;
}

export function stepsFor(kind: Lesson, state: AppState): Step[] {
  const { id, body } = messages[kind];
  const route = routeFor({ type: kind, id });
  return [
    { title: "The message arrives", why: "It carries text for people and data for the app.", code: `{
  "notification": {
    "title": "${body}"
  },
  "data": { "type": "${kind}", "id": "${id}" }
}` },
    { title: "The app picks it up", ...receive[state] },
    { title: "The data becomes a route", why: `Here that gives ${route}. Unknown types go home instead of crashing.`, code: `String routeFor(Map<String, dynamic> d) =>
  switch (d['type']) {
    'quiz' || 'lesson' || 'assignment'
      => '/\${d['type']}/\${d['id']}',
    _ => '/home',
  };` },
    { title: "The right screen opens", why: "If the session has expired, sign in first and then continue to the same screen.", code: `if (!session.isValid) {
  return goToLogin(returnTo: route);
}
navigator.pushNamed(route);` },
  ];
}
