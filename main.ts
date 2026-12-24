// Sort TSV rows by the second field, numeric-aware: digit runs compare
// by value (leading zeros equal), other characters by code, a key that
// runs out first comes first, equal keys keep input order.
// Grader layout: /input/<id>.in -> /output/<id>.out.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";

const digit = (c: string) => c >= "0" && c <= "9";

function compareKeys(a: string, b: string): number {
  let i = 0, j = 0;
  while (i < a.length && j < b.length) {
    const ca = a[i], cb = b[j];
    if (digit(ca) && digit(cb)) {
      let i2 = i, j2 = j;
      while (i2 < a.length && digit(a[i2])) i2++;
      while (j2 < b.length && digit(b[j2])) j2++;
      const ra = a.slice(i, i2).replace(/^0+/, "");
      const rb = b.slice(j, j2).replace(/^0+/, "");
      if (ra.length !== rb.length) return ra.length - rb.length;
      if (ra !== rb) return ra < rb ? -1 : 1;
      i = i2; j = j2;
    } else {
      if (ca !== cb) return ca.charCodeAt(0) - cb.charCodeAt(0);
      i++; j++;
    }
  }
  return (a.length - i) - (b.length - j) === 0
    ? 0
    : i >= a.length ? -1 : 1;
}

// Rows go out unchanged, each exactly as often as it came in.
const inputName = readdirSync("/input").find((f) => f.endsWith(".in"))!;
const id = inputName.slice(0, -3);
const text = readFileSync(`/input/${inputName}`, "utf8");
const rows = text.split("\n");
if (rows.length && rows[rows.length - 1] === "") rows.pop();
const keyed = rows.map((row, index) => ({
  row,
  index,
  key: row.split("\t")[1] ?? "",
}));
keyed.sort((x, y) => compareKeys(x.key, y.key) || x.index - y.index);
mkdirSync("/output", { recursive: true });
writeFileSync(`/output/${id}.out`, keyed.map((k) => k.row).join("\n") + "\n");
