// The privacy notice (aydınlatma metni, KVKK article 10), served as its own page.
// It describes what api/message.ts really does: change both together, and noticeVersion in site.ts.
import type { Notice, Summary } from '../src/types.ts'
import { site } from './site.ts'

const mailbox = `${site.email.user} [at] ${site.email.host}`

/** What it comes down to, on a page of its own. Four points, one for each icon in src/documents.ts. */
export const summary: Summary = {
  tr: {
    title: 'Sohbet sende kalır, mesajın bana gelir',
    points: [
      'Sohbet kendi tarayıcında durur, bana gelmez.',
      'Mesaj gönderirsen mesajın ve e-postan Telegram üzerinden bana ulaşır.',
      'Çerez kullanmıyorum.',
      'Sohbeti profil sayfamın altından istediğin an silebilirsin.',
    ],
    more: 'Aydınlatma metni',
  },
  en: {
    title: 'The chat stays with you, your message comes to me',
    points: [
      'The chat stays in your own browser. It is not sent to me.',
      'If you send a message, it reaches me through Telegram, together with your email address.',
      'I do not use cookies.',
      'You can delete the chat at any time, at the bottom of my profile page.',
    ],
    more: 'Privacy notice',
  },
}

export const privacy: Notice = {
  tr: {
    title: 'Aydınlatma metni',
    date: `Sürüm: ${site.noticeVersion}`,
    sections: [
      ['Kim topluyor?', `Bu site kişisel sitem. Veri sorumlusu benim, Egemen Kar. Bana ${mailbox} adresinden ulaşabilirsin.`],
      ['Hangi veriler, ne için?', 'Bana yazdığında mesajını ve e-posta adresini alırım; tek amacım sana cevap vermek. Onay verdiğin tarih, bu metnin sürümü ve sayfayı hangi dilde açtığın da mesajla birlikte gelir. Adresini yanlış yazdıysan söyleyebilmek için sunucu, alan adının e-posta kabul edip etmediğine bakar. Spam’i önlemek için IP adresin kısa bir süre sunucunun geçici belleğinde durur, ben kaydetmem. Siteyi barındıran Vercel, IP adresini kendi teknik kayıtlarında ayrıca işleyebilir.'],
      ['Kutuyu işaretleyince neye onay veriyorsun?', 'Üç şeye açık rıza verirsin: mesajının ve e-posta adresinin sana cevap vermem için işlenmesine, Telegram üzerinden yurt dışına aktarılmasına ve sohbetin 30 gün kendi tarayıcında saklanmasına. Onay vermek zorunda değilsin; vermezsen mesajın gönderilmez ve bana hiçbir şey ulaşmaz.'],
      ['Nasıl ve hangi hukuki sebeple?', 'Veriler sitedeki sohbet kutusundan, elektronik yolla toplanır. Mesajın ve adresin açık rızana (KVKK m. 5/1), IP adresinin kısa süreli kullanımı siteyi kötüye kullanıma karşı koruma konusundaki meşru menfaatime (m. 5/2-f) dayanır.'],
      ['Kime aktarılıyor?', 'Mesajın bana Telegram üzerinden gelir, site de Vercel’in sunucularında çalışır. İkisinin de sunucuları Türkiye dışındadır; aktarım açık rızana dayanır (m. 9). Başka kimseyle paylaşmam. Bu site mesajının bir kopyasını tutmaz.'],
      ['Yurt dışına aktarımın riski', 'Verilerin gittiği ülkede Türkiye’deki kadar korunmayabilir. Oradaki kurumlar yerel yasalara göre verilere erişmek isteyebilir, haklarını orada kullanman da daha zor olabilir. Bunu istemezsen kutuyu işaretleme; bana yukarıdaki adresten e-posta yazabilirsin.'],
      ['Hakların', `KVKK’nın 11. maddesine göre verilerinin işlenip işlenmediğini öğrenebilir, düzeltilmesini ya da silinmesini isteyebilir, işlemeye itiraz edebilir ve zararın varsa giderilmesini talep edebilirsin. Onayını da istediğin an geri alabilirsin. Bunun için ${mailbox} adresine yazman yeterli.`],
      ['Tarayıcında ne saklanıyor?', 'Çerez kullanmıyorum. Sohbet, bu sayfaya gidip dönünce kaybolmasın diye kendi tarayıcında durur ve sekmeyi kapatınca silinir. Onay verip mesaj gönderirsen sohbet, yazdığın e-posta adresiyle birlikte son ziyaretinden sonra 30 gün saklanır; süresi dolan kayıt siteyi bir daha açtığında silinir. Bu kayıt bana gelmez. Profil sayfamın en altındaki “Sohbeti temizle” düğmesiyle istediğin an silebilirsin; bu, bana ulaşmış mesajları silmez. Dili kendin değiştirirsen bu seçim de tarayıcında kalır, süresi yoktur; tarayıcının site verilerini silince gider.'],
      ['Ziyaret sayıları', 'Siteye kaç kişinin geldiğini Simple Analytics ile, çerez kullanmadan ölçüyorum. Bu hizmet açtığın sayfayı, hangi siteden geldiğini, saat diliminden ülkeni, dilini, tarayıcı ve cihaz türünü, ekran ve pencere boyutunu, sayfada ne kadar kaldığını ve ne kadar kaydırdığını kaydeder. IP adresini kaydetmez; yazdıkların ve e-posta adresin ona gönderilmez.'],
    ],
  },
  en: {
    title: 'Privacy notice',
    date: `Version: ${site.noticeVersion}`,
    sections: [
      ['Who collects it?', `This is my personal site. The data controller is me, Egemen Kar. You can reach me at ${mailbox}.`],
      ['Which data, and why?', 'When you write to me I receive your message and your email address, for one purpose: to reply. The date of your consent, the version of this notice and the language of the page arrive with the message. The server looks up whether the domain of your address accepts mail, so that it can tell you about a typing mistake. To keep spam out, your IP address stays in the server’s temporary memory for a short time; I do not save it. Vercel, which hosts the site, may also process it in its own technical logs.'],
      ['What do you agree to when you tick the box?', 'You give explicit consent to three things: your message and email address being processed so that I can reply, their transfer abroad through Telegram, and the chat being kept in your own browser for 30 days. You do not have to agree; if you do not, your message is not sent and nothing reaches me.'],
      ['How, and on what legal basis?', 'The data comes from the chat box on this site, electronically. Your message and address are processed on the basis of your explicit consent (Turkish data protection law, KVKK, art. 5/1), the short use of your IP address on my legitimate interest in protecting the site from abuse (art. 5/2-f).'],
      ['Who receives it?', 'Your message reaches me through Telegram, and the site runs on Vercel. Both have their servers outside Turkey; the transfer is based on your explicit consent (art. 9). I share it with nobody else. This site keeps no copy of your message.'],
      ['The risk of sending it abroad', 'Your data may be less protected in the country it goes to than it is in Turkey. Authorities there may ask for access under local law, and using your rights there may be harder. If you do not want that, leave the box unticked and send me an email at the address above.'],
      ['Your rights', `Under article 11 of the KVKK you can ask whether your data is processed, have it corrected or deleted, object to the processing, and claim compensation for damage. You can also withdraw your consent at any time. Writing to ${mailbox} is enough.`],
      ['What is stored in your browser?', 'I do not use cookies. The chat stays in your own browser, so that it is still there when you come back from this page, and is deleted when you close the tab. If you give your consent and send a message, the chat and the email address you entered are kept for 30 days after your last visit; an expired copy is deleted the next time you open the site. This copy is not sent to me. You can delete it at any time with the “Clear chat” button at the bottom of my profile page; that does not delete messages that already reached me. If you switch the language yourself, that choice is kept in your browser, too, without an end date; it goes when you delete the site data in your browser.'],
      ['Visitor numbers', 'I count visits with Simple Analytics, without cookies. It records the page you open, the site you came from, your country (from the time zone), your language, the type of browser and device, the screen and window size, how long you stay and how far you scroll. It does not record your IP address, and what you write and your email address are not sent to it.'],
    ],
  },
}
