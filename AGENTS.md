<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## LicenseHub architecture
- Keep private plan operations in authenticated server functions and apply owner-based RLS, so client input cannot select another account.
- Store prices as integer cents and validate inputs with the shared plan schema to prevent rounding drift.
- Keep account data in Lovable Cloud; do not persist business data in browser storage.
- Display unconfigured payments, licenses and installers as unavailable; never substitute fictional activity for live records.
- Keep reusable dashboard presentation in src/components/licensehub and public sections as separate TanStack routes for direct navigation.
- Verify the Ed25519 signature of every Discord interaction over the raw body before parsing it or touching the database, because the endpoint is public.
- Create a guild-to-account link only from a signed Discord interaction that spends a one-time code; the app never writes guild ids itself, so nobody can claim a server they do not manage.
- Keep the phone app under expo/ on the same Lovable Cloud accounts and data as the web panel.

- Build installers only in GitHub Actions (.github/workflows/release.yml) from a v* tag and link downloads to the latest release, so every file offered is one that was really compiled.
- Keep the desktop shell in electron/ with public values only; it serves the web build locally and never carries private keys.
