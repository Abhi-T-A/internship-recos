import "dotenv/config";
import { ApifyClient } from "apify-client";

const client = new ApifyClient({ token: process.env.APIFY_TOKEN! });

export type SearchQuery = { keywords: string; location: string };

export async function fetchLinkedIn(q: SearchQuery) {
    const run = await client.actor(process.env.LINKEDIN_ACTOR_ID!).call({
        keyword: [q.keywords],
        locations: [q.location],
        jobType: ["internship"],
        experienceLevel: ["internship"],
        maxItems: 10,
        publishedAt: "r604800",
        saveOnlyUniqueItems: true,
    });
    const { items } = await client.dataset(run.defaultDatasetId).listItems();
    return items as Record<string, any>[];
}