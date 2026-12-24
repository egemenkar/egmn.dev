// The conversation: what the page says first, and the questions with their answers.
// Links inside a text are written as [label](https://address), a link to the profile as [label](#profile).
import type { Text, Topic, Wording } from '../src/types.ts'
import { site } from './site.ts'

export const hello: Text = { en: 'Hi 👋', tr: 'Merhaba 👋' }
export const intro: Text[] = [
  {
    en: 'I’m Egemen. I live in Istanbul and I’m Head of Frontend at The Despatch Company.',
    tr: 'Ben Egemen. İstanbul’da yaşıyorum, The Despatch Company’de Head of Frontend’im.',
  },
  {
    en: 'Pick a question or type one, the answers are ready. Leave a message and it goes straight to my phone.',
    tr: 'Bir soru seç ya da yaz, cevapları hazır. Mesaj bırakırsan doğrudan telefonuma düşer.',
  },
]

/** In the order they are offered: the first few that have not been asked yet. */
export const topics: Topic[] = [
  {
    id: 'about',
    ask: { en: 'Who are you?', tr: 'Kimsin?' },
    answer: [
      {
        en: 'I started with software in 2018 and changed careers in 2021 to do it full time. Before that I spent about 20 years in the Turkish Navy, counting naval high school and the academy.',
        tr: 'Yazılıma 2018’de başladım, 2021’de kariyer değişikliğiyle tamamen bu alana geçtim. Öncesinde, askeri okullarla birlikte yaklaşık 20 yıllık Deniz Kuvvetleri geçmişim var.',
      },
      {
        en: 'These days I set the technical direction for frontend. I’m also in my final year of law school.',
        tr: 'Şimdi frontend’in teknik yönünü belirliyorum. Bir yandan da hukuk okuyorum, son sınıftayım.',
      },
      {
        en: 'Off the clock I build small web games and iOS apps. My wife and two daughters are the toughest playtesters.',
        tr: 'Boş vakitte ufak web oyunları ve iOS uygulamaları yapıyorum. En zor beğenen test ekibim eşim ve iki kızım.',
      },
    ],
  },
  {
    id: 'work',
    ask: { en: 'What do you do?', tr: 'Ne iş yapıyorsun?' },
    answer: [
      {
        en: 'I lead frontend at The Despatch Company, remotely with the UK. We build [Helm](https://helmwms.com/), order and warehouse management for e-commerce: orders, stock, picking and packing, courier labels, returns.',
        tr: 'The Despatch Company’de frontend’in başındayım, İngiltere’yle uzaktan çalışıyorum. [Helm](https://helmwms.com/)’i geliştiriyoruz. E-ticaret için sipariş ve depo yönetimi: siparişler, stok, toplama ve paketleme, kargo etiketleri, iadeler.',
      },
      {
        en: 'My part is architecture, performance, the design system, testing and mentoring. We build AI-natively as a team, and I make sure our agentic workflows fit together, from the CLI to code review.',
        tr: 'Bana düşen kısım mimari, performans, tasarım sistemi, test ve mentorluk. Ekipçe AI-native geliştiriyoruz. Ben de CLI’dan kod incelemesine, agent’larla yürüyen süreçlerin uyumlu gitmesini sağlıyorum.',
      },
    ],
  },
  {
    id: 'journey',
    ask: { en: 'From the navy to software?', tr: 'Denizden yazılıma nasıl geçtin?' },
    answer: [
      { en: 'It was a long way round. The short version:', tr: 'Biraz uzun bir yol. Kısası şöyle:' },
      {
        steps: [
          { when: '2002', what: { en: 'Naval High School, Heybeliada', tr: 'Deniz Lisesi, Heybeliada' } },
          { when: '2006', what: { en: 'Naval Academy, shipbuilding engineering', tr: 'Deniz Harp Okulu, gemi inşa mühendisliği' } },
          { when: '2010', what: { en: 'Supply officer: logistics, payroll, tenders', tr: 'İkmal subayı: lojistik, maaşlar, ihaleler' } },
          { when: '2018', what: { en: 'First steps in software', tr: 'Yazılımla tanışma' } },
          { when: '2021', what: { en: 'Left the navy for software', tr: 'Denizcilikten yazılıma geçiş' } },
          { when: '2022', what: { en: 'Frontend Developer, RIGHTYON', tr: 'Frontend Developer, RIGHTYON' } },
          { when: '2023', what: { en: 'Senior Frontend Developer, The Despatch Company', tr: 'Senior Frontend Developer, The Despatch Company' } },
          { when: '2025', what: { en: 'Head of Frontend', tr: 'Head of Frontend' } },
        ],
      },
      {
        en: 'My last posting was on a navy ship. Software won, and in 2021 I left the navy by my own choice, as a lieutenant.',
        tr: 'Son tayinim bir askeri gemiyeydi. Yazılım ağır bastı, 2021’de yüzbaşı rütbesindeyken kendi isteğimle ayrıldım.',
      },
    ],
  },
  {
    id: 'projects',
    ask: { en: 'What have you built?', tr: 'Neler yaptın?' },
    answer: [
      { en: 'Outside work, mostly small things:', tr: 'İş dışında daha çok ufak şeyler:' },
      {
        rows: [
          { label: 'bubblefolio', note: { en: 'Open source, this site runs on it', tr: 'Açık kaynak, bu site onunla çalışıyor' }, href: 'https://egemenkar.github.io/bubblefolio/' },
          { label: { en: 'On My Way', tr: 'Yoldayım Aşkım' }, note: { en: 'Istanbul-themed web game and iOS app', tr: 'İstanbul temalı web oyunu ve iOS uygulaması' }, href: { en: 'https://yoldayimaskim.space.fast/en/', tr: 'https://yoldayimaskim.space.fast/' } },
          { label: 'RosterShift', note: { en: 'Shift planning, iOS', tr: 'Vardiya planlama, iOS' }, href: 'https://apps.apple.com/app/id6759160894' },
          { label: 'FlickMark', note: { en: 'Movie watchlist, iOS', tr: 'Film izleme listesi, iOS' }, href: 'https://apps.apple.com/app/id6747580843' },
          { label: 'Focus Fomo Fast', note: { en: 'App blocker, iOS', tr: 'Uygulama kilidi, iOS' }, href: 'https://apps.apple.com/app/id6796708049' },
          { label: { en: 'Legal RAG', tr: 'Hukukta RAG' }, note: { en: 'Ongoing / Lab, nothing to demo yet', tr: 'Devam ediyor / Lab, henüz demo yok' } },
        ],
      },
    ],
  },
  {
    id: 'next',
    ask: { en: 'What’s next?', tr: 'Sırada ne var?' },
    answer: [
      {
        en: 'I’m finishing law school at Selçuk University. Software and law started as two roads, and they are turning into one.',
        tr: 'Selçuk Üniversitesi’nde hukuk fakültesini bitiriyorum. Yazılım ve hukuk iki ayrı yoldu, giderek tek yola dönüşüyor.',
      },
      {
        en: 'So in the coming years: forward deployed engineering, next to the people who have the problem. And legal engineering, with code, models and law on one table.',
        tr: 'Önümüzdeki yıllarda iki şey var. Forward deployed engineering (FDE), yani çözümü sorunu yaşayanların yanında kurmak. Bir de legal engineering: kod, modeller ve hukuk aynı masada.',
      },
    ],
  },
  {
    id: 'links',
    ask: { en: 'Where else can I find you?', tr: 'Başka nerede varsın?' },
    answer: [
      { en: 'Here:', tr: 'Buralarda:' },
      { rows: site.links },
    ],
  },
]

/** Texts of the interface that should sound different here. All of them are in src/languages/. */
export const wording: Wording = {
  message: { en: 'Message Egemen', tr: 'Egemen’e yaz' },
}
