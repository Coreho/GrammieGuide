import { describe, expect, it, vi } from 'vitest'
import { readInstalledGameIcons } from '../../src/main/services/games/installedGameIcons'
import type { InstalledGame } from '../../src/shared/games/gamesSchema'

const PNG = 'data:image/png;base64,iVBORw0KGgo='

function game(id: string, appPath: string): InstalledGame {
  return { id, label: id, appPath, colorIndex: 0 }
}

function image(url = PNG, empty = false): { isEmpty: () => boolean; toDataURL: () => string } {
  return { isEmpty: () => empty, toDataURL: () => url }
}

describe('readInstalledGameIcons', () => {
  it('returns each existing game’s Windows icon keyed by game id', async () => {
    const getFileIcon = vi.fn(async () => image())
    const icons = await readInstalledGameIcons(
      [game('solitaire', 'C:\\Games\\Solitaire.exe'), game('cards', 'D:\\Cards.lnk')],
      { getFileIcon, isFile: async () => true }
    )
    expect(icons).toEqual({ solitaire: PNG, cards: PNG })
    expect(getFileIcon).toHaveBeenCalledWith('C:\\Games\\Solitaire.exe')
  })

  it('leaves out a missing file, because Windows returns a generic icon for any path', async () => {
    const getFileIcon = vi.fn(async () => image())
    const icons = await readInstalledGameIcons(
      [game('gone', 'C:\\Games\\Gone.exe'), game('here', 'C:\\Games\\Here.exe')],
      { getFileIcon, isFile: async (path) => path.endsWith('Here.exe') }
    )
    expect(icons).toEqual({ here: PNG })
    expect(getFileIcon).toHaveBeenCalledTimes(1)
  })

  it('never touches a network path', async () => {
    const isFile = vi.fn(async () => true)
    const getFileIcon = vi.fn(async () => image())
    const icons = await readInstalledGameIcons([game('net', '\\\\server\\share\\Game.exe')], {
      getFileIcon,
      isFile
    })
    expect(icons).toEqual({})
    expect(isFile).not.toHaveBeenCalled()
    expect(getFileIcon).not.toHaveBeenCalled()
  })

  it('drops failures, empty images and anything that is not a small PNG data URL', async () => {
    const icons = await readInstalledGameIcons(
      [
        game('throws', 'C:\\a.exe'),
        game('statFails', 'C:\\b.exe'),
        game('empty', 'C:\\c.exe'),
        game('notPng', 'C:\\d.exe'),
        game('huge', 'C:\\e.exe'),
        game('fine', 'C:\\f.exe')
      ],
      {
        isFile: async (path) => {
          if (path === 'C:\\b.exe') throw new Error('EPERM')
          return true
        },
        getFileIcon: async (path) => {
          if (path === 'C:\\a.exe') throw new Error('no icon')
          if (path === 'C:\\c.exe') return image(PNG, true)
          if (path === 'C:\\d.exe') return image('data:image/svg+xml;base64,PHN2Zz4=')
          if (path === 'C:\\e.exe') return image(PNG + 'A'.repeat(200_000))
          return image()
        }
      }
    )
    expect(icons).toEqual({ fine: PNG })
  })
})
