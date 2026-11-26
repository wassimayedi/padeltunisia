// Shares the day's newly published magazine article as a 9:16 story (image.ts) on the Facebook
// Page and Instagram (stories only, no feed post). Each story id is saved on the article, so nothing
// is published twice and a failed one is retried on the next run the same day (stories last 24 h).
// Usage: npm run social:push [-- --dry-run]   (dry run writes the story image to logs/social/)
import { mkdir, writeFile } from "node:fs/promises";

import { and, eq, isNull, or } from "drizzle-orm";

import { magazine } from "../../src/db/schema.ts";
import { db } from "../mcp/config.ts";
import { renderSocialImage } from "./image.ts";
import { storyToFacebook, storyToInstagram } from "./meta.ts";
import { saveSocialImage } from "./upload.ts";

const dryRun = process.argv.includes("--dry-run");
const today = new Date().toLocaleDateString("en-CA", {
  timeZone: "Africa/Tunis",
});

// Stories only: the post id columns stay in magazine but are no longer filled.
const articles = await db
  .select()
  .from(magazine)
  .where(
    and(
      eq(magazine.publishedOn, today),
      or(
        isNull(magazine.facebookStoryId),
        isNull(magazine.instagramStoryId),
      ),
    ),
  );

console.log(
  `${articles.length} article(s) to share${dryRun ? " (dry run)" : ""}`,
);
let failed = false;

for (const article of articles) {
  console.log(`--- ${article.slug}`);
  const render = () =>
    renderSocialImage({
      title: article.title,
      category: article.category,
      excerpt: article.excerpt,
      imageUrl: article.imageUrl,
      format: "story",
    });

  if (dryRun) {
    const file = `logs/social/${article.slug}-story.jpg`;
    await mkdir("logs/social", { recursive: true });
    await writeFile(file, await render());
    console.log(`written to ${file}`);
    continue;
  }

  // Rendered and saved once, and only if a network still needs it.
  let saved: Promise<string> | undefined;
  const imageUrl = () =>
    (saved ??= render().then((jpeg) =>
      saveSocialImage(jpeg, `${article.slug}-story`),
    ));

  const networks = [
    {
      name: "facebook story",
      done: article.facebookStoryId,
      column: "facebookStoryId",
      post: async () => storyToFacebook(await imageUrl()),
    },
    {
      name: "instagram story",
      done: article.instagramStoryId,
      column: "instagramStoryId",
      post: async () => storyToInstagram(await imageUrl()),
    },
  ] as const;

  for (const network of networks) {
    if (network.done) continue;
    try {
      const id = await network.post();
      // Saved right away, so a later failure can't make this network post again.
      await db
        .update(magazine)
        .set({ [network.column]: id })
        .where(eq(magazine.id, article.id));
      console.log(`${network.name}: posted ${id}`);
    } catch (error) {
      failed = true;
      console.error(
        `${network.name}: failed, retried next run — ${String(error)}`,
      );
    }
  }
}

await db.$client.end();
if (failed) process.exitCode = 1;
