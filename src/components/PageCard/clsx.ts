type Value = string | number | false | null | undefined;

export default function clsx(...values: Value[]): string {
  return values.filter(Boolean).join(' ');
}
