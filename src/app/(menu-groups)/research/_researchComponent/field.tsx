const fields = [
  { label: "Machine Learning", suit: "♣" },
  { label: "Data Science", suit: "♦" },
  { label: "Quantum Computing", suit: "♥" },
];

export default function Field() {
  return (
    <div className="m-2 p-2 text-primary-dark dark:text-primary-light md:m-4 md:p-4">
      <h2 className="m-2 mb-6 text-2xl font-bold uppercase tracking-widest">Field of Interests</h2>

      <ul className="m-2 flex flex-wrap gap-4">
        {fields.map((field) => (
          <li
            key={field.label}
            className="flex cursor-default items-center gap-3 rounded-full border-[3px] border-black bg-tertiary-green px-6 py-3 text-sm font-bold uppercase tracking-widest text-primary-dark shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-[translate,box-shadow] duration-150 hover:-translate-y-1 hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] md:text-base"
          >
            <span aria-hidden="true" className="text-black/60">
              {field.suit}
            </span>
            {field.label}
          </li>
        ))}
      </ul>
    </div>
  );
}
