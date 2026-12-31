# Room server for Watch together

A Cloudflare Worker with one Durable Object per room. [room.js](room.js) holds the rules and [worker.js](worker.js) the connections. The [design](../docs/watch-together.md) explains the behaviour.

## Run it on this computer

```sh
npx wrangler dev -c server/wrangler.jsonc --port 8790
```

`npm test` covers the rules, and two copies of the app that share them.

## Put it online

Publishing needs the account owner's approval.

1. Run `npx wrangler deploy -c server/wrangler.jsonc`.
2. Put the printed `https://` address in `roomServer` at the top of [together.js](../app/together.js).
3. Build the app again. Without an address, the app hides Watch together.

## What it stores

The title, position, play state, profile names and a random token per person. A room is deleted when it ends, or three hours after the last person leaves. Internet addresses are used only to limit requests to 30 a minute.
