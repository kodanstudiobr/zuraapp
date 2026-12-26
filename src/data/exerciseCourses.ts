export type CourseLesson = { id: string; title: string; duration: string; url?: string; description?: string }
export type CourseModule = { id: string; title: string; lessons: CourseLesson[] }
export type ExerciseCourse = {
  slug: string
  title: string
  category: string
  description: string
  tone: string
  coverImage?: string
  modules: CourseModule[]
}

const lessonSets: Record<string, CourseModule[]> = {
  mobilidade: [
    { id: 'mod-1', title: 'Módulo 01: Começando com mobilidade', lessons: [
      { id: 'aula-1', title: 'Aula 01: Conhecendo os movimentos', duration: '05:20' },
      { id: 'aula-2', title: 'Aula 02: Preparação e consciência corporal', duration: '07:10' },
      { id: 'aula-3', title: 'Aula 03: Alongamento inicial', duration: '06:45' },
    ]},
    { id: 'mod-2', title: 'Módulo 02: Mobilidade na rotina', lessons: [
      { id: 'aula-4', title: 'Aula 04: Mobilidade de membros superiores', duration: '08:15' },
      { id: 'aula-5', title: 'Aula 05: Mobilidade de membros inferiores', duration: '09:05' },
      { id: 'aula-6', title: 'Aula 06: Sequência completa', duration: '10:30' },
    ]},
  ],
  movimento: [
    { id: 'mod-1', title: 'Módulo 01: Movimento no dia a dia', lessons: [
      { id: 'aula-1', title: 'Aula 01: Preparando o corpo', duration: '04:50' },
      { id: 'aula-2', title: 'Aula 02: Movimentos funcionais', duration: '08:20' },
      { id: 'aula-3', title: 'Aula 03: Coordenação das ações', duration: '07:35' },
    ]},
    { id: 'mod-2', title: 'Módulo 02: Praticando com segurança', lessons: [
      { id: 'aula-4', title: 'Aula 04: Sequência para a rotina', duration: '09:10' },
      { id: 'aula-5', title: 'Aula 05: Ritmo e controle', duration: '06:40' },
    ]},
  ],
  coordenacao: [
    { id: 'mod-1', title: 'Módulo 01: Coordenação', lessons: [
      { id: 'aula-1', title: 'Aula 01: Atenção e percepção', duration: '05:30' },
      { id: 'aula-2', title: 'Aula 02: Coordenação motora', duration: '08:00' },
      { id: 'aula-3', title: 'Aula 03: Atividades de precisão', duration: '07:20' },
    ]},
    { id: 'mod-2', title: 'Módulo 02: Equilíbrio em movimento', lessons: [
      { id: 'aula-4', title: 'Aula 04: Desafios de equilíbrio', duration: '09:15' },
      { id: 'aula-5', title: 'Aula 05: Circuito coordenativo', duration: '10:00' },
    ]},
  ],
  fortalecimento: [
    { id: 'mod-1', title: 'Módulo 01: Bases do fortalecimento', lessons: [
      { id: 'aula-1', title: 'Aula 01: Preparação muscular', duration: '05:10' },
      { id: 'aula-2', title: 'Aula 02: Controle dos movimentos', duration: '07:45' },
      { id: 'aula-3', title: 'Aula 03: Exercícios funcionais', duration: '08:30' },
    ]},
    { id: 'mod-2', title: 'Módulo 02: Evoluindo a prática', lessons: [
      { id: 'aula-4', title: 'Aula 04: Sequência de fortalecimento', duration: '10:15' },
      { id: 'aula-5', title: 'Aula 05: Alongamento final', duration: '05:40' },
    ]},
  ],
  postura: [
    { id: 'mod-1', title: 'Módulo 01: Consciência postural', lessons: [
      { id: 'aula-1', title: 'Aula 01: Percebendo a postura', duration: '05:25' },
      { id: 'aula-2', title: 'Aula 02: Alinhamento corporal', duration: '08:10' },
      { id: 'aula-3', title: 'Aula 03: Estabilidade e controle', duration: '07:50' },
    ]},
    { id: 'mod-2', title: 'Módulo 02: Postura em movimento', lessons: [
      { id: 'aula-4', title: 'Aula 04: Equilíbrio e apoio', duration: '09:00' },
      { id: 'aula-5', title: 'Aula 05: Prática integrada', duration: '08:45' },
    ]},
  ],
}

export const exerciseCourses: ExerciseCourse[] = [
  { slug: 'alongamento-mobilidade', title: 'Alongamento e mobilidade', category: 'MOBILIDADE', description: 'Uma sequência de aulas para explorar movimentos e ampliar a mobilidade com orientação.', tone: 'cover--blue', modules: lessonSets.mobilidade },
  { slug: 'movimentos-dia-a-dia', title: 'Movimentos para o dia a dia', category: 'MOVIMENTO', description: 'Atividades práticas para trabalhar movimentos funcionais presentes na rotina.', tone: 'cover--olive', modules: lessonSets.movimento },
  { slug: 'coordenacao-equilibrio', title: 'Coordenação e equilíbrio', category: 'COORDENAÇÃO', description: 'Aulas com propostas de coordenação, atenção e equilíbrio.', tone: 'cover--violet', modules: lessonSets.coordenacao },
  { slug: 'fortalecimento-funcional', title: 'Fortalecimento funcional', category: 'FORTALECIMENTO', description: 'Exercícios organizados em etapas para desenvolver força e controle corporal.', tone: 'cover--brown', modules: lessonSets.fortalecimento },
  { slug: 'equilibrio-postura', title: 'Equilíbrio e postura', category: 'POSTURA', description: 'Conteúdos para explorar consciência corporal, estabilidade e postura.', tone: 'cover--blue', modules: lessonSets.postura },
  { slug: 'atividades-concentracao', title: 'Atividades de concentração', category: 'COORDENAÇÃO', description: 'Atividades em sequência para estimular atenção e coordenação.', tone: 'cover--violet', modules: lessonSets.coordenacao },
  { slug: 'mobilidade-rotina', title: 'Mobilidade para a rotina', category: 'MOBILIDADE', description: 'Uma trilha de movimentos que podem fazer parte da rotina diária.', tone: 'cover--olive', modules: lessonSets.mobilidade },
  { slug: 'movimento-bem-estar', title: 'Movimento e bem-estar', category: 'MOVIMENTO', description: 'Uma trilha de aulas com movimentos e práticas para o bem-estar.', tone: 'cover--brown', modules: lessonSets.movimento },
]
