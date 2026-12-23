/*
 * WORKS 案例轮播数据（中文注释）
 * ------------------------------------------------------------
 * 【如何增加轮播图】
 *   复制下面 { ... } 这一块，粘贴到数组的下一行，改 image / name / tags 即可。
 *   图片放到 assets/images/ 目录，image 写相对路径。
 * 【如何删除轮播图】
 *   删掉对应的 { ... } 这一块（至少保留 1 项）。
 * 【字段说明】
 *   image : 案例截图路径（必填）
 *   name  : 客户名称（显示在卡片下方）
 *   tags  : 标签数组，可写 1 个或多个
 *   link  : 点击卡片打开的地址；留空则默认打开 image 大图
 * ------------------------------------------------------------
 * 保存后刷新页面即可，滚动距离会自动按卡片数量重新计算。
 */
window.WORKS_ITEMS = [
  {
    image: 'assets/images/case-fukkou.jpg',
    name: '株式会社 富康 様',
    tags: ['企業サイト', '障がい者グループホーム'],
    link: ''
  },
  {
    image: 'assets/images/case-beladesign.jpg',
    name: '株式会社belaDESIGN 様',
    tags: ['企業サイト', 'CAMERICH'],
    link: ''
  },
  {
    image: 'assets/images/case-kawaga.jpg',
    name: '川雅株式会社 様',
    tags: ['企業サイト', 'ペット向けスマートデバイスブランド'],
    link: ''
  },
  {
    image: 'assets/images/work-biz-4.jpg',
    name: '健康管理アプリ「逆糖医生」',
    tags: ['医療システム', 'スマホアプリ'],
    link: ''
  },
  {
    image: 'assets/images/work-biz-5.jpg',
    name: 'スマホ見守りアプリ「Mimamori」',
    tags: ['医療システム', 'Webシステム'],
    link: ''
  },
  {
    image: 'assets/images/work-biz-6.jpg',
    name: 'ドール専門店 LINE会員アプリ',
    tags: ['LINEミニアプリ', 'EC・会員サービス'],
    link: ''
  },
  {
    image: 'assets/images/work-biz-1.jpg',
    name: '病院向け業務管理（OA）システム',
    tags: ['業務効率化', 'スマホアプリ'],
    link: ''
  },
  {
    image: 'assets/images/work-biz-2.jpg',
    name: '血液透析管理システム',
    tags: ['医療システム', 'Webシステム'],
    link: ''
  },
  {
    image: 'assets/images/work-biz-3.jpg',
    name: 'ミリ波レーダー見守り介護プラットフォーム',
    tags: ['介護システム', 'Webシステム'],
    link: ''
  }
];
