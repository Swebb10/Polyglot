import { z } from 'zod'
import { addedListening } from './contentExercises'

export type ListeningExercise = {
  id: string
  languageId: string
  lines: { speaker: string; text: string; translation: string }[]
  questions: {
    prompt: string
    options: string[]
    correct: number
    evidence: number
    explanation: string
  }[]
}

// Separate material from translation exercises so their titles do not reveal the answers.
export const listeningExercises: ListeningExercise[] = [
  {
    id: 'de-listening-bakery-1',
    languageId: 'de',
    lines: [
      {
        speaker: 'Personal',
        text: 'Guten Morgen! Was möchten Sie?',
        translation: '¡Buenos días! ¿Qué desea?',
      },
      {
        speaker: 'Cliente',
        text: 'Ich hätte gern zwei Brötchen und ein Brot, bitte.',
        translation: 'Quisiera dos panecillos y un pan, por favor.',
      },
      {
        speaker: 'Personal',
        text: 'Gern. Möchten Sie auch einen Kaffee?',
        translation: 'Con gusto. ¿También desea un café?',
      },
      {
        speaker: 'Cliente',
        text: 'Nein, danke. Was kostet das?',
        translation: 'No, gracias. ¿Cuánto cuesta?',
      },
      { speaker: 'Personal', text: 'Das macht fünf Euro.', translation: 'Son cinco euros.' },
      {
        speaker: 'Cliente',
        text: 'Hier, bitte. Vielen Dank!',
        translation: 'Aquí tiene. ¡Muchas gracias!',
      },
    ],
    questions: [
      {
        prompt: '¿Qué está haciendo la persona?',
        options: [
          'Preguntando por una dirección',
          'Comprando algo de comer',
          'Reservando una habitación',
        ],
        correct: 1,
        evidence: 1,
        explanation: 'Pide panecillos y un pan: zwei Brötchen und ein Brot.',
      },
      {
        prompt: '¿Cuántos panecillos pide?',
        options: ['Uno', 'Tres', 'Dos'],
        correct: 2,
        evidence: 1,
        explanation: 'Zwei Brötchen significa dos panecillos.',
      },
      {
        prompt: '¿Acepta el café que le ofrecen?',
        options: ['No', 'Sí, con leche', 'Sí, sin leche'],
        correct: 0,
        evidence: 3,
        explanation: 'Responde Nein, danke: no, gracias.',
      },
    ],
  },
  {
    id: 'de-listening-bus-1',
    languageId: 'de',
    lines: [
      {
        speaker: 'Pasajera',
        text: 'Entschuldigung, fährt dieser Bus zum Bahnhof?',
        translation: 'Disculpe, ¿este autobús va a la estación de tren?',
      },
      {
        speaker: 'Conductor',
        text: 'Nein. Sie brauchen den Bus Nummer acht.',
        translation: 'No. Necesita el autobús número ocho.',
      },
      { speaker: 'Pasajera', text: 'Wo hält der Bus?', translation: '¿Dónde para el autobús?' },
      {
        speaker: 'Conductor',
        text: 'Dort, vor dem Supermarkt. Er kommt in zehn Minuten.',
        translation: 'Allí, delante del supermercado. Llega en diez minutos.',
      },
      {
        speaker: 'Pasajera',
        text: 'Vielen Dank für Ihre Hilfe!',
        translation: '¡Muchas gracias por su ayuda!',
      },
    ],
    questions: [
      {
        prompt: '¿Qué necesita saber la persona?',
        options: [
          'Cómo llegar a la estación',
          'Cuánto cuesta el pan',
          'A qué hora empieza una clase',
        ],
        correct: 0,
        evidence: 0,
        explanation: 'Pregunta si el autobús va zum Bahnhof: a la estación de tren.',
      },
      {
        prompt: '¿Qué autobús necesita?',
        options: ['El dos', 'El ocho', 'El diez'],
        correct: 1,
        evidence: 1,
        explanation: 'El conductor dice Nummer acht: número ocho.',
      },
      {
        prompt: '¿En cuánto tiempo llega?',
        options: ['Cinco minutos', 'Ocho minutos', 'Diez minutos'],
        correct: 2,
        evidence: 3,
        explanation: 'In zehn Minuten significa en diez minutos.',
      },
    ],
  },
  {
    id: 'de-listening-weekend-1',
    languageId: 'de',
    lines: [
      {
        speaker: 'Mia',
        text: 'Hast du am Samstag Zeit?',
        translation: '¿Tienes tiempo el sábado?',
      },
      {
        speaker: 'Ben',
        text: 'Ja. Was möchtest du machen?',
        translation: 'Sí. ¿Qué te gustaría hacer?',
      },
      {
        speaker: 'Mia',
        text: 'Wir können im Park spazieren gehen.',
        translation: 'Podemos ir a pasear al parque.',
      },
      {
        speaker: 'Ben',
        text: 'Gute Idee! Treffen wir uns um drei Uhr?',
        translation: '¡Buena idea! ¿Nos vemos a las tres?',
      },
      {
        speaker: 'Mia',
        text: 'Lieber um vier Uhr. Ich arbeite bis drei.',
        translation: 'Mejor a las cuatro. Trabajo hasta las tres.',
      },
      {
        speaker: 'Ben',
        text: 'Gut, dann bis Samstag um vier!',
        translation: 'Bien, ¡hasta el sábado a las cuatro, entonces!',
      },
    ],
    questions: [
      {
        prompt: '¿De qué hablan?',
        options: ['De un examen', 'De una compra', 'De un plan para salir juntos'],
        correct: 2,
        evidence: 2,
        explanation: 'Proponen pasear por el parque: im Park spazieren gehen.',
      },
      {
        prompt: '¿Qué día van a verse?',
        options: ['El sábado', 'El domingo', 'El viernes'],
        correct: 0,
        evidence: 5,
        explanation: 'Samstag es sábado.',
      },
      {
        prompt: '¿A qué hora quedan finalmente?',
        options: ['A las tres', 'A las cuatro', 'A las cinco'],
        correct: 1,
        evidence: 5,
        explanation: 'Cambian la propuesta inicial de las tres y acuerdan um vier: a las cuatro.',
      },
    ],
  },
]

