"use client";

import { ModalError } from "../../_projectsComponent/projectModal";

/** Keeps a failure inside the modal instead of replacing the whole deck. */
export default function ProjectModalError({ error, retry }: { error: unknown; retry: () => void }) {
  return <ModalError error={error} retry={retry} />;
}
