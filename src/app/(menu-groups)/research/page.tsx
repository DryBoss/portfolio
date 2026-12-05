import PageTitle from "@/app/_appComponents/PageTitle";
import { FlaskIcon } from "@/app/_appComponents/icons";
import { sectionTitle } from "@/app/_appComponents/ui";
import Field from "./_researchComponent/field";
import Publications from "./_researchComponent/publications";

export default function ResearchPage() {
  return (
    <>
      <PageTitle
        title="Research"
        suit="♥"
        icon={<FlaskIcon className="h-full w-full" />}
        lead="Research spanning machine learning, data science and quantum computing. The fields I study, and the papers that come out of them."
      />

      <section aria-labelledby="interests" className="mb-20">
        <h2 id="interests" className={`${sectionTitle} mb-10`}>
          Research interests
        </h2>
        <Field />
      </section>

      <section aria-labelledby="publications">
        <h2 id="publications" className={`${sectionTitle} mb-8`}>
          Publications
        </h2>
        <Publications />
      </section>
    </>
  );
}
