import type { FC } from "react";
import type { AppDatabase } from "../../data/db";
import type { Snapshot } from "../../data/snapshot";
import type { Rng } from "../../domain/types";
import type { Session } from "./session";

export type RandomScreenProps = {
  db: AppDatabase;
  snapshot: Snapshot;
  session: Session;
  onSession: (update: (session: Session) => Session) => void;
  rng: Rng;
  now: () => number;
};

export const RandomScreen: FC<RandomScreenProps> = () => (
  <div className="home">
    <h1>วันนี้กินอะไรดี</h1>
  </div>
);
