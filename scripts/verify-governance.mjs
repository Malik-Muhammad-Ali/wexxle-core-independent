import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const root = process.cwd();
const requiredFiles = [
  "package.json",
  "pnpm-workspace.yaml",
  "turbo.json",
  "tsconfig.base.json",
  "tsconfig.json",
  "governance/skeleton-v1.json"
];
const requiredPackages = [
  "packages/contracts",
  "packages/runtime",
  "packages/integration",
  "packages/persistence",
  "packages/platform"
];
const forbiddenDirectories = ["api", "apps/api", "infra", "infrastructure", "prisma", "terraform", "k8s"];

const fail = (message) => {
  console.error(message);
  process.exitCode = 1;
};

for (const path of requiredFiles) {
  if (!existsSync(join(root, path))) {
    fail(`Missing required file: ${path}`);
  }
}

for (const path of requiredPackages) {
  if (!existsSync(join(root, path))) {
    fail(`Missing required package directory: ${path}`);
  }
}

for (const path of forbiddenDirectories) {
  if (existsSync(join(root, path))) {
    fail(`Forbidden directory present: ${path}`);
  }
}

const packageDirs = readdirSync(join(root, "packages"), { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => join(root, "packages", entry.name));

for (const dir of packageDirs) {
  const packageJsonPath = join(dir, "package.json");
  const packageJson = JSON.parse(readFileSync(packageJsonPath, "utf8"));
  if (typeof packageJson.name !== "string" || !packageJson.name.startsWith("@wexxle/")) {
    fail(`Package must use @wexxle/* scope: ${relative(root, packageJsonPath)}`);
  }
}

const walk = (dir) => {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === ".git") {
      continue;
    }
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(path);
      continue;
    }
    if (entry.isFile() && statSync(path).size === 0) {
      fail(`Empty file is not auditable: ${relative(root, path)}`);
    }
  }
};

walk(root);

if (process.exitCode) {
  process.exit();
}

console.log("skeleton-v1 governance verification passed");
