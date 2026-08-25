# support-desk

Zendesk-lite help desk: **tickets**, **agent assignment**, **SLA tracking**, a **knowledge base stub**, and an **email notification stub** (logged in-memory, not sent).

Next.js app with in-memory store. Built to learn support workflows without wiring SendGrid.

## Run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Submit a ticket, assign it to Support Bot, resolve it, and check the email stub log.

## SLA rules

| Priority | Due in |
|----------|--------|
| low | 72 hours |
| medium | 48 hours |
| high | 24 hours |
| urgent | 4 hours |

Tickets past due show a red SLA breach badge.

## API

| Route | Description |
|-------|-------------|
| `GET/POST /api/tickets` | List / create tickets |
| `PATCH /api/tickets/:id` | Assign agent or change status |
| `GET /api/meta` | Agents + KB articles |
| `GET /api/emails` | Email stub log |

## Tests

```bash
npm test
```

## License

MIT — see [LICENSE](LICENSE).
