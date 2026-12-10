/** Molecule: a labelled group of radio buttons. Uncontrolled, so it uses defaultValue. */
export default function RadioGroup({ legend, name, options, defaultValue }) {
  return (
    <fieldset className="field">
      <legend>{legend}</legend>
      {options.map((option) => (
        <label key={option.value} className="inline">
          <input type="radio" name={name} value={option.value} defaultChecked={defaultValue === option.value} />
          {option.label}
        </label>
      ))}
    </fieldset>
  );
}
