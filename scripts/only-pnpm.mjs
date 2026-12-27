// Stops project scripts unless they run through pnpm on the Node major version set in .nvmrc.
// npm, yarn and pnpm all set npm_config_user_agent to "<tool>/<version> …" when they run a script.
const REQUIRED_NODE_MAJOR = "24"; // keep in sync with .nvmrc and "engines" in package.json

const agent = process.env.npm_config_user_agent ?? "";

if (!agent.startsWith("pnpm/")) {
  const used = agent.split("/")[0] || "an unknown tool";
  console.error(
    `\n  ✖ This project uses pnpm, but this script was started with ${used}.\n` +
      `    Use pnpm instead, e.g.  pnpm dev  |  pnpm build  |  pnpm lint\n` +
      `    No pnpm yet? Run:  corepack enable   (or  npm i -g pnpm)\n`
  );
  process.exit(1);
}

if (process.versions.node.split(".")[0] !== REQUIRED_NODE_MAJOR) {
  console.error(
    `\n  ✖ This project needs Node ${REQUIRED_NODE_MAJOR} LTS, but you are on ${process.version}.\n` +
      `    With nvm, run:  nvm install   (it reads .nvmrc)\n`
  );
  process.exit(1);
}
