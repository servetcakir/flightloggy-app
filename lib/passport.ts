/** The machine-readable line at the bottom of a passport. Only A to Z, 0 to 9 and "<" exist there. */
export function passportLine(name: string, length = 36) {
  const words = name
    .replace(/ı/g, "i")
    .normalize("NFD")
    .replace(/\p{Mark}/gu, "")
    .toUpperCase()
    .split(/[^A-Z0-9]+/)
    .filter(Boolean);

  return `P<FLY<${words.join("<")}`.slice(0, length).padEnd(length, "<");
}
