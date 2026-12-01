// セキュリティテスト専用の手元サーバ。アプリのコードは変えず、127.0.0.1 だけで待つ（同じ Wi-Fi から入れないため）。
// 仮想端末からは http://10.0.2.2:3100 で届く。DB はメモリの上だけ（MOCK_PERSIST=0）。
// 起動: MOCK=1 MOCK_PERSIST=0 で、sp_2602-sectest-build の tsx から実行する。
import { serve } from "@hono/node-server";
import app from "../src/server/app.js";
import { db } from "../src/server/db/index.js";
import { isMock } from "../src/server/env.js";

if (process.env.DATABASE_URL) {
  console.error("DATABASE_URL が入っています。テストは手元の DB だけで行うので止めます");
  process.exit(1);
}
const port = Number(process.env.PORT ?? 3100);
serve({ fetch: app.fetch, port, hostname: "127.0.0.1" }, (info) => {
  db().then(
    () => console.log(`テスト用サーバ: http://127.0.0.1:${info.port}（MOCK=${isMock() ? "1" : "なし"}・メモリの DB）`),
    (error) => {
      console.error("DB を開けませんでした:", error);
      process.exit(1);
    },
  );
});
