import { langs } from '../src/config.ts'

/** Every text that comes in several languages, with its place. */
export function texts(value, path = '', found = []) {
  if (Array.isArray(value)) value.forEach((item, i) => texts(item, `${path}[${i}]`, found))
  else if (value && typeof value === 'object') {
    if (langs.some(lang => lang in value)) found.push([path, value])
    else for (const [key, item] of Object.entries(value)) texts(item, path ? `${path}.${key}` : key, found)
  }
  return found
}
