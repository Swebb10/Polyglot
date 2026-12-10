import { z } from 'zod'
import { addedDialogues, extendedDialogues } from './contentExercises'

export type Dialogue = {
  id: string
  languageId: string
  title: string
  description: string
  tip: string
  lines: { speaker: string; text: string; translation: string }[]
}

// Stable IDs keep saved exercises attached to their original content.
export const dialogues: Dialogue[] = [
  {
    id: 'de-introductions-1',
    languageId: 'de',
    title: 'Nos conocemos',
    description: 'Dos personas se presentan en un curso de alemán.',
    tip: 'Wie heißt du? es una pregunta informal. aus indica de dónde vienes.',
    lines: [
      {
        speaker: 'Anna',
        text: 'Hallo! Ich heiße Anna. Wie heißt du?',
        translation: '¡Hola! Me llamo Anna. ¿Cómo te llamas?',
      },
      {
        speaker: 'Luis',
        text: 'Ich heiße Luis. Ich komme aus Costa Rica.',
        translation: 'Me llamo Luis. Soy de Costa Rica.',
      },
      {
        speaker: 'Anna',
        text: 'Ich komme aus Deutschland. Lernst du Deutsch?',
        translation: 'Soy de Alemania. ¿Estás aprendiendo alemán?',
      },
      {
        speaker: 'Luis',
        text: 'Ja, ich lerne jeden Tag ein bisschen Deutsch.',
        translation: 'Sí, aprendo un poco de alemán todos los días.',
      },
    ],
  },
  {
    id: 'de-cafe-1',
    languageId: 'de',
    title: 'En la cafetería',
    description: 'Pide algo de beber y pregunta cuánto cuesta.',
    tip: 'Ich hätte gern… es una forma cortés de pedir algo. Einen Kaffee usa el acusativo.',
    lines: [
      {
        speaker: 'Personal',
        text: 'Guten Morgen! Was möchten Sie trinken?',
        translation: '¡Buenos días! ¿Qué le gustaría beber?',
      },
      {
        speaker: 'Cliente',
        text: 'Ich hätte gern einen Kaffee, bitte.',
        translation: 'Quisiera un café, por favor.',
      },
      {
        speaker: 'Personal',
        text: 'Mit Milch oder ohne Milch?',
        translation: '¿Con leche o sin leche?',
      },
      {
        speaker: 'Cliente',
        text: 'Mit Milch, bitte. Was kostet der Kaffee?',
        translation: 'Con leche, por favor. ¿Cuánto cuesta el café?',
      },
      { speaker: 'Personal', text: 'Drei Euro.', translation: 'Tres euros.' },
    ],
  },
  {
    id: 'de-routine-1',
    languageId: 'de',
    title: 'Nuestro día',
    description: 'Habla de tu trabajo y de cuándo estudias.',
    tip: 'Con Heute o Am Abend al principio, el verbo sigue en segunda posición: arbeite ich, lerne ich.',
    lines: [
      { speaker: 'Anna', text: 'Was machst du heute?', translation: '¿Qué haces hoy?' },
      { speaker: 'Luis', text: 'Heute arbeite ich zu Hause.', translation: 'Hoy trabajo en casa.' },
      {
        speaker: 'Anna',
        text: 'Und wann lernst du Deutsch?',
        translation: '¿Y cuándo estudias alemán?',
      },
      {
        speaker: 'Luis',
        text: 'Am Abend lerne ich Deutsch. Danach höre ich Musik.',
        translation: 'Por la noche estudio alemán. Después escucho música.',
      },
    ],
  },
]

dialogues.push(...addedDialogues)
dialogues.push(...extendedDialogues)

export const dialogueProgressSchema = z.object({
  stage: z.enum(['read', 'translate', 'waiting', 'reconstruct', 'compare', 'completed']),
  translations: z.array(z.string().max(2000)).max(20),
  reconstruction: z.array(z.string().max(2000)).max(20),
  notes: z.string().max(4000),
  readyAt: z.string().datetime().nullable(),
  completedAt: z.string().datetime().nullable(),
})
export type DialogueProgress = z.infer<typeof dialogueProgressSchema>
export const dialogueRecordsSchema = z
  .record(z.string(), dialogueProgressSchema)
  .default({})
  .superRefine((records, ctx) => {
    for (const [id, progress] of Object.entries(records)) {
      const dialogue = dialogues.find((item) => item.id === id)
      const advanced = ['waiting', 'reconstruct', 'compare', 'completed'].includes(progress.stage)
      if (
        !dialogue ||
        progress.translations.length !== dialogue.lines.length ||
        progress.reconstruction.length !== dialogue.lines.length ||
        (advanced && (!progress.readyAt || !progress.translations.every((text) => text.trim()))) ||
        (['compare', 'completed'].includes(progress.stage) &&
          !progress.reconstruction.every((text) => text.trim())) ||
        (progress.stage === 'completed' && !progress.completedAt)
      ) {
        ctx.addIssue({ code: 'custom', message: 'Progreso de diálogo inválido' })
      }
    }
  })

export function newDialogueProgress(dialogue: Dialogue): DialogueProgress {
  return {
    stage: 'read',
    translations: dialogue.lines.map(() => ''),
    reconstruction: dialogue.lines.map(() => ''),
    notes: '',
    readyAt: null,
    completedAt: null,
  }
}

export function advanceDialogue(progress: DialogueProgress, now = new Date()): DialogueProgress {
  switch (progress.stage) {
    case 'read':
      return { ...progress, stage: 'translate' }
    case 'translate':
      return progress.translations.length && progress.translations.every((text) => text.trim())
        ? {
            ...progress,
            stage: 'waiting',
            readyAt: new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString(),
          }
        : progress
    case 'waiting':
      return progress.readyAt && Date.parse(progress.readyAt) <= now.getTime()
        ? { ...progress, stage: 'reconstruct' }
        : progress
    case 'reconstruct':
      return progress.reconstruction.length && progress.reconstruction.every((text) => text.trim())
        ? { ...progress, stage: 'compare' }
        : progress
    case 'compare':
      return { ...progress, stage: 'completed', completedAt: now.toISOString() }
    default:
      return progress
  }
}
