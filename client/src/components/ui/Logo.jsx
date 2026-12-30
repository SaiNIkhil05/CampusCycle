export default function Logo({ size = 32, showWordmark = true, dark = false }) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={size}
        height={size}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect
          width="40"
          height="40"
          rx="12"
          fill={dark ? '#C8EF87' : '#145C45'}
        />
        {/* Upper circular exchange arc */}
        <path
          d="M12.5 18.5C13.3 13.9 17.2 10.5 22 10.5C25.5 10.5 28.5 12.4 30.1 15.2"
          stroke={dark ? '#145C45' : '#C8EF87'}
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <path
          d="M27.3 14.8L30.5 15.5L31.1 12.3"
          stroke={dark ? '#145C45' : '#C8EF87'}
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Lower circular exchange arc */}
        <path
          d="M27.5 21.5C26.7 26.1 22.8 29.5 18 29.5C14.5 29.5 11.5 27.6 9.9 24.8"
          stroke={dark ? '#0F4735' : '#FFFFFF'}
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <path
          d="M12.7 25.2L9.5 24.5L8.9 27.7"
          stroke={dark ? '#0F4735' : '#FFFFFF'}
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Center connectivity node */}
        <circle cx="20" cy="20" r="2.6" fill={dark ? '#145C45' : '#C8EF87'} />
      </svg>
      {showWordmark && (
        <span
          className={`font-display text-lg font-extrabold tracking-tight leading-none ${
            dark ? 'text-white' : 'text-[#17221D]'
          }`}
        >
          Campus<span className={dark ? 'text-[#C8EF87]' : 'text-[#145C45]'}>Cycle</span>
        </span>
      )}
    </div>
  );
}
