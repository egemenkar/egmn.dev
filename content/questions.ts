// For visitors who type their question. The usual ways of asking come with the languages (src/languages/*.later.ts);
// here is what only fits this site. Loaded when someone starts to write, so its length costs the page nothing.
import type { Small, Ways } from '../src/types.ts'

/** Short answers without a button. The ones with a question of their own (`ask`) are on the list behind /. */
export const small: Small[] = [
  { id: 'name', answer: { en: 'Egemen Kar.', tr: 'Egemen Kar.' } },
  {
    id: 'place',
    ask: { en: 'Where do you live?', tr: 'Nerede yaşıyorsun?' },
    answer: { en: 'In Istanbul. I work remotely with the UK.', tr: 'İstanbul’da. İngiltere’yle uzaktan çalışıyorum.' },
  },
  {
    id: 'tools',
    ask: { en: 'Which technologies do you use?', tr: 'Hangi teknolojileri kullanıyorsun?' },
    answer: {
      en: 'TypeScript, Vue, Nuxt, React, Next.js, React Native and Node.js. The whole list is on [my profile](#profile).',
      tr: 'TypeScript, Vue, Nuxt, React, Next.js, React Native ve Node.js. Tamamı [profilimde](#profile).',
    },
  },
  { id: 'cv', answer: { en: 'My CV is at the bottom of [my profile](#profile).', tr: 'CV’m [profilimin](#profile) en altında.' } },
]

/** More ways of asking, by the id of a topic in chat.ts or of a small answer above. In any language, separated by commas. */
export const ways: Ways = {
  work: `yazılımcı mısın, helm nedir, helm ne, despatch nedir, the despatch company nedir, head of frontend ne demek,
    head of frontend ne yapar, are you a developer, what is helm, what is despatch, what is the despatch company,
    what does a head of frontend do`,
  journey: `denizden yazılıma nasıl geçtin, denizcilikten yazılıma nasıl geçtin, askerlikten yazılıma nasıl geçtin, yazılıma nasıl geçtin,
    yazılıma nasıl başladın, yazılıma ne zaman başladın, yazılımı nasıl öğrendin, nasıl yazılımcı oldun, neden yazılım,
    neden yazılıma geçtin, neden askerliği bıraktın, askerlikten neden ayrıldın, askeriyeden neden ayrıldın, ordudan neden ayrıldın,
    donanmadan neden ayrıldın, denizcilikten neden ayrıldın, asker miydin, asker misin, subay mıydın, deniz subayı mıydın,
    denizci misin, denizci miydin, rütben neydi, kaç yıldır yazılımcısın, kaç yıldır yazılım yapıyorsun,
    ne zamandır yazılım yapıyorsun, from the navy to software, how did you go from the navy to software,
    how did you get from the navy to software, how did you move from the navy to software, how did you get into software,
    how did you get into programming, how did you start programming, how did you start coding, how did you learn to code,
    how did you become a developer, why did you switch to software, why software, why did you leave the navy, were you in the navy,
    were you a naval officer, were you in the military, what was your rank, how long have you been coding,
    how long have you been a developer`,
  projects: `yoldayım aşkım, yoldayım aşkım nedir, yoldayım aşkım ne, rostershift, rostershift nedir, flickmark, flickmark nedir,
    focus fomo fast, focus fomo fast nedir, hukukta rag, hukukta rag nedir, legal rag nedir, on my way, what is on my way,
    what is rostershift, what is flickmark, what is focus fomo fast, legal rag, what is legal rag`,
  next: `hukuk mu okuyorsun, hukuk okuyor musun, neden hukuk, neden hukuk okuyorsun, hukuk nereden çıktı, avukat mısın, avukat mı olacaksın,
    avukat olacak mısın, fde nedir, forward deployed engineering nedir, forward deployed engineer nedir, legal engineering nedir,
    why law, why do you study law, why are you studying law, do you study law, are you studying law, are you a law student,
    are you a lawyer, will you be a lawyer, what is fde, what is forward deployed engineering, what is legal engineering`,
  place: `istanbulda mısın, istanbulda mı yaşıyorsun, do you live in istanbul`,
  tools: `hangi programlama dillerini biliyorsun, hangi yazılım dillerini biliyorsun, hangi yazılım dilini kullanıyorsun,
    react biliyor musun, vue biliyor musun, vue mu react mi, which programming languages do you know,
    what programming languages do you use, what do you code in, do you know react, do you know vue, vue or react, react or vue`,
}

/** Names that may stand next to a question without changing it. */
export const filler = 'egemen kar'
