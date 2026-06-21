import React from "react";
import { createRoot } from "react-dom/client";
import SkillTreeApp from "./SkillTreeApp.jsx";

// ============================================================
// window.storage シム（claude.ai専用APIをブラウザのlocalStorageで再現する）
// ------------------------------------------------------------
// SkillTreeApp.jsx 本体は一切変更していない。
// claude.ai上のwindow.storage.get/setと同じ振る舞い（戻り値の形、
// 「存在しないキーはエラーを投げる」という仕様）をlocalStorageの上に
// 再現することで、本体コードをそのまま動かしている。
// 全データは "skilltree:" プレフィックスを付けて1つのlocalStorageキーの
// 名前空間にまとめている。
// ============================================================

const NS_PREFIX = "skilltree-local:";

window.storage = {
  async get(key, shared) {
    const raw = localStorage.getItem(NS_PREFIX + key);
    if (raw === null) {
      // claude.aiのwindow.storageは存在しないキーへのアクセスでエラーを投げる仕様。
      // 本体コードはこれをtry/catchで前提にしているため、同じ挙動に合わせる。
      throw new Error(`Key "${key}" not found`);
    }
    return { key, value: raw, shared: !!shared };
  },
  async set(key, value, shared) {
    try {
      localStorage.setItem(NS_PREFIX + key, value);
      return { key, value, shared: !!shared };
    } catch (e) {
      // 容量超過などで保存に失敗した場合はnullを返す（本体コードの想定どおり）
      console.error("localStorage set failed", e);
      return null;
    }
  },
  async delete(key, shared) {
    const existed = localStorage.getItem(NS_PREFIX + key) !== null;
    localStorage.removeItem(NS_PREFIX + key);
    return existed ? { key, deleted: true, shared: !!shared } : null;
  },
  async list(prefix = "", shared) {
    const keys = [];
    for (let i = 0; i < localStorage.length; i++) {
      const fullKey = localStorage.key(i);
      if (fullKey && fullKey.startsWith(NS_PREFIX)) {
        const bare = fullKey.slice(NS_PREFIX.length);
        if (bare.startsWith(prefix)) keys.push(bare);
      }
    }
    return { keys, prefix, shared: !!shared };
  },
};

const root = createRoot(document.getElementById("root"));
root.render(React.createElement(SkillTreeApp));
