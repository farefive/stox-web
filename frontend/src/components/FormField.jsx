// A label wrapped around one input, with its error message underneath.
// Props: label (text), error (text or undefined), children (the input).
export default function FormField({ label, error, children }) {
  return (
    <label>
      {label}
      {children}
      {error && <span className="field-error">{error}</span>}
    </label>
  )
}
