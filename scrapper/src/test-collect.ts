import fs from "fs";
import { fetchLinkedIn } from "./apify";
import { normalizeLinkedIn, isInternship, dedupe, Internship } from "./normalize";

async function main() {
    const raw = await fetchLinkedIn({ keywords: "web developer internship", location: "Bengaluru" });
    console.log("Raw items from Apify:", raw.length);

    fs.mkdirSync("samples", { recursive: true });
    fs.writeFileSync("samples/linkedin.json", JSON.stringify(raw, null, 2));

    const clean = dedupe(
        raw
            .map(normalizeLinkedIn)
            .filter((x): x is Internship => x !== null)
            .filter(isInternship)
    );
    console.log("Clean internships:", clean.length);
    console.table(clean.map(j => ({ title: j.title, company: j.company, stipend: j.stipend })));
}
main();