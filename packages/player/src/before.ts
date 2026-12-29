// What a page can do before the 3D program arrives: know whether this device draws in 3D, and ask for the first files.

/** False where 3D cannot work: then show the still pictures. */
export function supported() {
  try {
    return !!document.createElement('canvas').getContext('webgl2')
  } catch {
    return false
  }
}

export const motionFile = (exercise: string, body: string) => `motions/${body.startsWith('f') ? 'f' : 'm'}/${exercise}.mvm`
export const bodyFile = (body: string) => `bodies/${body}.mvb`
