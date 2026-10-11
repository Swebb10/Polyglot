import { z } from 'zod'
import { addedPersonal } from './contentExercises'

export type PersonalLesson = {
  id: string
  languageId: string
  title: string
  description: string
  model: string
  translation: string
  pattern: string
  tasks: { prompt: string; hint: string; hintLanguage?: string; example: string; meaning: string }[]
  challenge: string
  review: string
}

export const personalLessons: PersonalLesson[] = [
  {
    id: 'de-my-learning-1',
    languageId: 'de',
    title: 'Mi aprendizaje',
    description: 'Cuenta qué estudias, cuándo lo haces y pregunta a otra persona.',
    model: 'Ich lerne Deutsch.',
    translation: 'Estoy aprendiendo alemán.',
    pattern: 'Ich lerne + idioma. Para preguntar: Welche Sprache lernst du?',
    tasks: [
      {
        prompt: '¿Qué idioma estudias tú?',
        hint: 'Ich lerne …',
        example: 'Ich lerne Italienisch.',
        meaning: 'Estoy aprendiendo italiano.',
      },
      {
        prompt: 'Añade cuándo estudias.',
        hint: 'Ich lerne … am Abend / am Morgen / jeden Tag.',
        example: 'Ich lerne Deutsch am Abend.',
        meaning: 'Estudio alemán por la noche.',
      },
      {
        prompt: 'Pregunta a otra persona qué idioma estudia.',
        hint: 'Welche Sprache … du?',
        example: 'Welche Sprache lernst du?',
        meaning: '¿Qué idioma estudias?',
      },
    ],
    challenge:
      'Preséntate a un compañero de idiomas: di qué estudias, cuándo y hazle una pregunta.',
    review:
      'Comprueba: ich lerne, pero du lernst. Los idiomas, como Deutsch, se escriben con mayúscula.',
  },
  {
    id: 'de-my-day-1',
    languageId: 'de',
    title: 'Mi día a día',
    description: 'Explica dónde trabajas o estudias y qué haces después.',
    model: 'Heute arbeite ich zu Hause.',
    translation: 'Hoy trabajo en casa.',
    pattern: 'Heute + verbo + ich + resto. Si empiezas por Heute, el verbo va en segunda posición.',
    tasks: [
      {
        prompt: '¿Qué haces hoy y dónde? Puedes hablar de trabajo o de estudio.',
        hint: 'Heute arbeite / lerne ich zu Hause / in der Bibliothek.',
        example: 'Heute lerne ich in der Bibliothek.',
        meaning: 'Hoy estudio en la biblioteca.',
      },
      {
        prompt: '¿Qué haces después?',
        hint: 'Danach höre ich Musik / lese ich ein Buch / gehe ich spazieren.',
        example: 'Danach höre ich Musik.',
        meaning: 'Después escucho música.',
      },
      {
        prompt: 'Pregunta a otra persona qué hace hoy.',
        hint: 'Was … du heute?',
        example: 'Was machst du heute?',
        meaning: '¿Qué haces hoy?',
      },
    ],
    challenge: 'Cuenta tu plan para hoy en dos frases y pregunta por el plan de la otra persona.',
    review:
      'Revisa el orden: Heute arbeite ich… y Danach höre ich… El verbo sigue en segunda posición.',
  },
  {
    id: 'de-my-interests-1',
    languageId: 'de',
    title: 'Lo que me gusta',
    description: 'Habla de tus aficiones e invita a alguien a compartir una actividad.',
    model: 'Ich höre gern Musik.',
    translation: 'Me gusta escuchar música.',
    pattern:
      'Ich + verbo + gern expresa que te gusta hacer algo. Möchtest du…? sirve para invitar.',
    tasks: [
      {
        prompt: 'Cuenta algo que te gusta hacer.',
        hint: 'Ich höre gern Musik / lese gern / koche gern.',
        example: 'Ich koche gern.',
        meaning: 'Me gusta cocinar.',
      },
      {
        prompt: 'Añade cuándo haces esa actividad.',
        hint: 'Am Wochenende koche / lese ich gern.',
        example: 'Am Wochenende lese ich gern.',
        meaning: 'Los fines de semana me gusta leer.',
      },
      {
        prompt: 'Invita a alguien a cocinar o pasear contigo.',
        hint: 'Möchtest du mit mir kochen / spazieren gehen?',
        example: 'Möchtest du mit mir kochen?',
        meaning: '¿Te gustaría cocinar conmigo?',
      },
    ],
    challenge: 'Habla de una afición y de cuándo la practicas. Termina con una invitación.',
    review:
      'Gern acompaña a un verbo. En Möchtest du mit mir kochen?, kochen queda en infinitivo al final.',
  },
]
personalLessons.push(...addedPersonal)
const progressSchema = z.object({
  stage: z.enum(['guided', 'personal', 'completed']),
  answers: z.array(z.string().max(500)).max(10),
  text: z.string().max(500),
  notes: z.string().max(2000),
  spoken: z.boolean(),
  completedAt: z.string().datetime().nullable(),
})
export type PersonalProgress = z.infer<typeof progressSchema>
export const personalRecordsSchema = z
  .record(z.string(), progressSchema)
  .default({})
  .superRefine((records, ctx) => {
    for (const [id, progress] of Object.entries(records)) {
      const lesson = personalLessons.find((item) => item.id === id)
      if (
        !lesson ||
        progress.answers.length !== lesson.tasks.length ||
        (progress.stage !== 'guided' && !progress.answers.every((text) => text.trim())) ||
        (progress.stage === 'completed' &&
          (!progress.text.trim() || !progress.spoken || !progress.completedAt))
      )
        ctx.addIssue({ code: 'custom', message: 'Práctica personal inválida' })
    }
  })
export function newPersonalProgress(lesson: PersonalLesson): PersonalProgress {
  return {
    stage: 'guided',
    answers: lesson.tasks.map(() => ''),
    text: '',
    notes: '',
    spoken: false,
    completedAt: null,
  }
}
export function advancePersonal(progress: PersonalProgress, now = new Date()): PersonalProgress {
  if (
    progress.stage === 'guided' &&
    progress.answers.length &&
    progress.answers.every((text) => text.trim())
  )
    return { ...progress, stage: 'personal' }
  if (progress.stage === 'personal' && progress.text.trim() && progress.spoken)
    return { ...progress, stage: 'completed', completedAt: now.toISOString() }
  return progress
}
