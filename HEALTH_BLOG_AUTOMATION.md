# 健康ブログ予約投稿（いざ横浜）
既存のブログ生成機構を利用して、**人が内容確認済みの記事のみ**を日本時間の予約日時以降に公開します。外部AI APIや月額契約は不要です。

## 仕組み
- 毎週月曜09:17（日本時間）に GitHub Actions が実行されます。実行が遅延する場合があります。
- `content/blog/posts/*.json` の `status: "approved"` かつ `scheduledAt` が到来した記事だけを `published` にします。
- HTML、トップページ用記事一覧を再生成して公開します。
- 日時前の記事、`draft` の記事、出典未確認の記事は公開しません。
- 記事原稿の作成や出典の真偽検証は自動で行いません。

## 記事を予約する
既存記事のJSON構造を参考に新しい `content/blog/posts/記事ID.json` を作成します。
従来の `publishedAt` と `updatedAt` は予約時点では省略可能です。新しい記事には、少なくとも次を指定します。

```json
{
  "status": "approved",
  "scheduledAt": "2027-01-04T09:00:00+09:00",
  "reviewedBy": "確認した担当者名",
  "reviewedAt": "2027-01-03"
}
```

これは**必要項目の抜粋**です。完全な記事には既存JSONの title、description、category、image、imageFilename、imageAlt、introduction、sections（6項目）、sources（title、https URL、checkedAt）、関連情報等が必要です。指定の画像ファイルも実際に `assets/` 配下に配置してください。

予約確定前は `status: "draft"`、内容と参考資料を確認してから `approved` に変更してください。誤情報・医学的断定・出典切れの確認は担当者の責任です。

## 動かし方
1. GitHubの Settings → Pages → Build and deployment → **Source: GitHub Actions** を選択（既存の「Deploy from a branch」から切替）。
2. Actions → Scheduled health blog publishing → Run workflow で初回テスト。
3. GitHub Actionsの権限やブランチ保護がコミットを拒否する場合はリポジトリ管理者が確認してください。
4. `https://marumarukamekame.github.io/marugameseiko/blog/` で公開結果を確認。

既存のブランチデプロイから GitHub Actions への切替前は、**この新しいワークフローによる公開は完了しません**。

## 手元での確認
```sh
node scripts/publish-scheduled.mjs
npm run blog:build
```

手動実行は期限到来済みの承認記事を公開状態に変更します。テストにはコピーした環境やテスト用ブランチを利用してください。
