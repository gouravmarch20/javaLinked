import { users, api } from "./users.mjs";
import { batch } from "./network.mjs";
const subjects = [
  [
    "Spring Boot",
    "testing a controller",
    "tracing a slow query",
    "handling invalid input",
    "profiling a cold start",
    "tuning a connection pool",
    "rolling back a transaction",
    "validating configuration",
    "mocking an external API",
    "writing a repository test",
    "debugging bean initialization",
  ],
  [
    "Java",
    "reading a thread dump",
    "profiling heap usage",
    "mapping immutable records",
    "using virtual threads",
    "handling timeouts",
    "reviewing stream pipelines",
    "measuring allocation rates",
    "upgrading a JDK",
    "comparing collection types",
    "writing parameterized tests",
  ],
  [
    "React",
    "keeping filters in the URL",
    "cancelling stale requests",
    "testing keyboard navigation",
    "profiling rerenders",
    "building accessible forms",
    "designing empty states",
    "splitting large components",
    "managing optimistic updates",
    "sharing custom hooks",
    "debugging hydration",
  ],
  [
    "System design",
    "choosing a cache key",
    "partitioning a feed",
    "designing a rate limiter",
    "handling duplicate requests",
    "sizing a work queue",
    "modelling a social graph",
    "paginating a timeline",
    "planning a graceful shutdown",
    "routing a file upload",
    "handling partial failures",
  ],
  [
    "Career notes",
    "pairing with a new teammate",
    "asking for code review",
    "preparing a demo",
    "writing a design proposal",
    "mentoring an intern",
    "leading a retrospective",
    "documenting a handover",
    "planning a promotion discussion",
    "sharing a project failure",
    "estimating a migration",
  ],
  [
    "Kafka",
    "handling duplicate events",
    "tracking consumer lag",
    "replaying a topic",
    "choosing partition keys",
    "evolving event schemas",
    "testing a consumer",
    "debugging a rebalance",
    "setting retention policies",
    "monitoring broker memory",
    "recovering a failed producer",
  ],
  [
    "Hiring",
    "reviewing a backend portfolio",
    "writing a junior role description",
    "running a pairing interview",
    "evaluating a take-home project",
    "planning an internship",
    "assessing debugging skills",
    "interviewing a remote team",
    "building a hiring rubric",
    "giving candidate feedback",
    "onboarding a new engineer",
  ],
  [
    "DevOps",
    "shrinking Docker images",
    "rehearsing a rollback",
    "reading a deployment log",
    "setting up health checks",
    "debugging a CI failure",
    "testing a backup",
    "tracking cloud spend",
    "sizing a container",
    "building a staging environment",
    "reducing build times",
  ],
  [
    "Learning log",
    "building a REST API",
    "writing my first integration test",
    "deploying a side project",
    "learning SQL joins",
    "trying a graph database",
    "creating a CLI",
    "learning Git rebase",
    "testing a message queue",
    "reading an execution plan",
    "building a dashboard",
  ],
  [
    "Web development",
    "debouncing search",
    "designing a public API",
    "testing browser storage",
    "measuring page load time",
    "handling flaky networks",
    "designing a notification service",
    "streaming large files",
    "implementing cursor pagination",
    "testing locale support",
    "handling concurrent edits",
  ],
];
const prompts = [
  "What would you check first?",
  "Which mistakes should a beginner watch for?",
  "What is the smallest useful example you have seen?",
  "Which trade-off surprised you most?",
  "What would you include in a team checklist?",
  "How do you know when the result is good enough?",
  "What would you do differently the second time?",
  "Which part takes longer than it looks?",
  "What would you automate first?",
  "Which resources helped you get started?",
];
const replies = [
  "I start with a small example that the whole team can reproduce.",
  "The tricky part for me is deciding what to leave out.",
  "I would write down the expected outcome before starting.",
  "A short walkthrough with a teammate helped me catch assumptions.",
  "I keep a checklist of failures we have actually seen.",
  "Could you share a before and after example?",
  "My first attempt was too broad. A narrower scope helped.",
  "I find the edge cases take the most time.",
  "We added a review step after missing a detail twice.",
  "I like to keep a working example next to the documentation.",
  "I would try this on a side project first.",
  "A quick demo usually gets better feedback than a long write-up.",
];
export const plan = Array.from({ length: 100 }, (_, i) => {
  const [topic, ...ideas] = subjects[i % 10];
  const j = Math.floor(i / 10);
  const author = (i * 7 + j) % 30;
  const rank = (i * 37) % 100;
  const [likes, comments] =
    rank < 10 ? [20, 6] : rank < 30 ? [9, 3] : rank < 70 ? [3, 2] : [0, 0];
  return {
    u: users[author],
    author,
    likes,
    comments,
    content: topic + " — " + ideas[j] + ". " + prompts[(j + i) % 10],
  };
});
export async function posts(write) {
  const feed = await api(users[0], "posts/feed");
  await batch(plan, async (p) => {
    let post = feed.find((x) => x.userId === p.u.id && x.content === p.content);
    if (!post && write)
      post = await api(p.u, "posts", "POST", { content: p.content });
    p.post = post;
  });
  const found = plan.map((p) => p.post).filter(Boolean);
  console.log({
    posts: found.length,
    likes: found.reduce((a, p) => a + p.likeCount, 0),
    comments: found.reduce((a, p) => a + p.commentCount, 0),
  });
}
export async function engage() {
  const liked = new Map();
  await batch(users, async (u) => {
    const feed = await api(u, "posts/feed");
    liked.set(u, new Set(feed.filter((p) => p.likedByMe).map((p) => p.id)));
  });
  await batch(plan, async ({ author, post, likes, comments }, i) => {
    if (!likes) return;
    const path = "posts/" + post.id + "/comments";
    const existing = post.commentCount ? await api(users[author], path) : [];
    for (let k = 0; k < comments; k++) {
      const u = users[(author + 1 + ((i + k) % 29)) % 30];
      const content = replies[(i * 5 + k) % replies.length];
      if (!existing.some((c) => c.userId === u.id && c.content === content))
        await api(u, path, "POST", { content });
    }
    for (let k = 0; k < likes; k++) {
      const u = users[(author + 1 + ((i * 7 + k) % 29)) % 30];
      if (!liked.get(u).has(post.id))
        await api(u, "posts/" + post.id + "/likes", "POST");
    }
  });
}
