# 成長の樹 / Growth Tree — GitHub Pages 公開用ファイル

## アップロードするファイル

GitHub のリポジトリ（`growth-tracker` リポジトリのルート、もしくは `gh-pages` ブランチの直下）に
以下の **2つだけ** をアップロードしてください。

- `index.html`
- `bundle.js`

`SkillTreeApp.jsx` / `icons.jsx` / `main.jsx` はソースコード（参考用）です。
GitHub Pages の動作には不要なので、アップロードしなくても問題ありません。

## 手順（GitHub の Web 画面からアップロードする場合）

1. リポジトリ `hodaka1243/growth-tracker` を開く
2. 既存のファイルがあれば削除、もしくは上書き
3. "Add file" → "Upload files" で `index.html` と `bundle.js` をドラッグ&ドロップ
4. "Commit changes" で保存
5. リポジトリの Settings → Pages で、公開ブランチが正しく設定されているか確認
6. 数分後に `https://hodaka1243.github.io/growth-tracker/` を開く

## データの保存について

このサイト版は、データをそのブラウザの localStorage に保存します。
claude.ai 上で記録したデータとは連動しません（最初はスターターの状態から始まります）。

同じブラウザ・同じ PC であれば、次回アクセス時もデータは保持されます。
別の PC やブラウザ、シークレットモードでは別データになります。

## 今後機能を追加したい場合

claude.ai のチャットで Claude に `SkillTreeApp.jsx` の改修を依頼し、
できあがったファイルをこのフォルダの `SkillTreeApp.jsx` と置き換えてから、
以下のコマンドで `bundle.js` を再生成してください（Node.js + esbuild が必要です）。

```
npm install esbuild react react-dom
npx esbuild --bundle --format=iife --minify --jsx=automatic \
  --define:process.env.NODE_ENV='"production"' \
  main.jsx --outfile=bundle.js
```

そのうえで `index.html` と新しい `bundle.js` を GitHub にアップロードし直せば反映されます。
