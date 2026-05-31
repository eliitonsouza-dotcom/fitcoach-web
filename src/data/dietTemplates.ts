import type { MealType } from '../types'

export type MealItemTemplate = {
  food_name: string
  quantity_g: number
  unit: string
}

export type MealTemplate = {
  name: string
  meal_type: MealType
  scheduled_time: string
  deadline_time: string
  kcal: number
  items: MealItemTemplate[]
}

export type DietTemplate = {
  id: string
  name: string
  notes: string
  tag: string
  tagColor: string
  total_kcal: number
  protein_g: number
  carbs_g: number
  fat_g: number
  meals: MealTemplate[]
}

export const DIET_TEMPLATES: DietTemplate[] = [
  {
    id: 'hypertrophy',
    name: 'Hipertrofia — 2800kcal',
    notes: 'Plano para ganho de massa muscular. Superávit calórico controlado com alto aporte proteico. Ajuste as porções conforme o peso e metabolismo do aluno.',
    tag: 'Hipertrofia',
    tagColor: '#c8f53e',
    total_kcal: 2800,
    protein_g: 210,
    carbs_g: 310,
    fat_g: 75,
    meals: [
      {
        name: 'Café da Manhã',
        meal_type: 'breakfast',
        scheduled_time: '07:00',
        deadline_time: '08:00',
        kcal: 520,
        items: [
          { food_name: 'Ovos inteiros', quantity_g: 180, unit: 'g' },
          { food_name: 'Tapioca', quantity_g: 80, unit: 'g' },
          { food_name: 'Banana prata', quantity_g: 120, unit: 'g' },
          { food_name: 'Whey Protein', quantity_g: 30, unit: 'g' },
        ],
      },
      {
        name: 'Lanche da Manhã',
        meal_type: 'snack',
        scheduled_time: '10:00',
        deadline_time: '10:30',
        kcal: 320,
        items: [
          { food_name: 'Aveia em flocos', quantity_g: 60, unit: 'g' },
          { food_name: 'Frutas vermelhas', quantity_g: 100, unit: 'g' },
          { food_name: 'Mel', quantity_g: 10, unit: 'g' },
          { food_name: 'Leite semidesnatado', quantity_g: 200, unit: 'ml' },
        ],
      },
      {
        name: 'Almoço',
        meal_type: 'lunch',
        scheduled_time: '13:00',
        deadline_time: '14:00',
        kcal: 720,
        items: [
          { food_name: 'Arroz integral cozido', quantity_g: 150, unit: 'g' },
          { food_name: 'Feijão cozido', quantity_g: 100, unit: 'g' },
          { food_name: 'Frango grelhado (peito)', quantity_g: 200, unit: 'g' },
          { food_name: 'Salada verde variada', quantity_g: 150, unit: 'g' },
          { food_name: 'Azeite de oliva', quantity_g: 10, unit: 'ml' },
        ],
      },
      {
        name: 'Pré-Treino',
        meal_type: 'pre_workout',
        scheduled_time: '16:00',
        deadline_time: '16:30',
        kcal: 390,
        items: [
          { food_name: 'Batata-doce cozida', quantity_g: 150, unit: 'g' },
          { food_name: 'Frango grelhado', quantity_g: 100, unit: 'g' },
          { food_name: 'Café preto sem açúcar', quantity_g: 200, unit: 'ml' },
        ],
      },
      {
        name: 'Pós-Treino',
        meal_type: 'post_workout',
        scheduled_time: '19:00',
        deadline_time: '19:30',
        kcal: 440,
        items: [
          { food_name: 'Whey Protein', quantity_g: 30, unit: 'g' },
          { food_name: 'Banana', quantity_g: 120, unit: 'g' },
          { food_name: 'Aveia em flocos', quantity_g: 40, unit: 'g' },
          { food_name: 'Leite integral', quantity_g: 200, unit: 'ml' },
        ],
      },
      {
        name: 'Jantar',
        meal_type: 'dinner',
        scheduled_time: '21:00',
        deadline_time: '22:00',
        kcal: 420,
        items: [
          { food_name: 'Tilápia ou frango', quantity_g: 200, unit: 'g' },
          { food_name: 'Batata-doce cozida', quantity_g: 120, unit: 'g' },
          { food_name: 'Brócolis cozido', quantity_g: 100, unit: 'g' },
          { food_name: 'Azeite de oliva', quantity_g: 5, unit: 'ml' },
        ],
      },
    ],
  },
  {
    id: 'cutting',
    name: 'Cutting — 2000kcal',
    notes: 'Plano para perda de gordura com preservação muscular. Déficit calórico moderado com alta proteína. Monitorar energia e ajustar conforme evolução.',
    tag: 'Cutting',
    tagColor: '#47c8ff',
    total_kcal: 2000,
    protein_g: 190,
    carbs_g: 180,
    fat_g: 55,
    meals: [
      {
        name: 'Café da Manhã',
        meal_type: 'breakfast',
        scheduled_time: '07:00',
        deadline_time: '08:00',
        kcal: 320,
        items: [
          { food_name: 'Ovos cozidos', quantity_g: 120, unit: 'g' },
          { food_name: 'Clara de ovo', quantity_g: 90, unit: 'g' },
          { food_name: 'Torrada integral', quantity_g: 50, unit: 'g' },
          { food_name: 'Café preto sem açúcar', quantity_g: 200, unit: 'ml' },
        ],
      },
      {
        name: 'Lanche da Manhã',
        meal_type: 'snack',
        scheduled_time: '10:00',
        deadline_time: '10:30',
        kcal: 220,
        items: [
          { food_name: 'Whey Protein', quantity_g: 25, unit: 'g' },
          { food_name: 'Maçã', quantity_g: 150, unit: 'g' },
        ],
      },
      {
        name: 'Almoço',
        meal_type: 'lunch',
        scheduled_time: '13:00',
        deadline_time: '14:00',
        kcal: 510,
        items: [
          { food_name: 'Frango grelhado (peito)', quantity_g: 180, unit: 'g' },
          { food_name: 'Arroz integral cozido', quantity_g: 100, unit: 'g' },
          { food_name: 'Salada variada', quantity_g: 200, unit: 'g' },
          { food_name: 'Vinagrete', quantity_g: 50, unit: 'g' },
          { food_name: 'Azeite de oliva', quantity_g: 5, unit: 'ml' },
        ],
      },
      {
        name: 'Pré-Treino',
        meal_type: 'pre_workout',
        scheduled_time: '16:00',
        deadline_time: '16:30',
        kcal: 280,
        items: [
          { food_name: 'Banana', quantity_g: 120, unit: 'g' },
          { food_name: 'Whey Protein', quantity_g: 25, unit: 'g' },
          { food_name: 'Água de coco', quantity_g: 300, unit: 'ml' },
        ],
      },
      {
        name: 'Jantar',
        meal_type: 'dinner',
        scheduled_time: '20:00',
        deadline_time: '21:00',
        kcal: 380,
        items: [
          { food_name: 'Peixe grelhado (tilápia/merluza)', quantity_g: 180, unit: 'g' },
          { food_name: 'Legumes no vapor variados', quantity_g: 200, unit: 'g' },
          { food_name: 'Azeite de oliva', quantity_g: 5, unit: 'ml' },
        ],
      },
      {
        name: 'Ceia',
        meal_type: 'snack',
        scheduled_time: '22:00',
        deadline_time: '22:30',
        kcal: 180,
        items: [
          { food_name: 'Cottage', quantity_g: 150, unit: 'g' },
          { food_name: 'Canela em pó', quantity_g: 2, unit: 'g' },
        ],
      },
    ],
  },
  {
    id: 'maintenance',
    name: 'Manutenção — 2400kcal',
    notes: 'Plano neutro para manutenção do peso e composição corporal. Equilíbrio entre macros. Ideal para atletas em fase de transição.',
    tag: 'Manutenção',
    tagColor: '#ff9f45',
    total_kcal: 2400,
    protein_g: 180,
    carbs_g: 260,
    fat_g: 70,
    meals: [
      {
        name: 'Café da Manhã',
        meal_type: 'breakfast',
        scheduled_time: '07:00',
        deadline_time: '08:00',
        kcal: 460,
        items: [
          { food_name: 'Ovos mexidos', quantity_g: 150, unit: 'g' },
          { food_name: 'Aveia com leite', quantity_g: 60, unit: 'g' },
          { food_name: 'Frutas variadas', quantity_g: 150, unit: 'g' },
          { food_name: 'Café preto', quantity_g: 200, unit: 'ml' },
        ],
      },
      {
        name: 'Lanche da Manhã',
        meal_type: 'snack',
        scheduled_time: '10:00',
        deadline_time: '10:30',
        kcal: 260,
        items: [
          { food_name: 'Castanhas do Pará', quantity_g: 30, unit: 'g' },
          { food_name: 'Maçã ou pera', quantity_g: 150, unit: 'g' },
        ],
      },
      {
        name: 'Almoço',
        meal_type: 'lunch',
        scheduled_time: '13:00',
        deadline_time: '14:00',
        kcal: 620,
        items: [
          { food_name: 'Frango ou carne magra', quantity_g: 150, unit: 'g' },
          { food_name: 'Arroz integral cozido', quantity_g: 130, unit: 'g' },
          { food_name: 'Feijão cozido', quantity_g: 80, unit: 'g' },
          { food_name: 'Legumes variados', quantity_g: 150, unit: 'g' },
          { food_name: 'Azeite de oliva', quantity_g: 10, unit: 'ml' },
        ],
      },
      {
        name: 'Pré-Treino',
        meal_type: 'pre_workout',
        scheduled_time: '16:30',
        deadline_time: '17:00',
        kcal: 300,
        items: [
          { food_name: 'Batata-doce cozida', quantity_g: 100, unit: 'g' },
          { food_name: 'Ovo cozido', quantity_g: 100, unit: 'g' },
        ],
      },
      {
        name: 'Jantar',
        meal_type: 'dinner',
        scheduled_time: '20:00',
        deadline_time: '21:00',
        kcal: 460,
        items: [
          { food_name: 'Carne magra (patinho/filé)', quantity_g: 150, unit: 'g' },
          { food_name: 'Salada verde', quantity_g: 200, unit: 'g' },
          { food_name: 'Azeite de oliva', quantity_g: 10, unit: 'ml' },
          { food_name: 'Tomate cereja', quantity_g: 80, unit: 'g' },
        ],
      },
      {
        name: 'Ceia',
        meal_type: 'snack',
        scheduled_time: '22:30',
        deadline_time: '23:00',
        kcal: 210,
        items: [
          { food_name: 'Iogurte grego natural', quantity_g: 170, unit: 'g' },
          { food_name: 'Mel', quantity_g: 10, unit: 'g' },
        ],
      },
    ],
  },
  {
    id: 'lowcarb',
    name: 'Low Carb — 1900kcal',
    notes: 'Plano com restrição de carboidratos. Indicado para emagrecimento ou controle glicêmico. Prioriza gorduras boas e proteína magra.',
    tag: 'Low Carb',
    tagColor: '#4ade80',
    total_kcal: 1900,
    protein_g: 175,
    carbs_g: 60,
    fat_g: 110,
    meals: [
      {
        name: 'Café da Manhã',
        meal_type: 'breakfast',
        scheduled_time: '07:00',
        deadline_time: '08:00',
        kcal: 420,
        items: [
          { food_name: 'Ovos fritos ou mexidos', quantity_g: 200, unit: 'g' },
          { food_name: 'Abacate', quantity_g: 80, unit: 'g' },
          { food_name: 'Queijo frescal', quantity_g: 50, unit: 'g' },
          { food_name: 'Café preto sem açúcar', quantity_g: 200, unit: 'ml' },
        ],
      },
      {
        name: 'Lanche da Manhã',
        meal_type: 'snack',
        scheduled_time: '10:00',
        deadline_time: '10:30',
        kcal: 290,
        items: [
          { food_name: 'Castanhas mistas', quantity_g: 40, unit: 'g' },
          { food_name: 'Queijo muçarela', quantity_g: 50, unit: 'g' },
        ],
      },
      {
        name: 'Almoço',
        meal_type: 'lunch',
        scheduled_time: '13:00',
        deadline_time: '14:00',
        kcal: 530,
        items: [
          { food_name: 'Carne bovina (patinho)', quantity_g: 200, unit: 'g' },
          { food_name: 'Salada folhas verdes', quantity_g: 200, unit: 'g' },
          { food_name: 'Azeite de oliva', quantity_g: 15, unit: 'ml' },
          { food_name: 'Tomate', quantity_g: 100, unit: 'g' },
          { food_name: 'Pepino', quantity_g: 80, unit: 'g' },
        ],
      },
      {
        name: 'Lanche da Tarde',
        meal_type: 'snack',
        scheduled_time: '16:00',
        deadline_time: '16:30',
        kcal: 190,
        items: [
          { food_name: 'Atum em lata', quantity_g: 120, unit: 'g' },
          { food_name: 'Pepino fatiado', quantity_g: 100, unit: 'g' },
          { food_name: 'Azeite de oliva', quantity_g: 5, unit: 'ml' },
        ],
      },
      {
        name: 'Jantar',
        meal_type: 'dinner',
        scheduled_time: '20:00',
        deadline_time: '21:00',
        kcal: 470,
        items: [
          { food_name: 'Salmão grelhado', quantity_g: 200, unit: 'g' },
          { food_name: 'Aspargos', quantity_g: 150, unit: 'g' },
          { food_name: 'Manteiga', quantity_g: 10, unit: 'g' },
        ],
      },
    ],
  },
]
