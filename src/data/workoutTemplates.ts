export type ExerciseTemplate = {
  name: string
  muscle_group: string
  sets: number
  reps: number
  rest_seconds: number
  notes?: string
}

export type BlockTemplate = {
  name: string
  exercises: ExerciseTemplate[]
}

export type WorkoutTemplate = {
  id: string
  name: string
  description: string
  tag: string
  tagColor: string
  blocks: BlockTemplate[]
}

export const WORKOUT_TEMPLATES: WorkoutTemplate[] = [
  {
    id: 'push',
    name: 'Treino A — Push',
    description: 'Peito, ombro e tríceps. Ideal para hipertrofia intermediária.',
    tag: 'Hipertrofia',
    tagColor: '#c8f53e',
    blocks: [
      {
        name: 'Peito',
        exercises: [
          { name: 'Supino Reto com Barra', muscle_group: 'Peitoral', sets: 4, reps: 10, rest_seconds: 90, notes: 'Desça controlado, empurre explosivo. Escápulas retraídas.' },
          { name: 'Supino Inclinado com Halteres', muscle_group: 'Peitoral Superior', sets: 3, reps: 12, rest_seconds: 75 },
          { name: 'Crucifixo com Halteres', muscle_group: 'Peitoral', sets: 3, reps: 15, rest_seconds: 60, notes: 'Movimento amplo, cotoveloss levemente flexionados.' },
        ],
      },
      {
        name: 'Ombros',
        exercises: [
          { name: 'Desenvolvimento com Halteres', muscle_group: 'Deltoide', sets: 3, reps: 12, rest_seconds: 75 },
          { name: 'Elevação Lateral', muscle_group: 'Deltoide Lateral', sets: 3, reps: 15, rest_seconds: 45, notes: 'Controle total na descida. Não balance o tronco.' },
          { name: 'Elevação Frontal Alternada', muscle_group: 'Deltoide Anterior', sets: 3, reps: 12, rest_seconds: 45 },
        ],
      },
      {
        name: 'Tríceps',
        exercises: [
          { name: 'Tríceps Pulley com Corda', muscle_group: 'Tríceps', sets: 3, reps: 15, rest_seconds: 60, notes: 'Abra a corda no final do movimento para maior contração.' },
          { name: 'Tríceps Testa', muscle_group: 'Tríceps', sets: 3, reps: 12, rest_seconds: 60 },
        ],
      },
    ],
  },
  {
    id: 'pull',
    name: 'Treino B — Pull',
    description: 'Costas e bíceps. Foco em espessura e largura dorsal.',
    tag: 'Hipertrofia',
    tagColor: '#c8f53e',
    blocks: [
      {
        name: 'Costas',
        exercises: [
          { name: 'Puxada Frente (Pronada)', muscle_group: 'Latíssimo', sets: 4, reps: 10, rest_seconds: 90, notes: 'Puxe o cotovelo para baixo e para trás. Pico de contração no final.' },
          { name: 'Remada Curvada com Barra', muscle_group: 'Dorsais / Romboides', sets: 4, reps: 10, rest_seconds: 75 },
          { name: 'Remada Unilateral com Halter', muscle_group: 'Dorsais', sets: 3, reps: 12, rest_seconds: 60, notes: 'Apoie bem o joelho. Puxe o cotovelo alto.' },
          { name: 'Pullover com Halter', muscle_group: 'Latíssimo / Serrátil', sets: 3, reps: 12, rest_seconds: 60 },
        ],
      },
      {
        name: 'Bíceps',
        exercises: [
          { name: 'Rosca Direta com Barra', muscle_group: 'Bíceps', sets: 3, reps: 12, rest_seconds: 60, notes: 'Cotovelos fixos ao lado do corpo.' },
          { name: 'Rosca Alternada com Halteres', muscle_group: 'Bíceps', sets: 3, reps: 12, rest_seconds: 60 },
          { name: 'Rosca Concentrada', muscle_group: 'Bíceps', sets: 3, reps: 15, rest_seconds: 45, notes: 'Pico de contração no topo. Desça devagar.' },
        ],
      },
    ],
  },
  {
    id: 'legs',
    name: 'Treino C — Pernas',
    description: 'Quadríceps, posterior e panturrilha. Protocolo completo.',
    tag: 'Hipertrofia',
    tagColor: '#c8f53e',
    blocks: [
      {
        name: 'Quadríceps',
        exercises: [
          { name: 'Agachamento Livre', muscle_group: 'Quadríceps / Glúteos', sets: 4, reps: 8, rest_seconds: 120, notes: 'Joelhos alinhados com os pés. Desça até 90° ou abaixo.' },
          { name: 'Leg Press 45°', muscle_group: 'Quadríceps', sets: 4, reps: 12, rest_seconds: 90 },
          { name: 'Cadeira Extensora', muscle_group: 'Quadríceps', sets: 3, reps: 15, rest_seconds: 60, notes: 'Segure 1s no topo. Retorno controlado.' },
        ],
      },
      {
        name: 'Posterior e Glúteos',
        exercises: [
          { name: 'Stiff com Barra', muscle_group: 'Posterior / Glúteos', sets: 4, reps: 10, rest_seconds: 90, notes: 'Mantenha a barra próxima ao corpo. Lombar neutra.' },
          { name: 'Mesa Flexora', muscle_group: 'Posterior de Coxa', sets: 3, reps: 15, rest_seconds: 60 },
          { name: 'Afundo com Halteres', muscle_group: 'Glúteos / Quadríceps', sets: 3, reps: 12, rest_seconds: 75, notes: 'Passada longa. Joelho traseiro próximo ao chão.' },
        ],
      },
      {
        name: 'Panturrilha',
        exercises: [
          { name: 'Panturrilha em Pé', muscle_group: 'Gastrocnêmio', sets: 4, reps: 20, rest_seconds: 30, notes: 'Amplitude máxima. Segure 2s no topo.' },
          { name: 'Panturrilha Sentado', muscle_group: 'Sóleo', sets: 3, reps: 20, rest_seconds: 30 },
        ],
      },
    ],
  },
  {
    id: 'shoulders-core',
    name: 'Treino D — Ombros e Core',
    description: 'Ombros completos e abdômen. Definição e estabilidade.',
    tag: 'Definição',
    tagColor: '#47c8ff',
    blocks: [
      {
        name: 'Ombros',
        exercises: [
          { name: 'Desenvolvimento Arnold', muscle_group: 'Deltoide', sets: 4, reps: 10, rest_seconds: 75 },
          { name: 'Elevação Lateral com Halteres', muscle_group: 'Deltoide Lateral', sets: 4, reps: 15, rest_seconds: 45 },
          { name: 'Remada Alta', muscle_group: 'Deltoide / Trapézio', sets: 3, reps: 12, rest_seconds: 60, notes: 'Cotovelos acima dos ombros no topo.' },
          { name: 'Face Pull', muscle_group: 'Deltoide Posterior / Manguito', sets: 3, reps: 15, rest_seconds: 45, notes: 'Excelente para saúde do ombro. Nunca pular.' },
        ],
      },
      {
        name: 'Core e Abdômen',
        exercises: [
          { name: 'Abdominal Crunch', muscle_group: 'Reto Abdominal', sets: 4, reps: 20, rest_seconds: 30 },
          { name: 'Prancha Frontal', muscle_group: 'Core', sets: 4, reps: 45, rest_seconds: 20, notes: 'Reps = segundos. Corpo rígido, sem arquear ou arredondar.' },
          { name: 'Abdominal Oblíquo', muscle_group: 'Oblíquos', sets: 3, reps: 20, rest_seconds: 30 },
          { name: 'Elevação de Pernas', muscle_group: 'Reto Abdominal Inferior', sets: 3, reps: 15, rest_seconds: 45 },
        ],
      },
    ],
  },
  {
    id: 'fullbody',
    name: 'Full Body — Iniciante',
    description: '3x por semana. Exercícios compostos essenciais para quem está começando.',
    tag: 'Iniciante',
    tagColor: '#ff9f45',
    blocks: [
      {
        name: 'Compostos',
        exercises: [
          { name: 'Agachamento com Halteres', muscle_group: 'Membros Inferiores', sets: 3, reps: 12, rest_seconds: 90 },
          { name: 'Supino com Halteres', muscle_group: 'Peitoral', sets: 3, reps: 12, rest_seconds: 75 },
          { name: 'Remada com Halteres', muscle_group: 'Costas', sets: 3, reps: 12, rest_seconds: 75 },
          { name: 'Desenvolvimento com Halteres', muscle_group: 'Ombros', sets: 3, reps: 12, rest_seconds: 60 },
        ],
      },
      {
        name: 'Isolados e Core',
        exercises: [
          { name: 'Rosca Direta com Halteres', muscle_group: 'Bíceps', sets: 3, reps: 15, rest_seconds: 60 },
          { name: 'Tríceps Pulley', muscle_group: 'Tríceps', sets: 3, reps: 15, rest_seconds: 60 },
          { name: 'Prancha Frontal', muscle_group: 'Core', sets: 3, reps: 30, rest_seconds: 30, notes: 'Reps = segundos.' },
        ],
      },
    ],
  },
  {
    id: 'cardio-core',
    name: 'Cardio e Condicionamento',
    description: 'Aeróbico + core. Ideal como sessão extra ou dia de recuperação ativa.',
    tag: 'Cardio',
    tagColor: '#4ade80',
    blocks: [
      {
        name: 'Aeróbico',
        exercises: [
          { name: 'Esteira (Ritmo Moderado)', muscle_group: 'Cardiorrespiratório', sets: 1, reps: 30, rest_seconds: 0, notes: 'Reps = minutos. Frequência cardíaca: 65–75% da FC máx.' },
          { name: 'Bike Ergométrica', muscle_group: 'Cardiorrespiratório', sets: 1, reps: 20, rest_seconds: 0, notes: 'Reps = minutos. Cadência moderada com resistência média.' },
        ],
      },
      {
        name: 'Core',
        exercises: [
          { name: 'Abdominal Crunch', muscle_group: 'Reto Abdominal', sets: 4, reps: 25, rest_seconds: 30 },
          { name: 'Prancha Frontal', muscle_group: 'Core', sets: 4, reps: 45, rest_seconds: 20, notes: 'Reps = segundos.' },
          { name: 'Russian Twist', muscle_group: 'Oblíquos', sets: 3, reps: 20, rest_seconds: 30 },
          { name: 'Mountain Climber', muscle_group: 'Core / Cardio', sets: 3, reps: 30, rest_seconds: 30, notes: 'Reps = segundos. Ritmo rápido.' },
        ],
      },
    ],
  },
]
