// English: what is only needed once someone writes, on the 404 page and on the pages next to the chat.
import type { Answers, Ways } from './types.ts'

export const en = {
  name: 'English',
  /** For og:locale. */
  locale: 'en_US',
  /** The first words on the 404 page, after hello. */
  lost: 'There is no page at this address, but you came to the right place.',
  /** The answer to everything that is not recognised. It has to name / and the button (`leave`). */
  sorry: 'Sorry, only certain questions have an answer here. This isn’t an AI chatbot 🙂 Type / to see them all.\n\nIf you meant it as a message to me, pick “I’d like to leave a message” and I’ll get it.',
  /** After too many messages in a row, see api/message.ts. {min} is replaced. */
  busy: 'You’re writing a lot in a short time. Wait {min} min, then press “Try again” and I’ll get this one.',
  /** The address looks fine, but its domain takes no mail. */
  unreachable: 'No mail arrives at that address. Could you check it?',
  /** Stands between two questions in one message. */
  and: 'and',
  /** Says nothing about what is being asked. */
  filler: 'hi hello hey please so',
  pages: {
    back: 'Back to the chat',
    clear: 'Clear chat',
    clearSure: 'Clear this chat from your browser? Messages that already reached me stay with me.',
    about: 'About',
    jobs: 'Experience',
    schools: 'Education',
    tools: 'What I work with',
    now: 'today',
    /** At the bottom of the page about the chat; the part in brackets links to the project. */
    made: 'Made with [bubblefolio]',
  },
  /** Small answers that fit everybody. A site can bring its own in content/questions.ts, by the same name. */
  small: {
    hello: { answer: 'Hi there! Type your question or pick one below.' },
    thanks: { answer: 'You’re welcome.' },
    bot: { ask: 'Are you a bot?', answer: 'No AI here 🙂 These answers were written in advance. If you leave a message, I read it myself.' },
    contact: { ask: 'How can I reach you?', answer: 'The easiest way is right here: pick “I’d like to leave a message” and I’ll write back by email. My address is also on [my profile](#profile).' },
  } as Answers,
  /**
   * Ways of asking, by topic. They count only for the topics a site really has. Capitals, accents, question marks,
   * small typing errors and the words in `filler` make no difference. What only fits one person goes into
   * content/questions.ts.
   */
  ways: {
    about: `who are you, who r u, who are u, who is this, who is, who is he, tell me about yourself, tell me about you,
      tell me something about yourself, about you, about yourself, introduce yourself, can you introduce yourself, what is your story,
      what are your hobbies, hobbies, what do you do for fun, what do you do in your free time`,
    work: `what do you do, what do u do, what do you do for a living, what do you do for work, what is your job, your job, where do you work,
      who do you work for, which company do you work for, what are you working on, what do you work on, what are you doing,
      what is your role, what is your position, what is your profession, tell me about your work, tell me about your job`,
    journey: `how did you switch careers, why did you change careers, why did you leave, your career, tell me about your career, your experience,
      what is your experience, what is your background, your background, how many years of experience do you have, where did you study,
      what did you study, what is your education, your education`,
    projects: `what have you built, what have you made, what have you done, what did you build, what did you make, projects, your projects,
      show me your projects, show me your work, tell me about your projects, what are your projects, side projects,
      do you have side projects, portfolio, your portfolio, your apps, what apps have you made, which apps have you built, your games,
      have you made any games`,
    next: `what is next, next, what are your plans, your plans, future plans, what are your goals, are you a student, what do you study,
      where do you study, what are you studying`,
    links: `linkedin, github, twitter, where else can i find you, where can i find you, where can i follow you, how can i follow you,
      social media, socials, your socials, your linkedin, do you have linkedin, are you on linkedin, your github, do you have a github,
      are you on github, your twitter, are you on twitter, are you on x`,
    write: `i would like to leave a message, i want to leave a message, i want to leave you a message, i want to send a message,
      i want to send you a message, can i leave a message, can i send you a message, leave a message, send a message, message`,
    hello: `test, hiya, good morning, good afternoon, good evening, how are you, how are you doing, how r u, how is it going, what is up, sup,
      yo, are you there, anyone there`,
    thanks: `thanks, thanks a lot, thank you, thank you very much, thx`,
    bot: `are you a bot, are you bot, are you a robot, are you ai, are you an ai, are you chatgpt, are you real, are you human,
      are you a human, are you a real person, is this a bot, is this ai, is this an ai, is this chatgpt, is this really you,
      am i talking to a bot`,
    name: `what is your name, your name`,
    place: `where do you live, where are you, where are you based, which city do you live in, do you work remotely`,
    tools: `stack, tech stack, your stack, what is your stack, what is your tech stack, which technologies do you use,
      what technologies do you use, what technologies do you know, skills, your skills, what are your skills`,
    cv: `cv, resume, your cv, your resume, do you have a cv, do you have a resume, can i see your cv, can i see your resume, download cv,
      send me your cv`,
    contact: `contact, how can i contact you, how do i contact you, how can i reach you, how do i reach you, email, your email, email address,
      what is your email, what is your email address, your phone number, what is your phone number`,
  } as Ways,
}
export type LanguageLater = typeof en
