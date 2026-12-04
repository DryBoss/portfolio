import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Achievements",
  description:
    "Milestones of Taiham (DryBoss) in web development, machine learning, quantum computing, and open source.",
  // Placeholder until the section is filled in: keep it out of search results.
  robots: { index: false, follow: true },
};

export default function AchievementsLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
