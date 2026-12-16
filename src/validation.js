export function numberFrom(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : NaN;
}

export function readForm(form, config) {
  const values = {};
  for (const field of config.fields) values[field.key] = field.type === "select" ? form.elements[field.key].value : numberFrom(form.elements[field.key].value);
  return values;
}
