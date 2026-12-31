import { accounts, users, api } from "./users.mjs";
import { network } from "./network.mjs";
import { posts, engage } from "./posts.mjs";
const mode = process.argv[2] || "all";
if (!["all", "status", "users", "connections", "posts"].includes(mode))
  throw Error("Unknown seed mode");
await accounts(["all", "users"].includes(mode));
console.log("Verified accounts", users.length);
if (["all", "connections"].includes(mode)) await network(true);
if (["all", "posts"].includes(mode)) {
  await posts(true);
  await engage();
}
if (mode !== "users") {
  await posts(false);
  await network(false);
  console.log(
    "First test inbox size",
    (await api(users[0], "notifications")).length,
  );
}
