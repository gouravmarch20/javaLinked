import fs from "node:fs";
import { randomBytes } from "node:crypto";
import { setTimeout as sleep } from "node:timers/promises";
const file = new URL("../.secrets/seed-password", import.meta.url);
const names =
  "Aarav Mehta|Diya Rao|Kabir Sethi|Neha Das|Dev Shah|Anika Paul|Isha Bose|Aman Gill|Naina Jain|Arjun Roy|Riya Batra|Karan Gupta|Tara Nair|Vihaan Sen|Mira Kapoor|Rohan Joshi|Prachi Kumar|Zoya Malik|Ishaan Singh|Nikhil Verma|Sara Ali|Tanvi Sharma|Neil Anand|Aditi Dutt|Rehan Khan|Nisha Lal|Anuj Rana|Sana George|Varun Garg|Kriti Saxena".split(
    "|",
  );
const roles = [
  "Java Backend Developer",
  "React Developer",
  "Full Stack Developer",
  "DevOps Engineer",
  "Data Engineer",
  "Software Architect",
  "HR Recruiter",
  "Product Manager",
  "Engineering Graduate",
];
export const users = names.map((name, i) => ({
  name,
  email: "seed" + String(i + 1).padStart(2, "0") + "@example.test",
  headline: roles[[6, 11, 16, 19, 22, 24, 26, 28, 30].findIndex((n) => i < n)],
}));
let next = 0;
export async function api(u, path, method = "GET", body) {
  const slot = Math.max(next, Date.now());
  next = slot + 101;
  await sleep(slot - Date.now());
  const r = await fetch("http://127.0.0.1:8081/api/v1/" + path, {
    method,
    redirect: "error",
    signal: AbortSignal.timeout(20000),
    headers: {
      "Content-Type": "application/json",
      ...(u.token ? { Authorization: "Bearer " + u.token } : {}),
    },
    body: JSON.stringify(body),
  });
  const t = await r.text();
  if (!r.ok) throw Error([u.email, method, path, r.status].join(" "));
  try {
    return JSON.parse(t);
  } catch {
    return t;
  }
}
export async function accounts(create = false) {
  if (create && !fs.existsSync(file)) {
    fs.mkdirSync(new URL(".", file), { recursive: true });
    fs.writeFileSync(file, "Test!7" + randomBytes(10).toString("hex"), {
      mode: 0o600,
      flag: "wx",
    });
  }
  const password = fs.readFileSync(file, "utf8").trim();
  for (const u of users) {
    const { email, name, headline } = u;
    const login = () => api(u, "auth/login", "POST", { email, password });
    try {
      u.token = await login();
    } catch (err) {
      if (!create || !/(400|401|403|404|500)$/.test(err.message)) throw err;
      await api(u, "auth/signup", "POST", { email, name, password });
      u.token = await login();
    }
    const p = await api(u, "users/me");
    if (!p.id || p.name !== name) throw Error("Unexpected profile " + email);
    u.id = p.id;
    if (create && !p.headline)
      await api(u, "users/me", "PUT", {
        name,
        headline,
        about:
          "I work on " +
          interests[users.indexOf(u) % 10] +
          ". Happy to compare notes on " +
          topics[Math.floor(users.indexOf(u) / 10)] +
          ".",
      });
    if (create) console.log(email, u.id);
  }
}
const interests = [
  "backend APIs",
  "accessible interfaces",
  "data quality",
  "developer tools",
  "product discovery",
  "cloud infrastructure",
  "engineering hiring",
  "test automation",
  "distributed systems",
  "team onboarding",
];
const topics = [
  "debugging production issues",
  "mentoring new teammates",
  "building small prototypes",
];
