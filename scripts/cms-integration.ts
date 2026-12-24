export {};

const base = process.argv[2] ?? "http://127.0.0.1:3000";
const integrationOrigin = process.env.ADMIN_TEST_ORIGIN ?? base.replace(/^http:/, "https:");
const passcode = process.env.ADMIN_TEST_PASSWORD ?? process.env.ADMIN_BOOTSTRAP_PASSWORD;
if (!passcode) throw new Error("ADMIN_BOOTSTRAP_PASSWORD is required for CMS integration tests.");

async function main() {
  const login = await fetch(`${base}/api/admin/session`, {
    method: "POST",
    headers: { "content-type": "application/json", origin: integrationOrigin, "x-forwarded-proto": "https" },
    body: JSON.stringify({ action: "login", passcode }),
  });
  const cookie = (login.headers.get("set-cookie") ?? "").split(";")[0];
  if (!login.ok || !cookie.startsWith("tp_admin=")) throw new Error(`CMS test login failed (HTTP ${login.status}).`);
  const headers = { "content-type": "application/json", origin: integrationOrigin, "x-forwarded-proto": "https", cookie };
  const title = `Automated CMS check ${crypto.randomUUID()}`;
  let id: number | undefined;
  let slug = "";
  try {
    const create = await fetch(`${base}/api/admin/articles`, {
      method: "POST",
      headers,
      body: JSON.stringify({ title, excerpt: "Temporary integration content.", content: "## Test\n\nTemporary content for automated CMS verification.", image: "/images/hero-clinic.jpg", status: "draft" }),
    });
    const created = await create.json() as { article?: { id: number; slug: string; status: string; publishedAt: string | null } };
    id = created.article?.id;
    slug = created.article?.slug ?? "";
    if (create.status !== 201 || !id || created.article?.status !== "draft" || created.article.publishedAt !== null) {
      throw new Error(`Draft creation failed (HTTP ${create.status}).`);
    }
    const draftPublic = await fetch(`${base}/blog/${slug}`);
    if (draftPublic.status !== 404) throw new Error(`Draft became public (HTTP ${draftPublic.status}).`);

    const change = async (status: "published" | "draft") => fetch(`${base}/api/admin/articles`, {
      method: "PATCH",
      headers,
      body: JSON.stringify({ id, status }),
    });
    const publish = await change("published");
    const published = await publish.json() as { article?: { publishedAt: string | null } };
    if (!publish.ok || !published.article?.publishedAt) throw new Error(`Publication failed (HTTP ${publish.status}).`);
    const publicPage = await fetch(`${base}/blog/${slug}`);
    if (publicPage.status !== 200) throw new Error(`Published article not publicly available (HTTP ${publicPage.status}).`);

    const invalidImage = await fetch(`${base}/api/admin/articles`, {
      method: "PATCH",
      headers,
      body: JSON.stringify({ id, image: "javascript:alert(1)" }),
    });
    if (invalidImage.status !== 422) throw new Error(`CMS accepted an unsafe image source (HTTP ${invalidImage.status}).`);

    const unpublish = await change("draft");
    const draftAgain = await unpublish.json() as { article?: { publishedAt: string | null } };
    if (!unpublish.ok || draftAgain.article?.publishedAt !== null) throw new Error("Unpublish did not clear the public timestamp.");
    if ((await fetch(`${base}/blog/${slug}`)).status !== 404) throw new Error("Unpublished article remained public.");

    const republish = await change("published");
    const republished = await republish.json() as { article?: { publishedAt: string | null } };
    if (!republish.ok || !republished.article?.publishedAt) throw new Error("Republish did not create a new publication timestamp.");
    console.log("CMS integration passed: create draft, keep draft private, publish, reject unsafe image URL, unpublish, and republish.");
  } finally {
    if (id) await fetch(`${base}/api/admin/articles?id=${id}`, { method: "DELETE", headers: { origin: integrationOrigin, "x-forwarded-proto": "https", cookie } });
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "CMS integration failed.");
  process.exitCode = 1;
});
