// E2E de autenticación y permisos en un navegador real (Chromium headless). Lo lanza e2e/run.sh.
import { chromium } from 'playwright'

const BASE = 'http://localhost:5173'
const SHOTS = process.env.SHOTS_DIR
const creds = {
  admin: [process.env.E2E_ADMIN_EMAIL, process.env.E2E_ADMIN_PASSWORD],
  basic: [process.env.E2E_BASIC_EMAIL, process.env.E2E_BASIC_PASSWORD],
  viewer: [process.env.E2E_VIEWER_EMAIL, process.env.E2E_VIEWER_PASSWORD],
}

let failures = 0
const check = (name, ok, extra = '') => {
  if (!ok) failures += 1
  console.log(`${ok ? '✓' : '✗'} ${name}${ok ? '' : ` — ${extra}`}`)
}
const visible = async (locator) => {
  try {
    await locator.first().waitFor({ state: 'visible', timeout: 8000 })
    return true
  } catch {
    return false
  }
}

const browser = await chromium.launch()
const consoleErrors = []

/** Contexto nuevo por escenario: ninguna sesión ni preferencia pasa de uno a otro. */
async function scenario(fn) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } })
  const page = await context.newPage()
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text())
  })
  page.on('pageerror', (err) => consoleErrors.push(String(err)))
  try {
    await fn(page)
  } finally {
    await context.close()
  }
}

async function login(page, [email, password], next) {
  await page.goto(`${BASE}/auth/login${next ? `?next=${encodeURIComponent(next)}` : ''}`)
  await page.getByLabel('Correo').fill(email)
  await page.getByLabel('Contraseña').fill(password)
  await page.getByRole('button', { name: 'Iniciar sesión' }).click()
}

const navLink = (page, name) => page.getByRole('navigation', { name: 'Principal' }).getByRole('link', { name, exact: true })

// 1. Sin sesión: el guard manda al login y conserva el destino.
await scenario(async (page) => {
  await page.goto(`${BASE}/`)
  await page.waitForURL('**/auth/login')
  check('sin sesión, / va a /auth/login', new URL(page.url()).pathname === '/auth/login')
  await page.screenshot({ path: `${SHOTS}/e2e-01-login.png` })

  await page.goto(`${BASE}/administracion/usuarios`)
  await page.waitForURL('**/auth/login?next=*')
  check(
    'una ruta protegida conserva el destino en ?next=',
    new URL(page.url()).searchParams.get('next') === '/administracion/usuarios',
    page.url(),
  )
})

// 2. Credenciales incorrectas y `next` externo.
await scenario(async (page) => {
  await login(page, [creds.admin[0], 'incorrecta-123'])
  check('credenciales incorrectas muestran el mensaje', await visible(page.getByText('Correo o contraseña incorrectos.')))
  check('y no se sale del login', new URL(page.url()).pathname === '/auth/login')
})
await scenario(async (page) => {
  await login(page, creds.admin, '//evil.example')
  await page.waitForURL((url) => url.pathname !== '/auth/login')
  check('un next externo (//evil.example) se ignora', new URL(page.url()).origin === BASE && new URL(page.url()).pathname === '/', page.url())
})

// 3. Admin: menú completo, pantallas, 404 dentro del layout, cierre de sesión.
await scenario(async (page) => {
  await login(page, creds.admin, '/administracion/usuarios')
  check('tras el login vuelve al destino pedido', await visible(page.getByRole('heading', { name: 'Usuarios' })), page.url())
  check('el admin ve Inicio', await visible(navLink(page, 'Inicio')))
  check('el admin ve Usuarios, Sucursales y Roles',
    (await visible(navLink(page, 'Usuarios'))) && (await visible(navLink(page, 'Sucursales'))) && (await visible(navLink(page, 'Roles'))))
  await page.screenshot({ path: `${SHOTS}/e2e-02-admin-menu.png` })

  await navLink(page, 'Sucursales').click()
  check('Sucursales abre su pantalla', await visible(page.getByRole('heading', { name: 'Sucursales' })))
  await navLink(page, 'Roles').click()
  check('Roles abre su pantalla', await visible(page.getByRole('heading', { name: 'Roles' })))

  await page.goto(`${BASE}/ruta-inexistente`)
  check('una ruta inexistente da «Página no encontrada»', await visible(page.getByRole('heading', { name: 'Página no encontrada' })))
  check('y el menú sigue visible (error dentro del layout)', await visible(navLink(page, 'Inicio')))

  await page.getByRole('button', { name: 'Cerrar sesión' }).click()
  await page.waitForURL('**/auth/login')
  const tokens = await page.evaluate(() => Object.keys(localStorage).filter((k) => k.includes('auth-token')))
  check('cerrar sesión lleva al login', true)
  check('y borra el token del almacenamiento', tokens.length === 0, tokens.join(','))
  await page.goto(`${BASE}/administracion/usuarios`)
  await page.waitForURL('**/auth/login?next=*')
  check('después de cerrar sesión las rutas vuelven a pedir login', true)
})

