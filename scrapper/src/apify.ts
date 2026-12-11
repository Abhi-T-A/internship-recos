import "dotenv/config";
import { ApifyClient } from "apify-client";

const client = new ApifyClient({ token: process.env.APIFY_TOKEN! });

export type SearchQuery = { keywords: string; location: string };

async function runActor(actorId: string, input: object) {
    const run = await client.actor(actorId).call(input);
    const { items } = await client.dataset(run.defaultDatasetId).listItems();
    return items as Record<string, any>[];
}

export function fetchLinkedIn(q: SearchQuery) {
    return runActor(process.env.LINKEDIN_ACTOR_ID!, {
        keyword: [q.keywords],
        locations: [q.location],
        jobType: ["internship"],
        experienceLevel: ["internship"],
        maxItems: 10,
        publishedAt: "r604800",
        saveOnlyUniqueItems: true,
    });
}

export function fetchNaukri(q: SearchQuery) {
    return runActor(process.env.NAUKRI_ACTOR_ID!, {
        platform: "naukri",
        searchQuery: q.keywords,
        location: q.location,
        maximumJobs: 10,
    });
}
