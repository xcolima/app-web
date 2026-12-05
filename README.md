# app-web

React, TypeScript, Tailwind CSS and shadcn/ui.

    pnpm install
    pnpm dev        # http://localhost:5173, proxies /api to b2b-bff on port 8080
    pnpm build

Screens: catalog, cart (one per store), order payment and order list. Orders need `b2b-oms`
and Kafka running.

Demo account: `pepito@demo.test`, password `colima-demo`.
