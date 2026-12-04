import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Web development and machine learning projects built by Taiham (DryBoss). Browse by category, or dive into any project for details, tech stack, and links.",
  alternates: { canonical: "/projects" },
};

export default function ProjectsLayout({
  children,
  modal,
}: Readonly<{
  children: React.ReactNode;
  modal: React.ReactNode;
}>) {
  return (
    <>
      {children}
      {modal}
    </>
  );
}
