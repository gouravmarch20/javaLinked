import { users, api } from "./users.mjs";
import { setTimeout as sleep } from "node:timers/promises";
const base = "connections";
export async function batch(items, fn, limit = 3) {
  const queue = items.entries();
  await Promise.all(
    Array.from({ length: limit }, async () => {
      for (const [i, item] of queue) await fn(item, i);
    }),
  );
}
export async function network(write) {
  let accepted = 0,
    pending = 0;
  await batch(
    users,
    async (u, i) => {
      const ids = async (path) =>
        new Set((await api(u, base + path)).map((p) => p.userId));
      const friends = await ids("?userId=" + u.id);
      const sent = await ids("/requests/outgoing");
      const targets = [1, 2, 3, ...(i < 10 ? [4] : []), 5].map(
        (d) => users[(i + d) % 30],
      );
      if (write) {
        let available = await ids("/discover");
        for (
          let n = 0;
          targets.some(
            (v) =>
              !friends.has(v.id) && !sent.has(v.id) && !available.has(v.id),
          );
          n++
        ) {
          if (n === 10)
            throw Error("Check Neo4j sync or incoming requests for " + u.email);
          await sleep(1000);
          available = await ids("/discover");
        }
      }
      for (const v of targets) {
        if (friends.has(v.id)) {
          accepted++;
          continue;
        }
        if (!sent.has(v.id)) {
          if (!write) continue;
          await api(u, base + "/requests/" + v.id, "POST");
        }
        if (v === targets.at(-1)) {
          pending++;
          continue;
        }
        if (write) {
          await api(v, base + "/requests/" + u.id + "/accept", "POST");
          accepted++;
        } else pending++;
      }
    },
    1,
  );
  console.log({ accepted, pending });
}
