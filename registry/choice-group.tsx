export function ChoiceGroup({
  label,
  options,
  name,
}: {
  label: string;
  options: string[];
  name: string;
}) {
  return (
    <fieldset
      style={{
        display: "flex",
        flexWrap: "wrap",
        gap: 10,
        border: 0,
        minWidth: 0,
      }}
    >
      <legend style={{ paddingBottom: 10, fontWeight: 600 }}>{label}</legend>
      {options.map((option, i) => (
        <label
          key={option}
          style={{
            border: "1px solid #999",
            borderRadius: 8,
            padding: 10,
            cursor: "pointer",
          }}
        >
          <input
            style={{ width: "auto", marginRight: 8 }}
            type="radio"
            defaultChecked={i === 0}
            value={option}
            name={name}
          />
          {option}
        </label>
      ))}
    </fieldset>
  );
}
