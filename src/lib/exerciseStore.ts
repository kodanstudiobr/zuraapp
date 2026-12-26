import { useEffect, useState } from 'react'
import { exerciseCourses as defaultExerciseCourses, type ExerciseCourse } from '../data/exerciseCourses'

const STORAGE_KEY = 'zura:exercise-library:v1'
const UPDATE_EVENT = 'zura:exercise-library-updated'

function readExerciseLibrary(): ExerciseCourse[] {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (!stored) return defaultExerciseCourses
    const parsed: unknown = JSON.parse(stored)
    return Array.isArray(parsed) ? parsed as ExerciseCourse[] : defaultExerciseCourses
  } catch {
    return defaultExerciseCourses
  }
}

export function useExerciseLibrary(): ExerciseCourse[] {
  const [courses, setCourses] = useState<ExerciseCourse[]>(readExerciseLibrary)

  useEffect(() => {
    const refresh = () => setCourses(readExerciseLibrary())
    window.addEventListener('storage', refresh)
    window.addEventListener(UPDATE_EVENT, refresh)
    return () => {
      window.removeEventListener('storage', refresh)
      window.removeEventListener(UPDATE_EVENT, refresh)
    }
  }, [])

  return courses
}

export function saveExerciseLibrary(courses: ExerciseCourse[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(courses))
    window.dispatchEvent(new Event(UPDATE_EVENT))
  } catch {
    throw new Error('Não foi possível salvar a biblioteca neste dispositivo. Verifique o espaço disponível no navegador.')
  }
}
