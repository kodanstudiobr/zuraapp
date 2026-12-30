import { useEffect, useState } from 'react'
import { exerciseCourses as defaultExerciseCourses, type ExerciseCourse } from '../data/exerciseCourses'
import { supabase } from './supabase'

const STORAGE_KEY = 'zura:exercise-library:v1'
const DELETED_SLUGS_KEY = 'zura:exercise-library:deleted:v1'
const UPDATE_EVENT = 'zura:exercise-library-updated'

function readDeletedExerciseSlugs(): string[] {
  try {
    const stored = window.localStorage.getItem(DELETED_SLUGS_KEY)
    const parsed: unknown = stored ? JSON.parse(stored) : []
    return Array.isArray(parsed) ? parsed.filter((slug): slug is string => typeof slug === 'string') : []
  } catch {
    return []
  }
}

function writeDeletedExerciseSlugs(slugs: string[]) {
  try {
    window.localStorage.setItem(DELETED_SLUGS_KEY, JSON.stringify(slugs))
  } catch {
    // The remote table remains the source of truth when browser storage is unavailable.
  }
}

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

function writeExerciseCache(courses: ExerciseCourse[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(courses))
  } catch {
    // The Supabase database remains the source of truth if browser storage is full.
  }
}

function mergeExerciseLibrary(remoteCourses: ExerciseCourse[]) {
  const deletedSlugs = new Set(readDeletedExerciseSlugs())
  const merged = new Map<string, ExerciseCourse>()
  defaultExerciseCourses.forEach((course) => {
    if (!deletedSlugs.has(course.slug)) merged.set(course.slug, course)
  })
  readExerciseLibrary().forEach((course) => {
    if (!deletedSlugs.has(course.slug)) merged.set(course.slug, course)
  })
  remoteCourses.forEach((course) => {
    if (course && typeof course.slug === 'string' && !deletedSlugs.has(course.slug)) merged.set(course.slug, course)
  })
  return Array.from(merged.values())
}

async function fetchExerciseLibrary() {
  if (!supabase) return readExerciseLibrary()
  const { data, error } = await supabase
    .from('exercise_library')
    .select('slug, data')
    .order('slug')

  if (error) {
    console.error('Não foi possível carregar a biblioteca do Supabase:', error.message)
    return readExerciseLibrary()
  }

  const remoteCourses = (data ?? [])
    .map((row) => row.data as ExerciseCourse)
    .filter((course) => course && typeof course.slug === 'string')
  const merged = mergeExerciseLibrary(remoteCourses)
  writeExerciseCache(merged)
  return merged
}

export function useExerciseLibrary(): ExerciseCourse[] {
  const [courses, setCourses] = useState<ExerciseCourse[]>(readExerciseLibrary)

  useEffect(() => {
    let active = true
    const refresh = async () => {
      const nextCourses = await fetchExerciseLibrary()
      if (active) setCourses(nextCourses)
    }
    const refreshFromCache = () => setCourses(readExerciseLibrary())
    void refresh()
    window.addEventListener('storage', refreshFromCache)
    window.addEventListener(UPDATE_EVENT, refreshFromCache)
    return () => {
      active = false
      window.removeEventListener('storage', refreshFromCache)
      window.removeEventListener(UPDATE_EVENT, refreshFromCache)
    }
  }, [])

  return courses
}

export async function saveExerciseLibrary(courses: ExerciseCourse[]) {
  if (!supabase) {
    throw new Error('O serviço Supabase não está configurado. Não foi possível publicar as alterações.')
  }

  const { data: userData, error: userError } = await supabase.auth.getUser()
  if (userError || !userData.user) {
    throw new Error('Sua sessão expirou. Entre novamente para salvar o exercício.')
  }

  const updatedAt = new Date().toISOString()
  const rows = courses.map((course) => ({
    slug: course.slug,
    data: course,
    updated_at: updatedAt,
    updated_by: userData.user.id,
  }))
  const { error } = await supabase
    .from('exercise_library')
    .upsert(rows, { onConflict: 'slug' })

  if (error) {
    throw new Error('Não foi possível publicar a biblioteca: ' + error.message)
  }

  const deletedSlugs = new Set(readDeletedExerciseSlugs())
  courses.forEach((course) => deletedSlugs.delete(course.slug))
  writeDeletedExerciseSlugs(Array.from(deletedSlugs))
  writeExerciseCache(courses)
  window.dispatchEvent(new Event(UPDATE_EVENT))
}

export async function deleteExerciseFromLibrary(slug: string) {
  if (!supabase) {
    throw new Error('O serviço Supabase não está configurado. Não foi possível excluir o exercício.')
  }

  const { data: userData, error: userError } = await supabase.auth.getUser()
  if (userError || !userData.user) {
    throw new Error('Sua sessão expirou. Entre novamente para excluir o exercício.')
  }

  const { error } = await supabase
    .from('exercise_library')
    .delete()
    .eq('slug', slug)

  if (error) {
    throw new Error('Não foi possível excluir o exercício: ' + error.message)
  }

  const deletedSlugs = new Set(readDeletedExerciseSlugs())
  deletedSlugs.add(slug)
  writeDeletedExerciseSlugs(Array.from(deletedSlugs))

  const updated = readExerciseLibrary().filter((course) => course.slug !== slug)
  writeExerciseCache(updated)
  window.dispatchEvent(new Event(UPDATE_EVENT))
}
