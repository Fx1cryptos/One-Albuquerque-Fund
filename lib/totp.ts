import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
export function seed() {
  const b = randomBytes(20);
  return b
    .toString("hex")
    .match(/./g)!
    .map((c) => parseInt(c, 16).toString(2).padStart(4, "0"))
    .join("")
    .match(/.{5}/g)!
    .map((v) => alphabet[parseInt(v, 2)])
    .join("");
}
export function code(s: string, step: number) {
  const bits = [...s]
    .map((c) => {
      const n = alphabet.indexOf(c);
      if (n < 0) throw Error("Invalid seed");
      return n.toString(2).padStart(5, "0");
    })
    .join("");
  const key = Buffer.from(bits.match(/.{8}/g)!.map((v) => parseInt(v, 2))),
    counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(step));
  const mac = createHmac("sha1", key).update(counter).digest(),
    i = mac[19] & 15;
  return ((mac.readUInt32BE(i) & 0x7fffffff) % 1000000)
    .toString()
    .padStart(6, "0");
}
export function validStep(s: string, c: string, now = Date.now()) {
  if (!/^\d{6}$/.test(c)) return null;
  const step = Math.floor(now / 30000);
  return (
    [step, step - 1, step + 1].find((v) =>
      timingSafeEqual(Buffer.from(code(s, v)), Buffer.from(c)),
    ) ?? null
  );
}
