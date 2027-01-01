import type { Metadata } from "next";
import { TempoSelectorDemo } from "../components/BpmSelector";

export const metadata: Metadata = {
  title: "Beat Sense | Tempo Selector",
  description: "Train your sense of tempo with a precise, interactive BPM dial.",
};

export default function Home() {
  return <TempoSelectorDemo />;
}
