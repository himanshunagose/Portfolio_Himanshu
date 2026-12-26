import type { ReactNode } from "react";

export const Phone = ({ children }: { children: ReactNode }) => (
  <div className="phone"><div className="phone-screen">{children}</div></div>
);
