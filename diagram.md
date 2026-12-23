# L10 request flow

```mermaid
sequenceDiagram
    participant Phone as Phone browser
    participant Pages as Cloudflare Pages frontend
    participant Worker as Cloudflare Worker
    Phone->>Pages: HTTPS GET /
    Pages-->>Phone: Hebrew HTML, CSS and JavaScript
    Note over Phone: Reader taps יש בזה אגוזים?
    Phone->>Worker: HTTPS GET /?dish=1
    Worker-->>Phone: Hebrew JSON and CORS header
    Note over Phone: Frontend displays the response under the button
```
