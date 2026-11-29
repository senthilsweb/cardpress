# import-register

Loads posts and articles from a folder of Markdown into a running CardPress through its API. See `docs/import-writing.md`.

```sh
npm install
node import.mjs --register <folder> --server http://127.0.0.1:8080 --token <key> --dry-run
node import.mjs --register <folder> --server http://127.0.0.1:8080 --token <key>
npm test
```

`--token` takes an API key or the server token (default `CARDPRESS_API_TOKEN`).

It reads only `linkedin-posts/<slug>/post.md` and `article-drafts/<slug>/<slug>.md` under the folder, and refuses to run against a server that has LinkedIn credentials.
