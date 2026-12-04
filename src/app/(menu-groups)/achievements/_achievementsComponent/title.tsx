export default function Title() {
  return (
    <div className="flex items-center p-5 text-primary-dark dark:text-primary-light">
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="mx-6 h-10 w-10 md:h-12 md:w-12">
        <path d="M6 2h12v2h3v3a5 5 0 0 1-4.6 5A6 6 0 0 1 13 15.9V19h4v3H7v-3h4v-3.1A6 6 0 0 1 7.6 12 5 5 0 0 1 3 7V4h3V2Zm0 4H5v1a3 3 0 0 0 1.4 2.5A6 6 0 0 1 6 8V6Zm12 0v2c0 .5 0 1-.1 1.5A3 3 0 0 0 19 7V6h-1Z" />
      </svg>

      {/* Typed in, one pixel letter at a time */}
      <h1 className="animate-type-in whitespace-nowrap text-3xl font-bold uppercase tracking-widest">
        Achievements
      </h1>
    </div>
  );
}
