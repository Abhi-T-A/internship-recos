import * as fs from "fs";
import { fetchLinkedIn, fetchNaukri } from "./apify";
import {
    normalizeLinkedIn, normalizeNaukri,
    isInternship, isFresh, dedupe, Internship,
} from "./normalize";

async function main() {
    const q = { keywords: "web developer internship", location: "Bengaluru" };

    // run both scrapers at the same time; one failing doesn't stop the other
    const [li, nk] = await Promise.allSettled([fetchLinkedIn(q), fetchNaukri(q)]);

    fs.mkdirSync("samples", { recursive: true });
    const rows: Internship[] = [];

    if (li.status === "fulfilled") {
        console.log("LinkedIn raw:", li.value.length);
        fs.writeFileSync("samples/linkedin.json", JSON.stringify(li.value, null, 2));
        rows.push(...li.value.map(normalizeLinkedIn).filter((x): x is Internship => x !== null));
    } else console.error("LinkedIn failed:", li.reason);

    if (nk.status === "fulfilled") {
        console.log("Naukri raw:", nk.value.length);
        fs.writeFileSync("samples/naukri.json", JSON.stringify(nk.value, null, 2));
        rows.push(...nk.value.map(normalizeNaukri).filter((x): x is Internship => x !== null));
    } else console.error("Naukri failed:", nk.reason);

    const clean = dedupe(rows.filter(isInternship).filter(j => isFresh(j)));
    console.log("Total after cleaning:", clean.length);
    console.table(clean.map(j => ({
        source: j.source,
        title: j.title,
        company: j.company,
        stipend: j.stipend,
        posted: j.posted_at?.slice(0, 10),
    })));
}
main();
