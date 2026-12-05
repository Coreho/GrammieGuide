import type { InstalledGame } from '@shared/games/gamesSchema'

/** Data URLs above this are dropped: a Windows icon is a few KB, never more. */
const MAX_ICON_DATA_URL_LENGTH = 200_000

export type IconImage = { isEmpty(): boolean; toDataURL(): string }

export type InstalledGameIconDeps = {
  /** `app.getFileIcon`, which on Windows reads the icon inside an .exe or behind a .lnk. */
  getFileIcon: (path: string) => Promise<IconImage>
  /** True only for an existing regular file. */
  isFile: (path: string) => Promise<boolean>
}

/**
 * The Games hub's thumbnail for each installed game: its own Windows icon.
 * Only paths the caregiver saved are read, and only local drive paths: a network
 * (\\server) path could stall Home waiting on the network. Windows hands back a
 * generic file icon even for a path that doesn't exist, so the file is checked
 * first; a game without a readable icon is left out and keeps the gamepad symbol.
 */
export async function readInstalledGameIcons(
  games: readonly InstalledGame[],
  deps: InstalledGameIconDeps
): Promise<Record<string, string>> {
  const entries = await Promise.all(
    games.map(async (game): Promise<[string, string] | null> => {
      if (!/^[a-z]:\\/i.test(game.appPath)) return null
      try {
        if (!(await deps.isFile(game.appPath))) return null
        const image = await deps.getFileIcon(game.appPath)
        if (image.isEmpty()) return null
        const url = image.toDataURL()
        if (!url.startsWith('data:image/png;base64,') || url.length > MAX_ICON_DATA_URL_LENGTH) {
          return null
        }
        return [game.id, url]
      } catch {
        return null
      }
    })
  )
  return Object.fromEntries(entries.filter((entry): entry is [string, string] => entry !== null))
}