listeningExercises.push(...addedListening)
const progressSchema = z.object({
  stage: z.enum(['gist', 'details', 'review', 'completed']),
  answers: z.array(z.number().int().nonnegative().nullable()).max(10),
  notes: z.string().max(4000),
  completedAt: z.string().datetime().nullable(),
})
export type ListeningProgress = z.infer<typeof progressSchema>
export const listeningRecordsSchema = z
  .record(z.string(), progressSchema)
  .default({})
  .superRefine((records, ctx) => {
    for (const [id, progress] of Object.entries(records)) {
      const exercise = listeningExercises.find((item) => item.id === id)
      if (
        !exercise ||
        progress.answers.length !== exercise.questions.length ||
        progress.answers.some(
          (answer, i) => answer !== null && answer >= exercise.questions[i].options.length,
        ) ||
        (progress.stage !== 'gist' && progress.answers[0] === null) ||
        (['review', 'completed'].includes(progress.stage) &&
          progress.answers.some((answer) => answer === null)) ||
        (progress.stage === 'completed' && !progress.completedAt)
      )
        ctx.addIssue({ code: 'custom', message: 'Práctica de escucha inválida' })
    }
  })
export function newListeningProgress(exercise: ListeningExercise): ListeningProgress {
  return {
    stage: 'gist',
    answers: exercise.questions.map(() => null),
    notes: '',
    completedAt: null,
  }
}
export function advanceListening(progress: ListeningProgress, now = new Date()): ListeningProgress {
  if (progress.stage === 'gist' && progress.answers[0] !== null)
    return { ...progress, stage: 'details' }
  if (progress.stage === 'details' && progress.answers.every((answer) => answer !== null))
    return { ...progress, stage: 'review' }
  if (progress.stage === 'review')
    return { ...progress, stage: 'completed', completedAt: now.toISOString() }
  return progress
}
export function listeningScore(exercise: ListeningExercise, progress: ListeningProgress) {
  return exercise.questions.filter((question, i) => question.correct === progress.answers[i]).length
}
