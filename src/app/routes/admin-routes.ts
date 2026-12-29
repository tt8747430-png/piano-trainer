import { isAdminSection } from '@/widgets/settings-screen'
import { createRoute, notFound } from '@tanstack/react-router'
import { adminsOnly, forAdmins } from '../admin-gate/admin-gate'
import { opensAsDialog } from '../settings-dialog/background'
import { notFoundIn, shellRoute, fullScreenRoute } from './layout-routes'
import { adminScreens, designScreens } from './with-words'

const adminRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/admin',
  notFoundComponent: notFoundIn('learn'),
  beforeLoad: async ({ context, location }) => {
    await adminsOnly({ context })
    opensAsDialog.beforeLoad({ location })
  },
  component: forAdmins(async () => (await adminScreens()).AdminPage),
})
const adminSectionRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/admin/$section',
  notFoundComponent: notFoundIn('learn'),
  beforeLoad: async ({ context, params, location }) => {
    await adminsOnly({ context })
    if (!isAdminSection(params.section)) throw notFound()
    opensAsDialog.beforeLoad({ location })
  },
  component: forAdmins(async () => (await adminScreens()).AdminSectionPage),
})
const adminGroupRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/admin/groups/$group',
  notFoundComponent: notFoundIn('learn'),
  beforeLoad: async ({ context, location }) => {
    await adminsOnly({ context })
    opensAsDialog.beforeLoad({ location })
  },
  component: forAdmins(async () => (await adminScreens()).AdminSectionPage),
})
const adminTextRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/admin/texts/$kind/$textId',
  notFoundComponent: notFoundIn('learn'),
  beforeLoad: async ({ context, params }) => {
    await adminsOnly({ context })
    const { isTextKind } = await adminScreens()
    if (!isTextKind(params.kind)) throw notFound()
  },
  component: forAdmins(async () => (await adminScreens()).TextEditorPage),
})
const designSystemRoute = createRoute({
  getParentRoute: () => fullScreenRoute,
  path: '/docs/design-system',
  staticData: { edgeToEdge: true, pending: 'docs' },
  beforeLoad: adminsOnly,
  component: forAdmins(async () => (await designScreens()).DesignSystemPage),
})
const designSystemPageRoute = createRoute({
  getParentRoute: () => fullScreenRoute,
  path: '/docs/design-system/$page',
  staticData: { edgeToEdge: true, pending: 'docs-page' },
  notFoundComponent: notFoundIn('learn'),
  beforeLoad: async ({ context, params }) => {
    await adminsOnly({ context })
    const { isDesignPage } = await designScreens()
    if (!isDesignPage(params.page)) throw notFound()
  },
  component: forAdmins(async () => (await designScreens()).DesignSystemPage),
})

export const adminRoutes = {
  shell: { adminRoute, adminSectionRoute, adminGroupRoute, adminTextRoute },
  fullScreen: { designSystemRoute, designSystemPageRoute },
}
