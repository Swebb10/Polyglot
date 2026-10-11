export const tutorScenarios = [
  {
    id: 'introductions',
    title: 'Nos presentamos',
    description: 'Saluda, cuenta de dónde eres y pregunta por la otra persona.',
    role: 'Meet the learner at a language course. Ask about hobbies.',
  },
  {
    id: 'cafe',
    title: 'En la cafetería',
    description: 'Pide una bebida, pregunta el precio y da las gracias.',
    role: 'Role-play a waiter. Ask what the learner would like to drink.',
  },
  {
    id: 'routine',
    title: 'Mi rutina',
    description: 'Cuenta qué haces hoy y a qué hora estudias.',
    role: 'Ask about the learner’s routine, study time and hobbies.',
  },
] as const
export type TutorScenario = (typeof tutorScenarios)[number]['id']
export const tutorLanguages = {
  de: { name: 'alemán', target: 'German', speech: 'german' },
  ru: { name: 'ruso', target: 'Russian', speech: 'russian' },
  fr: { name: 'francés', target: 'French', speech: 'french' },
  it: { name: 'italiano', target: 'Italian', speech: 'italian' },
  'pt-BR': { name: 'portugués', target: 'Brazilian Portuguese', speech: 'portuguese' },
} as const
export type TutorLanguageId = keyof typeof tutorLanguages
export type SpeechLanguage = (typeof tutorLanguages)[TutorLanguageId]['speech'] | 'spanish'