// 4. Usuario sin permisos: solo Inicio y 403 en su sitio.
await scenario(async (page) => {
  await login(page, creds.basic)
  await page.waitForURL((url) => url.pathname === '/')
  check('sin permisos ve Inicio', await visible(navLink(page, 'Inicio')))
  check('sin permisos no ve el grupo Administración', (await page.getByRole('button', { name: 'Administración' }).count()) === 0)
  await page.goto(`${BASE}/administracion/usuarios`)
  check('una ruta sin permiso da «Sin acceso»', await visible(page.getByRole('heading', { name: 'Sin acceso' })))
  check('y el menú sigue visible', await visible(navLink(page, 'Inicio')))
  await page.screenshot({ path: `${SHOTS}/e2e-03-forbidden.png` })
})

// 5. Usuario con solo branches:read: el menú muestra solo Sucursales.
await scenario(async (page) => {
  await login(page, creds.viewer)
  await page.waitForURL((url) => url.pathname === '/')
  await page.getByRole('button', { name: 'Administración' }).click()
  check('con branches:read ve Sucursales', await visible(navLink(page, 'Sucursales')))
  check('y no ve Usuarios ni Roles', (await navLink(page, 'Usuarios').count()) === 0 && (await navLink(page, 'Roles').count()) === 0)
  await navLink(page, 'Sucursales').click()
  check('puede abrir Sucursales', await visible(page.getByRole('heading', { name: 'Sucursales' })))
  await page.goto(`${BASE}/administracion/roles`)
  check('Roles le da «Sin acceso»', await visible(page.getByRole('heading', { name: 'Sin acceso' })))
})

// 6. Sucursales: el admin lista y edita; quien solo lee no ve acciones de edición.
const BRANCH = 'Punto Sao Paulo'
await scenario(async (page) => {
  await login(page, creds.admin, '/administracion/sucursales')
  check('el admin ve la sucursal sembrada', await visible(page.getByRole('rowheader', { name: BRANCH })))
  check('el admin ve el botón Editar', await visible(page.getByRole('button', { name: 'Editar' })))
  await page.screenshot({ path: `${SHOTS}/e2e-04-branches.png` })

  await page.getByRole('button', { name: 'Editar' }).first().click()
  const dialog = page.getByRole('dialog')
  check('Editar abre el modal', await visible(dialog.getByRole('heading', { name: 'Editar sucursal' })))
  check('el código no se puede editar', await dialog.getByLabel('Código').isDisabled())

  await dialog.getByLabel('Zona horaria').fill('Marte/Olympus')
  await dialog.getByRole('button', { name: 'Guardar' }).click()
  check('una zona horaria inválida se rechaza en el formulario', await visible(dialog.getByText(/Zona horaria no válida/)))

  await dialog.getByLabel('Zona horaria').fill('America/Mexico_City')
  await dialog.getByLabel('Nombre').fill(`${BRANCH} E2E`)
  await dialog.getByRole('button', { name: 'Guardar' }).click()
  check('al guardar se cierra el modal y la tabla refleja el cambio', await visible(page.getByRole('rowheader', { name: `${BRANCH} E2E` })))

  // Restaura el nombre para dejar la BD local como estaba.
  await page.getByRole('button', { name: 'Editar' }).first().click()
  await page.getByRole('dialog').getByLabel('Nombre').fill(BRANCH)
  await page.getByRole('dialog').getByRole('button', { name: 'Guardar' }).click()
  check('el nombre se restaura', await visible(page.getByRole('rowheader', { name: BRANCH, exact: true })))
})
await scenario(async (page) => {
  await login(page, creds.viewer, '/administracion/sucursales')
  check('quien solo lee ve la sucursal asignada', await visible(page.getByRole('rowheader', { name: BRANCH })))
  check('y no ve el botón Editar', (await page.getByRole('button', { name: 'Editar' }).count()) === 0)
})

await browser.close()

const unexpected = consoleErrors.filter((text) => !/favicon|Failed to load resource: the server responded with a status of 4\d\d/.test(text))
check('sin errores de consola inesperados', unexpected.length === 0, unexpected.join(' | '))
console.log(failures === 0 ? '\nE2E OK' : `\nE2E CON ${failures} FALLO(S)`)
process.exit(failures === 0 ? 0 : 1)
