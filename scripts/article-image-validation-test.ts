import { validArticleImageSource } from "../src/app/api/admin/articles/route";

const cases: [string, boolean][] = [
  ["local bundled image path", validArticleImageSource("/images/trupaid-hero.jpg")],
  ["local brand asset path", validArticleImageSource("/brand/logo-dark.png")],
  ["HTTPS hosted image", validArticleImageSource("https://cdn.example.org/image.webp")],
  ["javascript URL rejected", !validArticleImageSource("javascript:alert(1)")],
  ["data URL rejected", !validArticleImageSource("data:image/svg+xml,<svg/>")],
  ["protocol-relative URL rejected", !validArticleImageSource("//cdn.example.org/image.png")],
  ["HTTP URL rejected", !validArticleImageSource("http://cdn.example.org/image.png")],
  ["credentials in hosted image URL rejected", !validArticleImageSource("https://user:secret@cdn.example.org/image.png")],
  ["traversal in local path rejected", !validArticleImageSource("/images/../../secret.svg")],
  ["arbitrary local endpoint rejected", !validArticleImageSource("/api/admin/session")],
];
for (const [name, passed] of cases) console.log(`${passed ? "✓" : "✗"} ${name}`);
const failures = cases.filter(([, passed]) => !passed).length;
console.log(`\n${cases.length - failures} passed, ${failures} failed`);
if (failures) process.exitCode = 1;
