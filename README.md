# Care Connect

**Elderly Assistance Platform** (Super 300 project)

Care Connect lets older adults ask for small, non-medical help (groceries, errands, a ride, company, phone help, light chores). Verified volunteers offer to help, and a linked family caregiver approves each volunteer before the elder's address is shared.

Live demo (Claude artifact): https://claude.ai/artifact/V3epQ7BrUVPndD5Doomenh

## Pages

| Page | Who uses it | What it does |
|---|---|---|
| Request Help | Older adult | Big task tiles, area, time, details and a private address. An AI helper fills the form from plain words. |
| My Requests | Older adult | Tracks each request (open, volunteer found, confirmed, done), cancel or mark done, accept caregiver link requests. |
| Volunteer Tasks | Volunteer | Open requests (area only) and "I can help". Unverified volunteers are blocked. |
| Caregiver Console | Caregiver | Approve or decline volunteers for linked elders, and see all their requests. |

Accessibility: Atkinson Hyperlegible font, 56px+ touch targets, a "Larger text" toggle, visible focus rings, light and dark themes, and reduced-motion support.

## Run it locally

There is no build step. Serve the folder with any static server, for example:

```bash
npx serve .
```

Then open the address it prints. (Opening `index.html` straight from disk also works in most browsers.)

## Demo data (seed)

On first load the app seeds this sample into the browser's `localStorage` (key `cc.store.v1`), defined in `shim.js`:

- **Elders:** Kamla Devi, Ramesh Sharma
- **Caregivers:** Priya Sharma (linked to both elders), Anil Kumar (link to Kamla Devi still waiting for her approval)
- **Volunteers:** Arjun Singh and Neha Verma (verified), Rohan Gupta (not verified)
- **Requests:** one open, one waiting for caregiver approval, one confirmed, one done

Use the "Using the app as" switcher at the top to act as any of these people. "Reset demo data" in the footer restores the starting sample. Each browser keeps its own copy.

## Permissions

- **Address privacy:** a request's private address is shown only to the elder who made it, approved linked caregivers, and the volunteer whose assignment a caregiver approved. Everyone else sees only the area.
- **Verified volunteers only:** an unverified volunteer cannot see or accept tasks.
- **Caregiver approval:** only a caregiver linked to that elder (and approved by the elder) can approve a volunteer, and only a verified volunteer can be approved.
- **Elder consents to caregivers:** a caregiver link takes effect only after the elder says yes.
- **Non-medical only:** requests that mention medical care (injection, wound, chest pain and similar) are blocked with a message to call a doctor or 112.

## Manual test checklist

1. **Request flow:** as Kamla Devi, send a groceries request. It appears in My Requests as "Waiting for a volunteer".
2. **Address hidden:** as Arjun Singh, the new request shows its area but not the address.
3. **Unverified blocked:** as Rohan Gupta, Volunteer Tasks shows the "not verified" notice and no tasks.
4. **Caregiver approval:** as Arjun, press "I can help". As Priya Sharma, approve him. As Arjun, the address now shows.
5. **Medical guard:** as an elder, write "I need an insulin injection" in details. Sending is blocked with the medical message.
6. **Caregiver link consent:** as Anil Kumar, Kamla Devi is listed as waiting. As Kamla Devi, press "Yes, allow" in My Requests, and Anil's console now shows her requests.

## AI helper

The "Fill the form for me" box turns plain words into a filled form for the elder to check.

- **Offline mock (default):** a keyword matcher in the page. It is labelled on screen as "Offline helper · labelled mock, no AI".
- **Real AI (optional, Vercel only):** `api/ai.js` calls Claude when the `ANTHROPIC_API_KEY` environment variable is set in the Vercel project. The label then reads "AI helper · Claude". Set `ANTHROPIC_MODEL` to change the model.

Either way, the medical keyword check still runs on the result.

## Hosting

- **GitHub Pages:** works as a static site. Data stays in each visitor's browser, and the AI helper uses the labelled mock (Pages cannot run `api/ai.js`).
- **Vercel:** import the repository at https://vercel.com/new (no settings needed) or run `npx vercel --prod`. Add `ANTHROPIC_API_KEY` to turn on the real AI helper.
- **Claude artifact:** the original live version uses the Claude artifact runtime for a shared database and Claude features. This repository replaces that runtime with `shim.js` (browser storage) and `api/ai.js`, so it runs anywhere.

## Files

- `index.html`: the whole app (HTML, CSS and JavaScript)
- `shim.js`: browser-storage backend and seed data
- `api/ai.js`: optional serverless AI endpoint for Vercel
- `vercel.json`: Vercel settings

For emergencies call 112. Care Connect volunteers do not give medical care.
