# AI健康ブログの自動草稿作成
毎週水曜09:35（日本時間）にGitHub Modelsを使って、選定済みテーマから1本だけ草稿を作成します。記事はstatus=draftで保存され、**自動公開されません**。
テーマは content/blog/ai-topics.json に登録されています。出典の原文照合はAIではなく編集担当者が行います。AIが公的資料を直接閲覧するわけではありません。
手動実行は Actions → AI health draft generator → Run workflow です。
草稿を確認し、本文と参照先を照合し、画像を配置した後、sourcesのcheckedAt、reviewedBy、reviewedAt、scheduledAt（+09:00）を記入してstatus=approvedにすれば予約投稿機構が扱います。
GitHub Modelsの提供状況、アクセス権、無料枠によりAI実行が失敗する場合があります。課金設定は変更していません。