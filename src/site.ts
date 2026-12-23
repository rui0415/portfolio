// サイト全体の文言はこのファイルで編集する。作品は src/content/works/ にある。

export const categoryIds = ['research', 'personal', 'team', 'activity'] as const;
export type Category = (typeof categoryIds)[number];

export const categories: Record<Category, string> = {
  research: '研究',
  personal: '個人開発',
  team: 'チーム開発',
  activity: '外部活動',
};

export const site = {
  title: '赤間瑠衣 ポートフォリオ',
  description: '赤間瑠衣のポートフォリオ。AIの研究と、Webアプリやゲームの開発をまとめています。',
  /** true の間は検索エンジンに載らない。完成したら false にする */
  noindex: true,

  name: '赤間 瑠衣',
  nameEn: 'Rui Akama',
  catch: 'AIを研究し、ゲームをつくる。',

  /** トップの盤面に出る文字。クリックするたびに次へ切り替わる。narrow はスマホ用の改行 */
  board: [
    { wide: ['赤間瑠衣'], narrow: ['赤間', '瑠衣'] },
    { wide: ['RUI AKAMA'], narrow: ['RUI', 'AKAMA'] },
  ],

  about: [
    '東洋大学 情報連携学部（INIAD）を卒業し、いまは修士研究で、大規模AIモデルを分割して学習させる「局所学習」を分析しています。',
    '研究のかたわら、オセロやマインスイーパーなど、ブラウザで遊べるゲームをつくってきました。',
  ],
  skills: [
    { group: '開発', items: ['TypeScript', 'React', 'Next.js', 'Unity', 'ChatGPT API'] },
    { group: '研究', items: ['深層強化学習', '拡散モデル', '局所学習', 'AIエージェント'] },
  ],

  awards: [
    {
      when: '2025年度',
      title: '情報連携学部 卒業生表彰',
      url: 'https://www.iniad.org/blog/2026/03/23/post-3810/',
    },
    {
      when: '2025年',
      title: '東洋大学 学業成績優秀者奨学金 採用',
      url: 'https://www.iniad.org/blog/2025/06/25/post-3305/',
    },
  ],
  internships: [
    {
      when: '6日間',
      title: 'ブレインパッド',
      note: 'データサイエンティスト職。ビジネス課題を分析で解決するプロセスを体験',
    },
    { when: '2日間', title: 'ソーバル', note: '組込み。顔追従カメラの開発を体験' },
    { when: '2日間', title: 'HRBrain', note: 'アイデアソンに参加' },
  ],

  /** メールやSNSを足すときは { label, url } を追加する。メールの url は mailto:〜 */
  contacts: [{ label: 'GitHub', url: 'https://github.com/rui0415' }],
};
