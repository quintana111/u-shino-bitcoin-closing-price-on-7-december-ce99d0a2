import * as fs from "node:fs";
import * as path from "node:path";

const ENTRY =
  "Bitcoin closes at $44,350 on 7 December: the -11% flush to $42,948 cleared leveraged longs, and dip buyers defending $43,000 meet weekend short-covering into the close.";

const FALLBACK_TARGET = "/output/entry.txt";

type SourceKind = "dir" | "file";

interface OutputSource {
  kind: SourceKind;
  value: string;
}

function classify(raw: string | undefined, kind: SourceKind): OutputSource | null {
  if (raw === undefined || raw.length === 0) return null;
  return { kind, value: raw };
}

function toFilePath(source: OutputSource): string {
  const resolved = path.resolve(source.value);
  if (source.kind === "dir") return path.join(resolved, "entry.txt");
  return resolved;
}

function pickDestination(candidates: Array<OutputSource | null>): string {
  for (const candidate of candidates) {
    if (candidate !== null) return toFilePath(candidate);
  }
  return path.resolve(FALLBACK_TARGET);
}

function classifyArg(raw: string | undefined): OutputSource | null {
  if (raw === undefined || raw.length === 0) return null;
  let isExistingDir = false;
  try {
    isExistingDir = fs.statSync(raw).isDirectory();
  } catch {
    isExistingDir = false;
  }
  return { kind: isExistingDir ? "dir" : "file", value: raw };
}

function resolveTarget(argv: string[]): string {
  const table: Array<OutputSource | null> = [
    classify(process.env.MAKEFUN_OUTPUT_DIR, "dir"),
    classify(process.env.OUTPUT_PATH, "file"),
    classifyArg(argv[2]),
  ];
  return pickDestination(table);
}

const target = resolveTarget(process.argv);
fs.mkdirSync(path.dirname(target), { recursive: true });
fs.writeFileSync(target, ENTRY + "\n", "utf8");
