export default function Field({ label, error, hint, ...props }) {
  return (
    <label className="block">
      <span className="text-sm font-medium">{label}</span>
      <input {...props} aria-invalid={!!error}
        className={`mt-1.5 w-full rounded-2xl border bg-white/70 px-4 py-3 text-[15px] outline-none transition-colors focus:border-ink ${error ? 'border-red-700' : 'border-ink/20'}`} />
      {error ? <span className="mt-1 block text-sm text-red-700">{error}</span>
             : hint && <span className="mt-1 block text-sm text-ink/50">{hint}</span>}
    </label>
  )
}
