import PageShell from "@/app/_appComponents/PageShell";
import Title from "./_researchComponent/title";
import Publications from "./_researchComponent/publications";
import Field from "./_researchComponent/field";

export default function ResearchPage() {
  return (
    <PageShell crumbs={[{ label: "Research" }]} backdrop="research">
      {/* Header seal: hard shadow & slight tilt */}
      <div className="mb-16 inline-block -rotate-1 transition-transform duration-300 ease-out hover:rotate-0">
        <div className="border-4 border-black bg-primary-light p-4 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] dark:border-white dark:bg-primary-dark dark:shadow-[8px_8px_0px_0px_rgba(255,255,255,0.2)]">
          <Title />
        </div>
      </div>

      {/* Fields: a "tarot card" container */}
      <section className="my-12 transition-[rotate,scale] duration-300 hover:-rotate-1 hover:scale-[1.01]">
        <div className="relative rounded-sm border-2 border-black bg-primary-light p-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:border-white dark:bg-primary-dark dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,0.1)] md:p-8">
          <div aria-hidden="true" className="absolute left-2 top-2 h-4 w-4 border-l-2 border-t-2 border-black opacity-40 dark:border-white" />
          <div aria-hidden="true" className="absolute bottom-2 right-2 h-4 w-4 border-b-2 border-r-2 border-black opacity-40 dark:border-white" />
          <Field />
        </div>
      </section>

      {/* Publications: the "collection" */}
      <section aria-labelledby="publications" className="mb-12">
        <div className="mb-8 flex items-center gap-4">
          <h2
            id="publications"
            className="border-2 border-black px-2 py-1 text-xs font-bold uppercase tracking-widest shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] dark:border-white dark:shadow-[3px_3px_0px_0px_rgba(255,255,255,0.2)]"
          >
            Publications
          </h2>
          <div className="h-px flex-grow bg-black/20 dark:bg-white/20" />
        </div>

        <div className="transition-[rotate] duration-300 hover:rotate-1">
          <div className="rounded-xl border-2 border-dashed border-black/20 bg-black/[0.03] p-6 dark:border-white/20 dark:bg-white/[0.03]">
            <Publications />
          </div>
        </div>
      </section>
    </PageShell>
  );
}
