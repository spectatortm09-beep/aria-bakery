interface AriaBirdMarkProps {
  size?: number;
  className?: string;
}

/**
 * Узнаваемый значок птички на веточке по мотивам фасадной вывески «АРИЯ».
 */
export function AriaBirdMark({ size = 34, className = "" }: AriaBirdMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 56"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Веточка с двумя листочками */}
      <path
        d="M8 44 C19 42, 34 39, 55 34"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M17 42 C13 38, 12 34, 15 32 C18 33, 19 37, 17 42 Z"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <path
        d="M46 36 C49 32, 52 29, 56 28"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      {/* Силуэт птички */}
      <path
        d="M21 37 C17 31, 17 20, 24 13 C28 9, 34 10, 36 14 C37 16, 40 20, 46 28 L52 38 C46 42, 38 43, 33 41 C31 44, 27 46, 23 44 C26 42, 26 39, 21 37 Z"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Крыло */}
      <path
        d="M27 22 C33 21, 38 26, 40 34 C34 35, 29 33, 27 28 Z"
        fill="currentColor"
        opacity="0.18"
      />
      <path
        d="M27 22 C33 21, 38 26, 40 34 C34 35, 29 33, 27 28"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Глазик */}
      <circle cx="29" cy="17.5" r="2.2" fill="currentColor" />
    </svg>
  );
}
