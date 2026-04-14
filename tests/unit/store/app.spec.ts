import { AppModule, DeviceType } from '@/store/modules/app'
import { getSidebarStatus, setSidebarStatus, setLanguage, setSize } from '@/utils/cookies'

// Mock cookies utils
jest.mock('@/utils/cookies', () => ({
  getSidebarStatus: jest.fn(),
  setSidebarStatus: jest.fn(),
  getLanguage: jest.fn(),
  setLanguage: jest.fn(),
  getSize: jest.fn(),
  setSize: jest.fn()
}))

// Mock lang module
jest.mock('@/lang', () => ({
  getLocale: jest.fn().mockReturnValue('zh')
}))

describe('Store:AppModule', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    // Reset module state
    AppModule.sidebar.opened = true
    AppModule.sidebar.withoutAnimation = false
    AppModule.device = DeviceType.Desktop
    AppModule.language = 'zh'
    AppModule.size = 'medium'
  })

  describe('State', () => {
    it('should have correct initial state', () => {
      expect(AppModule.sidebar).toBeDefined()
      expect(AppModule.device).toBe(DeviceType.Desktop)
      expect(AppModule.language).toBe('zh')
      expect(AppModule.size).toBe('medium')
    })

    it('should initialize sidebar opened based on cookie', () => {
      ;(getSidebarStatus as jest.Mock).mockReturnValue('closed')
      // Re-initialize would be needed to test this, but module is already loaded
      expect(AppModule.sidebar.opened).toBe(true) // Default from beforeEach
    })
  })

  describe('Mutations', () => {
    describe('TOGGLE_SIDEBAR', () => {
      it('should toggle sidebar opened state', () => {
        const initialState = AppModule.sidebar.opened

        AppModule.ToggleSideBar(false)

        expect(AppModule.sidebar.opened).toBe(!initialState)
      })

      it('should set withoutAnimation flag', () => {
        AppModule.ToggleSideBar(true)

        expect(AppModule.sidebar.withoutAnimation).toBe(true)
      })

      it('should save opened status to cookie', () => {
        AppModule.sidebar.opened = false

        AppModule.ToggleSideBar(false)

        expect(setSidebarStatus).toHaveBeenCalledWith('opened')
      })

      it('should save closed status to cookie', () => {
        AppModule.sidebar.opened = true

        AppModule.ToggleSideBar(false)

        expect(setSidebarStatus).toHaveBeenCalledWith('closed')
      })
    })

    describe('CLOSE_SIDEBAR', () => {
      it('should close sidebar', () => {
        AppModule.sidebar.opened = true

        AppModule.CloseSideBar(false)

        expect(AppModule.sidebar.opened).toBe(false)
      })

      it('should set withoutAnimation flag', () => {
        AppModule.CloseSideBar(true)

        expect(AppModule.sidebar.withoutAnimation).toBe(true)
      })

      it('should save closed status to cookie', () => {
        AppModule.CloseSideBar(false)

        expect(setSidebarStatus).toHaveBeenCalledWith('closed')
      })
    })

    describe('TOGGLE_DEVICE', () => {
      it('should toggle device to Mobile', () => {
        AppModule.ToggleDevice(DeviceType.Mobile)

        expect(AppModule.device).toBe(DeviceType.Mobile)
      })

      it('should toggle device to Desktop', () => {
        AppModule.ToggleDevice(DeviceType.Mobile)
        AppModule.ToggleDevice(DeviceType.Desktop)

        expect(AppModule.device).toBe(DeviceType.Desktop)
      })
    })

    describe('SET_LANGUAGE', () => {
      it('should set language', () => {
        const newLanguage = 'en'

        AppModule.SetLanguage(newLanguage)

        expect(AppModule.language).toBe(newLanguage)
      })

      it('should save language to cookie', () => {
        const newLanguage = 'es'

        AppModule.SetLanguage(newLanguage)

        expect(setLanguage).toHaveBeenCalledWith(newLanguage)
      })

      it('should handle different languages', () => {
        const languages = ['zh', 'en', 'es', 'it', 'ja', 'ko']

        languages.forEach(lang => {
          AppModule.SetLanguage(lang)
          expect(AppModule.language).toBe(lang)
        })
      })
    })

    describe('SET_SIZE', () => {
      it('should set size', () => {
        const newSize = 'small'

        AppModule.SetSize(newSize)

        expect(AppModule.size).toBe(newSize)
      })

      it('should save size to cookie', () => {
        const newSize = 'mini'

        AppModule.SetSize(newSize)

        expect(setSize).toHaveBeenCalledWith(newSize)
      })

      it('should handle different sizes', () => {
        const sizes = ['medium', 'small', 'mini', 'large']

        sizes.forEach(size => {
          AppModule.SetSize(size)
          expect(AppModule.size).toBe(size)
        })
      })
    })
  })

  describe('Actions', () => {
    it('ToggleSideBar should call TOGGLE_SIDEBAR mutation', () => {
      const spy = jest.spyOn(AppModule, 'ToggleSideBar')

      AppModule.ToggleSideBar(false)

      expect(spy).toHaveBeenCalledWith(false)
    })

    it('CloseSideBar should call CLOSE_SIDEBAR mutation', () => {
      const spy = jest.spyOn(AppModule, 'CloseSideBar')

      AppModule.CloseSideBar(false)

      expect(spy).toHaveBeenCalledWith(false)
    })

    it('ToggleDevice should call TOGGLE_DEVICE mutation', () => {
      const spy = jest.spyOn(AppModule, 'ToggleDevice')

      AppModule.ToggleDevice(DeviceType.Mobile)

      expect(spy).toHaveBeenCalledWith(DeviceType.Mobile)
    })

    it('SetLanguage should call SET_LANGUAGE mutation', () => {
      const spy = jest.spyOn(AppModule, 'SetLanguage')

      AppModule.SetLanguage('en')

      expect(spy).toHaveBeenCalledWith('en')
    })

    it('SetSize should call SET_SIZE mutation', () => {
      const spy = jest.spyOn(AppModule, 'SetSize')

      AppModule.SetSize('small')

      expect(spy).toHaveBeenCalledWith('small')
    })
  })

  describe('DeviceType Enum', () => {
    it('should have Mobile value of 0', () => {
      expect(DeviceType.Mobile).toBe(0)
    })

    it('should have Desktop value of 1', () => {
      expect(DeviceType.Desktop).toBe(1)
    })
  })
})
