/// <reference types="astro/client" />

interface ImportMetaEnv {
  /** 部署时注入的真实站点地址（可选，构建期使用） */
  readonly SITE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
