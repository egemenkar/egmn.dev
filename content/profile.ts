// The profile, opened from the picture and name above the chat. Dates and titles follow the CV (cv/cv.html).
import type { Profile } from '../src/types.ts'

export const profile: Profile = {
  about: [
    {
      en: 'I’m an engineering leader with a frontend foundation. As Head of Frontend at The Despatch Company, I help shape how we design, build and deliver products for e-commerce and logistics, together with the product, design and backend teams.',
      tr: 'Frontend kökenli bir mühendislik yöneticisiyim. The Despatch Company’de Head of Frontend olarak e-ticaret ve lojistik ürünlerimizi nasıl tasarlayıp geliştirdiğimize yön veriyorum; ürün, tasarım ve backend ekipleriyle yan yana çalışıyorum.',
    },
    {
      en: 'AI-assisted development has become a central part of how I work. I use LLM-powered tools and agentic coding workflows from clarifying requirements to building, testing and reviewing. I stay accountable for the technical decisions and the quality of what we ship.',
      tr: 'AI destekli geliştirme, çalışma biçimimin merkezinde. İhtiyacı netleştirmekten kodlamaya, testten incelemeye kadar LLM tabanlı araçlar ve agent’larla çalışıyorum. Teknik kararların ve ortaya çıkan işin sorumluluğu yine bende.',
    },
    {
      en: 'I was a naval officer for 11 years. In 2021 I left by my own choice and moved to software. I hold a degree in Management Information Systems and am completing a law degree, so I look at engineering from the business and legal side too.',
      tr: '11 yıl deniz subaylığı yaptım, 2021’de kendi isteğimle ayrılıp yazılıma geçtim. Yönetim Bilişim Sistemleri mezunuyum, hukuk fakültesinde de son sınıftayım. Bu yüzden mühendisliğe iş ve hukuk tarafından da bakıyorum.',
    },
  ],
  jobs: [
    {
      company: 'The Despatch Company',
      place: { en: 'UK, remote', tr: 'İngiltere, uzaktan' },
      roles: [
        {
          title: 'Head of Frontend',
          from: '2025-02',
          what: {
            en: 'Frontend architecture, performance and coding standards. I mentor and manage the frontend developers, and write code alongside them.',
            tr: 'Frontend mimarisi, performans ve kod standartları. Frontend geliştiricilerini yönetiyor, mentorluk yapıyorum. Ekiple birlikte kod da yazıyorum.',
          },
        },
        {
          title: 'Senior Frontend Developer',
          from: '2023-04',
          to: '2025-02',
          what: {
            en: 'Order processing and shipping screens for e-commerce companies and warehouses, with Nuxt and Vue.',
            tr: 'E-ticaret firmaları ve depolar için sipariş ve kargo ekranları, Nuxt ve Vue ile.',
          },
        },
      ],
    },
    {
      company: 'RIGHTYON',
      place: { en: 'Istanbul', tr: 'İstanbul' },
      roles: [{
        title: 'Frontend Developer',
        from: '2022-01',
        to: '2023-04',
        what: {
          en: 'A vehicle tracking web app in Vue, part of its React Native app, a CRM and landing pages.',
          tr: 'Vue ile araç takip uygulaması, React Native uygulamasının bir kısmı, bir CRM ve tanıtım sayfaları.',
        },
      }],
    },
    {
      company: { en: 'Independent projects', tr: 'Bağımsız projeler' },
      place: { en: 'Istanbul', tr: 'İstanbul' },
      roles: [{
        title: 'Full Stack Web Developer',
        from: '2018-04',
        to: '2022-01',
        what: {
          en: 'Web apps with MongoDB, Express, React and Node.js, and WordPress sites.',
          tr: 'MongoDB, Express, React ve Node.js ile web uygulamaları, WordPress siteleri.',
        },
      }],
    },
    {
      company: { en: 'Turkish Navy', tr: 'Deniz Kuvvetleri' },
      roles: [{
        title: { en: 'Supply officer', tr: 'İkmal subayı' },
        from: '2010',
        to: '2021',
        what: { en: 'Logistics, payroll and tenders.', tr: 'Lojistik, maaşlar ve ihaleler.' },
      }],
    },
  ],
  schools: [
    { name: { en: 'Selçuk University', tr: 'Selçuk Üniversitesi' }, degree: { en: 'Law, bachelor’s degree', tr: 'Hukuk, lisans' }, year: { en: 'Final year', tr: 'Son sınıf' } },
    { name: { en: 'Anadolu University', tr: 'Anadolu Üniversitesi' }, degree: { en: 'Management Information Systems, B.Sc.', tr: 'Yönetim Bilişim Sistemleri, lisans' }, year: '2026' },
    { name: { en: 'Atatürk University', tr: 'Atatürk Üniversitesi' }, degree: { en: 'Computer Programming, associate degree', tr: 'Bilgisayar Programcılığı, ön lisans' }, year: '2023' },
    { name: { en: 'Naval Academy', tr: 'Deniz Harp Okulu' }, degree: { en: 'Naval Architecture and Marine Engineering, B.Sc.', tr: 'Gemi İnşa ve Gemi Makineleri Mühendisliği, lisans' }, year: '2010' },
    { name: { en: 'Naval High School', tr: 'Deniz Lisesi' }, degree: { en: 'Heybeliada', tr: 'Heybeliada' }, year: '2006' },
  ],
  cv: { file: '/egemen-kar-cv.pdf', about: { en: 'PDF, 98 KB', tr: 'PDF, 98 KB, İngilizce' } },
  tools: 'TypeScript, Vue, Nuxt, React, Next.js, React Native, Node.js, GraphQL, Tailwind CSS, Vite, Vitest, Cypress',
}
