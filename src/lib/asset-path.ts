const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export function withBasePath(value: string): string {
  if (!value) {
    return value;
  }

  if (
    /^(https?:)?\/\//i.test(value) ||
    value.startsWith("#") ||
    value.startsWith("mailto:") ||
    value.startsWith("tel:")
  ) {
    return value;
  }

  if (value.startsWith("/")) {
    return `${basePath}${value}`;
  }

  return value;
}
