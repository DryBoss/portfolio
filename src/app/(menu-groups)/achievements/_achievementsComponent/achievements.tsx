export default function AchievementsCard() {
  return (
    <div
      aria-hidden="true"
      className="animate-card-flip my-12 flex h-45 w-36 origin-center items-center justify-center rounded border-[3px] border-black bg-card-white p-3 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]"
    >
      <svg viewBox="0 0 24 24" className="h-25 w-25" fill="none" stroke="#020202" strokeMiterlimit="10" strokeWidth="1.91">
        <rect x="6.6" y="9.98" width="10.8" height="4.05" transform="translate(-4.97 12) rotate(-45)" />
        <circle cx="18.68" cy="5.32" r="3.82" />
        <circle cx="5.32" cy="18.68" r="3.82" />
        <path d="M12,9.14,9.14,12,6.27,9.14H4.36A2.87,2.87,0,0,1,1.5,6.27V4.36l.4.4A2.1,2.1,0,0,0,4.69,5a2,2,0,0,0,.15-3L4.36,1.5H6.27A2.87,2.87,0,0,1,9.14,4.36V6.27Z" />
        <path d="M19.64,14.86a2.87,2.87,0,0,1,2.86,2.87v1.91l-.4-.4A2.1,2.1,0,0,0,19.31,19a2,2,0,0,0-.15,3l.48.48H17.73a2.87,2.87,0,0,1-2.87-2.86V17.73L12,14.86,14.86,12l2.87,2.86Z" />
      </svg>
    </div>
  );
}
