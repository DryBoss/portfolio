import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Research",
  description:
    "Research interests and publications from Taiham (DryBoss), spanning machine learning, data science, and quantum computing.",
  alternates: { canonical: "/research" },
};

export default function ResearchLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
