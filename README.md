# L10 Fullstack · Esther

Individual submission for Lecture 10. The Hebrew RTL site presents a proposed AI agent for technology management and a fictional restaurant menu that demonstrates a live browser-to-server request.

- [Production site on Cloudflare Pages](https://l09-fullstack-esther-20261223.pages.dev/)
- [Production Worker JSON response](https://l09-restaurant-esther-20261223.esther-portfolio.workers.dev/?dish=1)

## Architecture

[Request-flow diagram](diagram.md)

The phone loads HTML, inline CSS and JavaScript, and four local JPEG assets from Cloudflare Pages. Each menu button sends an HTTPS GET request directly from the browser to the separate Worker. The Worker looks up the requested dish and returns its ID, Hebrew name, boolean `nuts` value and Hebrew answer. The response permits cross-origin access with `Access-Control-Allow-Origin: *`. The page renders the returned answer beneath the relevant dish. A request timeout and a distinct error state let the reader retry if the service fails.

The tunnel is a separate experiment. A Python HTTP server serves only `local/` on the Mac’s loopback address. The `cloudflared` connector makes that one demo directory temporarily reachable through a public HTTPS hostname. The hello page displays the current time of the viewing device.

| File | Purpose |
| --- | --- |
| [site/index.html](site/index.html) | Hebrew RTL agent profile, menu and live button handlers |
| [worker/worker.js](worker/worker.js) | Public, read-only JSON API |
| [local/hello.html](local/hello.html) | Clock page for the temporary tunnel |
| [ai-usage.md](ai-usage.md) | AI assistance and verification record |

## Technical analysis and challenges

- **Independent deployment.** Pages serves the frontend and the Worker serves only JSON. Each can be tested independently. A request can reach the API successfully while a browser still refuses to expose the response if its CORS header is missing.
- **TLS diagnosis.** The earlier portfolio Worker hostname was reported to fail with `ERR_SSL_VERSION_OR_CIPHER_MISMATCH`. A later verified connection negotiated TLS 1.3 and returned HTTP 404 at the root. That test showed the hostname accepted HTTPS at that time. It did not establish the cause of the original failure. HTTP status and TLS handshake results were recorded separately.
- **Deployment routing.** A Wrangler command initially delegated the static frontend to Workers. A direct Pages project was created to meet the required `pages.dev` address. The production URLs above identify the actual submission.
- **Interface reliability.** The page keeps controls on their corresponding cards, disables a button only while its request is pending, and shows status in text as well as color. The mobile layout uses Hebrew document direction, the device-width viewport and a responsive card grid.

## Functionality and security

The Worker exposes three fictional menu records and accepts GET. Expected responses for dish IDs 1–3 are `true`, `false`, and `true` respectively. A missing ID returns HTTP 400, an unknown ID returns HTTP 404, and an unsupported method returns HTTP 405. Both production URLs use HTTPS. The API has no login, private data or write endpoint. Open CORS is appropriate for this public lookup. Any future private API would need authentication and authorization independently of CORS.

The frontend inserts returned text through `textContent`. The tunnel serves only the demo folder, which contains a public hello page. Keep all credentials, environment files, logs and cloudflared installers or executables outside version control. Review the actual staged files and the content visible in each screenshot before publishing.

## Personal learning reflection

Through this project, I learned how a Full Stack application connects a frontend, backend and cloud infrastructure. As a Technology Management student, I particularly appreciated understanding how the technical architecture supports the user experience.

The restaurant demonstration helped me understand how a simple button triggers a live API request and returns structured JSON data. I verified the website on my phone using cellular data and tested the returned response.

The tunnel troubleshooting taught me to distinguish between a working local server, a registered connector and publicly accessible DNS. Although the public tunnel demonstration remained unsuccessful, I documented the actual results transparently.

I also learned about responsive design, secure deployment, GitHub documentation and the importance of verifying AI-generated solutions rather than assuming they work.

### Final check results

On December 23, 2026, the production page matched the local redesigned HTML and all four production JPEGs matched their local files. The three deployed button handlers returned Hebrew JSON over verified HTTPS. The CORS header and the API’s 400, 404 and 405 responses also passed. The staged source and assets passed a filename, executable-bit and common secret-signature check. Run the audit again when adding screenshots.

### Tunnel experiment result

The local hello page returned HTTP 200 on port 8080. Two initial Quick Tunnel provisioning requests timed out. Using the macOS resolver explicitly let cloudflared provision two temporary hostnames and register edge connections, one over QUIC and one over HTTP/2. Neither hostname resolved through public DNS while its connector was running. A direct HTTPS diagnostic against the edge showed Cloudflare error 1016 for the second hostname. After both connectors were stopped, both hostnames still failed DNS resolution, and the local page still returned HTTP 200. The open-to-closed transition remains unverified because the public hello page never loaded.

A further HTTP/2 retry registered successfully and passed Cloudflare’s connector DNS, QUIC, TCP and API checks. The assigned hostname `baseball-letters-sri-perspective.trycloudflare.com` returned NXDOMAIN from the local resolver, Cloudflare’s authoritative name server, and Google Public DNS while the connector was registered. After shutdown, the same hostname still returned NXDOMAIN and the local origin returned HTTP 200. No TLS verification settings were changed. These checks did not show a connector block on the current network.

The next network retry on December 23 also registered an HTTP/2 connection and passed connector prechecks. Authoritative and public DNS returned NXDOMAIN for `catch-eligible-hardcover-publications.trycloudflare.com` throughout the propagation check and after stopping the connector. The local origin again returned HTTP 200 before and after connector shutdown. This attempt did not produce usable open and closed browser captures.

For another capture attempt, first verify the public page from a phone. If the connector itself fails on Wi-Fi, switch the Mac to the iPhone’s Personal Hotspot, then start a fresh tunnel and capture both screenshots using the new hostname. For an independent connection comparison when already on a hotspot, switch to a trusted Wi-Fi network instead. [Apple Personal Hotspot instructions](https://support.apple.com/en-ie/guide/mac-help/mchl7403f0ee/mac/27) On macOS, if provisioning itself times out, the successful provisioning command was `GODEBUG=netdns=cgo cloudflared tunnel --url http://127.0.0.1:8080`.

## Required screenshot evidence

Three of the five required screenshots are included. The tunnel URL never resolved publicly, so the open and closed tunnel captures remain missing.

| Required evidence | Status |
| --- | --- |
| Phone view | [Included](screens/01-frontend-phone.png). The redesigned production site is visible in Safari on an iPhone, with the Pages address and 4G indicator. |
| Worker JSON | [Included](screens/02-worker-json.png). The production Worker shows `?dish=1` and its Hebrew JSON response. |
| Working button | [Included](screens/03-working-button.png). The production page shows **יש בזה אגוזים?** and the returned Hebrew answer beneath the lentil and pecan patties. |
| Tunnel open | Missing. Capture the public HTTPS `/hello.html` address and its running clock. |
| Tunnel closed | Missing. Stop cloudflared and capture the failure at the same public address. |

[Supplementary desktop view](screens/supplementary-desktop-view.png) shows the redesigned homepage in a desktop browser. It does not show the phone view or a returned button answer.

To capture the two tunnel screenshots in one session, run these in separate terminals from this folder:

```zsh
python3 -m http.server 8080 --bind 127.0.0.1 --directory local
```

```zsh
cloudflared tunnel --url http://127.0.0.1:8080
```

Check `http://127.0.0.1:8080/hello.html`, then append `/hello.html` to the HTTPS address printed by cloudflared. Capture the open screenshot first. Stop cloudflared with Ctrl-C and capture the closed screenshot at the same public URL. Confirm the loopback page still loads before stopping Python. Keep private account details out of the screenshots. [Cloudflare Quick Tunnel documentation](https://developers.cloudflare.com/pages/how-to/preview-with-cloudflare-tunnel/)

## Repository access

This repository contains the individual L10 project. Its public visibility lets the lecturer open it without a GitHub invitation. The tunnel demonstration and screenshot evidence are incomplete at publication.

## AI assistance

OpenAI Codex assisted with implementation, deployment, testing, troubleshooting and documentation. OpenAI ImageGen created the four menu photographs. See [ai-usage.md](ai-usage.md) for the division of work and the remaining student verification.

## Moodle handoff

Use the official Moodle Word template, enter your established eight-character ID and honest self-assessment, preserve the template layout, and export as `xxxxxxxx-L10.pdf` using your own ID. Submit the PDF individually through Moodle after confirming the repository and both live URLs are reachable. Check the deadline that applies to your attendance mode on Moodle.
