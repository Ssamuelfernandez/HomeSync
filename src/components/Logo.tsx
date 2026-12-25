/** Marca de HomeSync: una casa con el círculo de sincronización dentro. */
export function Logo({ size = 28, className = '' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 512 512" aria-hidden="true" className={`shrink-0 ${className}`}>
      <path
        className="fill-sage"
        d="M234 77A36 36 0 0 1 278 77L433.7 197.4A42 42 0 0 1 450 230.6V386A62 62 0 0 1 388 448H124A62 62 0 0 1 62 386V230.6A42 42 0 0 1 78.3 197.4Z"
      />
      <g className="stroke-ivory" fill="none" strokeWidth="29" strokeLinecap="round">
        <path d="M163.7 265.5A96 96 0 0 1 312 214.4" />
        <path d="M348.3 318.5A96 96 0 0 1 200 369.6" />
      </g>
      <g className="fill-ivory stroke-ivory" strokeWidth="10.4" strokeLinejoin="round">
        <path d="M294.4 235.7 344.4 254.6 341 201.2Z" />
        <path d="M217.6 348.3 167.6 329.4 171 382.8Z" />
      </g>
    </svg>
  )
}
