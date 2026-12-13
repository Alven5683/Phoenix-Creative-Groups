"use client";

import { useId } from "react";

type Field<Row> = { key: keyof Row & string; label: string; multiline?: boolean };
type RepeaterProps<Row> = {
  title: string;
  hint?: string;
  addLabel: string;
  fields: Field<Row>[];
  rows: Row[];
  onChange: (rows: Row[]) => void;
};

/** A list of small records, such as questions and answers, that can grow and shrink. */
export default function Repeater<Row extends object>({ title, hint, addLabel, fields, rows, onChange }: RepeaterProps<Row>) {
  const id = useId();

  return (
    <fieldset>
      <legend className="text-title-3">{title}</legend>
      {hint && <p className="mt-1 text-callout text-label-2">{hint}</p>}
      {rows.map((row, index) => (
        <div key={index} className="mt-4 space-y-4 glass p-5">
          {fields.map(({ key, label, multiline }) => {
            const Control = multiline ? "textarea" : "input";
            return (
              <div key={key}>
                <label htmlFor={`${id}-${index}-${key}`} className="field-label">
                  {label}
                </label>
                <Control
                  id={`${id}-${index}-${key}`}
                  value={String(row[key] ?? "")}
                  onChange={(event) =>
                    onChange(rows.map((other, i) => (i === index ? { ...other, [key]: event.target.value } : other)))
                  }
                  className={`field ${multiline ? "min-h-24!" : ""}`}
                />
              </div>
            );
          })}
          <button
            type="button"
            className="btn btn-danger btn-small"
            aria-label={`Remove ${title.toLowerCase()} ${index + 1}`}
            onClick={() => onChange(rows.filter((_, i) => i !== index))}
          >
            Remove
          </button>
        </div>
      ))}
      <button type="button" className="btn btn-gray btn-small mt-4" onClick={() => onChange([...rows, {} as Row])}>
        {addLabel}
      </button>
    </fieldset>
  );
}

/** Drops rows that were added but left completely empty. */
export function filledRows<Row extends object>(rows: Row[], keys: (keyof Row)[]) {
  return rows.filter((row) => keys.some((key) => String(row[key] ?? "").trim()));
}
