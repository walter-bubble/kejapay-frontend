import { useState } from 'react' 
export default function Field({ label, error, hint, type, ...props }) {
  const [show, setShow] = useState(false)
  const isPassword = type === 'password' 

  return (
    <label className="block">
      <span className="text-sm font-medium">{label}</span>
      <div className="relative mt-1.5">
        <input
          {...props}
          type={isPassword && show ? 'text' : type}
          aria-invalid={!!error}
          className={`w-full rounded-2xl border bg-white/70 px-4 py-3 text-[15px] outline-none transition-colors focus:border-ink ${
            error ? 'border-red-700' : 'border-ink/20'
          } ${isPassword ? 'pr-16' : ''}`}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            aria-label={show ? 'Hide password' : 'Show password'}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-medium text-ink/60 hover:text-ink"
          >
            {show ? 'Hide' : 'Show'}
          </button>
        )}
      </div>
      {error ? (
        <span className="mt-1 block text-sm text-red-700">{error}</span>
      ) : (
        hint && <span className="mt-1 block text-sm text-ink/50">{hint}</span>
      )}
    </label>
  )
}