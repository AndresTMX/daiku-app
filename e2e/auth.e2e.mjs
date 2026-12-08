// E2E de autenticación y permisos en un navegador real (Chromium headless). Lo lanza e2e/run.sh.
import { execFileSync } from 'node:child_process'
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

// 7. Clientes: el admin da de alta y completa el expediente; búsqueda y pestañas viven en la URL.
const CLIENT = 'E2E Cliente Uno'
await scenario(async (page) => {
  await login(page, creds.admin, '/ventas/clientes')
  check('Ventas > Clientes abre su pantalla', await visible(page.getByRole('heading', { name: 'Clientes', exact: true })))
  const firstClient = page.getByRole('link', { name: /^E2E Masivo/ }).first()
  await firstClient.waitFor({ timeout: 8000 })
  const [linkColor, textColor] = await Promise.all([
    firstClient.evaluate((el) => getComputedStyle(el).color),
    page.locator('main').evaluate((el) => getComputedStyle(el).color),
  ])
  check('el nombre del cliente se ve como enlace (color distinto al del texto)', linkColor !== textColor, `${linkColor} vs ${textColor}`)

  await page.getByRole('button', { name: 'Nuevo cliente' }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('button', { name: 'Crear cliente' }).click()
  check('el nombre vacío se rechaza en el formulario', await visible(dialog.getByText(/Escribe el nombre del cliente|Please fill out this field|Rellena este campo/i)))
  await dialog.getByLabel('Nombre o razón social').fill(`  ${CLIENT}  `)
  await dialog.getByRole('button', { name: 'Crear cliente' }).click()
  await page.waitForURL(/\/ventas\/clientes\/[0-9a-f-]{36}/)
  check('al crear abre el detalle del cliente', await visible(page.getByRole('heading', { name: CLIENT })))
  await page.screenshot({ path: `${SHOTS}/e2e-05-client-detail.png` })
  const tabBox = await page.getByRole('tab', { name: 'Contactos' }).boundingBox()
  const tabsBox = await page.getByRole('tablist').boundingBox()
  check('las pestañas miden lo que su texto y van a la izquierda', tabBox !== null && tabsBox !== null && tabBox.width < 160 && Math.abs(tabBox.x - tabsBox.x) <= 2, JSON.stringify({ tabBox, tabsBox }))

  const addContactBtn = page.getByRole('button', { name: 'Agregar contacto' })
  await addContactBtn.click()
  const contact = page.getByRole('dialog')
  await contact.waitFor()
  await page.waitForFunction(() => { const r = document.querySelector('[data-testid="form-drawer"]')?.getBoundingClientRect(); return !!r && Math.abs(r.right - window.innerWidth) <= 2 })
  const dBox = await page.getByTestId('form-drawer').boundingBox()
  const vp = page.viewportSize()
  check('el drawer mide ~448px y va pegado a la derecha', dBox !== null && vp !== null && Math.abs(dBox.width - 448) <= 2 && Math.abs(dBox.x + dBox.width - vp.width) <= 2, JSON.stringify(dBox))
  check('el drawer tiene botón de cierre y pie con Cancelar/Guardar', (await visible(contact.getByRole('button', { name: /Close|Cerrar/i }).first())) && (await visible(contact.getByRole('button', { name: 'Cancelar' }))) && (await visible(contact.getByRole('button', { name: 'Guardar' }))))
  await page.mouse.click(5, 300)
  check('clic fuera no cierra el drawer', await visible(contact))
  await contact.getByRole('heading', { name: 'Nuevo contacto' }).click()
  await page.keyboard.press('Escape')
  await contact.waitFor({ state: 'hidden' })
  check('Esc cierra y el foco vuelve al botón que lo abrió', await addContactBtn.evaluate((el) => el === document.activeElement))
  await addContactBtn.click()
  await contact.getByLabel('Nombre', { exact: true }).fill('Ana Pérez')
  await contact.getByLabel('Teléfono').fill('55 abcd')
  await contact.getByLabel('Correo').fill('no-es-correo')
  await contact.getByRole('button', { name: 'Guardar' }).click()
  check('un correo y un teléfono inválidos se rechazan', (await visible(contact.getByText(/Correo no válido/))) && (await visible(contact.getByText(/Escribe 10 dígitos|solo admite dígitos/))))
  await contact.getByLabel('Teléfono').fill('(442) 123-4567')
  await contact.getByLabel('Correo').fill('  Ana@Test.LOCAL ')
  await contact.getByText('Decide', { exact: true }).click()
  await contact.getByText('Contacto principal').click()
  await contact.getByRole('button', { name: /Relación con el cliente/ }).click()
  await page.getByRole('option', { name: 'Cónyuge o pareja' }).click()
  await contact.getByRole('button', { name: 'Guardar' }).click()
  check('el contacto aparece como principal', await visible(page.getByText('Ana Pérez')) && (await visible(page.getByText('Principal', { exact: true }))))
  check('el correo se guardó en minúsculas y el teléfono con formato único', (await visible(page.getByText('ana@test.local', { exact: true }))) && (await visible(page.getByText('442 123 4567', { exact: true }))))
  check('y muestra su relación con el cliente', await visible(page.getByTestId('contact-relationship').filter({ hasText: 'Cónyuge o pareja' })))

  await page.getByRole('button', { name: 'Editar', exact: true }).click()
  const editContact = page.getByRole('dialog')
  check('Editar contacto abre el drawer con sus datos', (await visible(editContact.getByRole('heading', { name: 'Editar contacto' }))) && (await editContact.getByLabel('Nombre', { exact: true }).inputValue()) === 'Ana Pérez')
  await editContact.getByLabel('Nombre', { exact: true }).fill('Ana Pérez Ruiz')
  await editContact.getByRole('button', { name: 'Guardar' }).click()
  check('al guardar, el contacto muestra el cambio', await visible(page.getByText('Ana Pérez Ruiz')))
  await page.getByRole('button', { name: 'Archivar', exact: true }).first().click()
  await page.getByRole('button', { name: 'Reactivar', exact: true }).first().waitFor()
  check('un contacto se archiva y deja de ofrecer Editar', (await page.getByRole('button', { name: 'Editar', exact: true }).count()) === 0)
  await page.getByRole('button', { name: 'Reactivar', exact: true }).first().click()
  check('y se reactiva', await visible(page.getByRole('button', { name: 'Editar', exact: true })))

  await page.getByRole('tab', { name: 'Domicilios' }).click()
  check('la pestaña activa se guarda en la URL', new URL(page.url()).searchParams.get('tab') === 'addresses', page.url())
  await page.getByRole('button', { name: 'Agregar domicilio' }).click()
  const address = page.getByRole('dialog')
  await address.getByLabel('Calle', { exact: true }).fill('Av. Siempre Viva')
  await address.getByLabel('Núm. exterior').fill('742')
  await address.getByLabel('Núm. interior').fill('B')
  await address.getByLabel('Ubicación en Google Maps').fill('https://evil.example/maps')
  await address.getByRole('button', { name: 'Guardar' }).click()
  check('un enlace que no es de Google Maps se rechaza', await visible(address.getByText(/Pega un enlace de Google Maps/)))
  await address.getByLabel('Ubicación en Google Maps').fill('https://maps.app.goo.gl/AbC123')
  await address.getByRole('button', { name: 'Guardar' }).click()
  check('el domicilio aparece con la etiqueta por defecto', (await visible(page.getByText('Av. Siempre Viva 742, Int. B'))) && (await visible(page.getByText('Principal', { exact: true }))))
  const mapsLink = page.getByRole('link', { name: /Ver en Google Maps/ })
  check('y ofrece «Ver en Google Maps» en una pestaña nueva y segura',
    (await visible(mapsLink)) &&
    (await mapsLink.getAttribute('href')) === 'https://maps.app.goo.gl/AbC123' &&
    (await mapsLink.getAttribute('target')) === '_blank' &&
    ((await mapsLink.getAttribute('rel')) ?? '').includes('noopener'))

  await page.getByRole('button', { name: 'Editar' }).click()
  const editAddress = page.getByRole('dialog')
  check('Editar abre el domicilio con sus datos', (await visible(editAddress.getByRole('heading', { name: 'Editar domicilio' }))) && (await editAddress.getByLabel('Calle', { exact: true }).inputValue()) === 'Av. Siempre Viva' && (await editAddress.getByLabel('Núm. exterior').inputValue()) === '742' && (await editAddress.getByLabel('Núm. interior').inputValue()) === 'B' && (await editAddress.getByLabel('Ubicación en Google Maps').inputValue()) === 'https://maps.app.goo.gl/AbC123')
  await editAddress.getByLabel('Núm. exterior').fill('800')
  await editAddress.getByLabel('Ubicación en Google Maps').fill('')
  await editAddress.getByRole('button', { name: 'Guardar' }).click()
  check('al guardar la edición la lista refleja la calle nueva', await visible(page.getByText('Av. Siempre Viva 800, Int. B')))
  check('y quitar la ubicación oculta el enlace a Maps', (await page.getByRole('link', { name: /Ver en Google Maps/ }).count()) === 0)
  await page.getByRole('button', { name: 'Archivar', exact: true }).click()
  check('un domicilio se archiva y deja de ofrecer Editar', (await visible(page.getByText('Archivado'))) && (await page.getByRole('button', { name: 'Editar' }).count()) === 0)
  await page.getByRole('button', { name: 'Reactivar', exact: true }).click()
  check('y se puede reactivar', await visible(page.getByRole('button', { name: 'Editar' })))

  await page.getByRole('tab', { name: 'Comentarios' }).click()
  await page.getByLabel('Comentario', { exact: true }).fill('Prefiere llamadas por la tarde')
  await page.getByRole('button', { name: 'Agregar comentario' }).click()
  // Se excluye el <textarea>: React refleja lo tecleado en su texto y coincidiría antes de que termine el guardado.
  check('el comentario aparece en la lista', await visible(page.getByText('Prefiere llamadas por la tarde').and(page.locator(':not(textarea)'))))
  const formCleared = await page
    .waitForFunction(() => document.querySelector('textarea[name="body"]')?.value === '', null, { timeout: 8000 })
    .then(() => true, () => false)
  check('y el formulario se limpia', formCleared)
  check('el comentario muestra quién lo escribió', await visible(page.getByTestId('comment-author').filter({ hasText: 'Eva Admin' })))
  check('con su avatar de iniciales', (await visible(page.getByRole('img', { name: 'Eva Admin' }))) && (await page.getByRole('img', { name: 'Eva Admin' }).first().innerText()) === 'EA')
  await page.screenshot({ path: `${SHOTS}/e2e-06-client-comments.png` })

  await page.reload()
  check('al recargar se conserva la pestaña de la URL', await visible(page.getByText('Prefiere llamadas por la tarde')))

  await page.goto(`${BASE}/ventas/clientes/00000000-0000-0000-0000-000000000000`)
  check('un cliente inexistente muestra el error y el enlace de regreso', (await visible(page.getByText(/no existe o no tienes acceso/))) && (await visible(page.getByRole('link', { name: /Clientes/ }))))

  await page.goto(`${BASE}/ventas/clientes?q=${encodeURIComponent('cliente uno')}`)
  check('la búsqueda de la URL filtra por nombre', await visible(page.getByRole('link', { name: CLIENT })))
  await page.goto(`${BASE}/ventas/clientes?q=${encodeURIComponent('zzz-no-existe')}`)
  check('una búsqueda sin resultados lo dice', await visible(page.getByText('Ningún cliente coincide con la búsqueda.')))
  await page.goto(`${BASE}/ventas/clientes?q=${encodeURIComponent('%')}`)
  check('el comodín % se busca literal (no devuelve todo)', await visible(page.getByText('Ningún cliente coincide con la búsqueda.')))
})

// 8. Quien solo lee clientes ve el expediente sin acciones de escritura.
await scenario(async (page) => {
  await login(page, creds.viewer, '/ventas/clientes')
  check('quien solo lee ve el listado', await visible(page.getByRole('link', { name: CLIENT })))
  check('y no ve «Nuevo cliente»', (await page.getByRole('button', { name: 'Nuevo cliente' }).count()) === 0)
  await page.getByRole('link', { name: CLIENT }).click()
  check('abre el detalle', await visible(page.getByRole('heading', { name: CLIENT })))
  check('no ve «Agregar contacto» ni «Archivar cliente»',
    (await visible(page.getByText('Ana Pérez'))) &&
    (await page.getByRole('button', { name: 'Agregar contacto' }).count()) === 0 &&
    (await page.getByRole('button', { name: 'Archivar cliente' }).count()) === 0)
  await page.getByRole('tab', { name: 'Comentarios' }).click()
  check('en Comentarios no ve el formulario de alta', (await visible(page.getByText('Prefiere llamadas por la tarde'))) && (await page.getByRole('button', { name: 'Agregar comentario' }).count()) === 0)
  check('pero sí ve quién comentó (el directorio no pide users:read)', await visible(page.getByTestId('comment-author').filter({ hasText: 'Eva Admin' })))
  await page.getByRole('tab', { name: 'Domicilios' }).click()
  check('quien solo lee ve el domicilio sin Editar ni Archivar', (await visible(page.getByText('Av. Siempre Viva 800, Int. B'))) && (await page.getByRole('button', { name: 'Editar' }).count()) === 0 && (await page.getByRole('button', { name: 'Archivar', exact: true }).count()) === 0)
})
await scenario(async (page) => {
  await login(page, creds.basic, '/ventas/clientes')
  check('sin clients:read la ruta da «Sin acceso»', await visible(page.getByRole('heading', { name: 'Sin acceso' })))
})

// 9. Archivar: desaparece del listado salvo que se pidan los archivados.
await scenario(async (page) => {
  await login(page, creds.admin, '/ventas/clientes')
  await page.getByRole('link', { name: CLIENT }).click()
  await page.getByRole('button', { name: 'Archivar cliente' }).click()
  check('al archivar el cliente queda marcado', await visible(page.getByText('Archivado').first()))
  await page.getByRole('link', { name: '← Clientes' }).click()
  await page.waitForURL('**/ventas/clientes')
  check('el archivado no aparece en el listado normal', (await visible(page.getByText(/Aún no hay clientes|Ningún cliente/))) || (await page.getByRole('link', { name: CLIENT }).count()) === 0)
  await page.getByText('Incluir archivados').click()
  check('con «Incluir archivados» vuelve a aparecer', await visible(page.getByRole('link', { name: CLIENT })))
  check('y el filtro queda en la URL', new URL(page.url()).searchParams.get('archivados') === '1', page.url())
})

// 10. Listado grande: scroll infinito con cursor y búsqueda en la BD (sin acentos ni mayúsculas).
await scenario(async (page) => {
  await login(page, creds.admin, `/ventas/clientes?q=${encodeURIComponent('e2e masivo')}`)
  const rows = page.getByRole('link', { name: /^E2E Masivo/ })
  check('la primera página trae 50 clientes', (await visible(rows)) && (await rows.count()) === 50, String(await rows.count()))
  await page.screenshot({ path: `${SHOTS}/e2e-07-clients-infinite.png` })

  let count = await rows.count()
  for (let i = 0; i < 12 && count < 120; i += 1) {
    await rows.last().scrollIntoViewIfNeeded()
    await page.waitForTimeout(700)
    count = await rows.count()
  }
  check('al bajar se cargan las páginas siguientes hasta los 120', count === 120, String(count))
  const names = await rows.allInnerTexts()
  check('sin repetidos ni faltantes', new Set(names).size === 120 && names.every((n, i) => n === `E2E Masivo ${String(i + 1).padStart(3, '0')}`))
  check('al terminar ya no ofrece «Cargar más»', (await page.getByRole('button', { name: 'Cargar más' }).count()) === 0)

  await page.goto(`${BASE}/ventas/clientes?q=${encodeURIComponent('NANDU arbol')}`)
  check('la búsqueda ignora acentos y mayúsculas', await visible(page.getByRole('link', { name: 'E2E Ñandú Árbol' })))

  await page.goto(`${BASE}/ventas/clientes?q=${encodeURIComponent('e2e masivo 1')}`)
  await page.getByRole('link', { name: 'E2E Masivo 100' }).waitFor({ timeout: 8000 })
  // Búsqueda por palabras: «1» coincide con cualquier nombre que lo contenga (001, 010–019, 021…091, 100–120 = 40).
  check('una palabra más filtra en la BD', (await rows.count()) === 40, String(await rows.count()))
})

// 11. Búsqueda por palabras, contactos, total, escritura rápida, vuelta con filtro y realtime.
await scenario(async (page) => {
  const nandu = page.getByRole('link', { name: 'E2E Ñandú Árbol' })
  await login(page, creds.admin, `/ventas/clientes?q=${encodeURIComponent('arbol nandu')}`)
  check('las palabras se buscan en cualquier orden', await visible(nandu))

  await page.goto(`${BASE}/ventas/clientes?q=${encodeURIComponent('5577771234')}`)
  check('se encuentra por el teléfono de un contacto, sin espacios', await visible(nandu))
  await page.goto(`${BASE}/ventas/clientes?q=${encodeURIComponent('NANDU.contacto@e2e.test')}`)
  check('se encuentra por el correo de un contacto', await visible(nandu))
  await page.goto(`${BASE}/ventas/clientes?q=${encodeURIComponent('arbol zzzz')}`)
  check('con una palabra que no coincide no hay resultados', await visible(page.getByText('Ningún cliente coincide con la búsqueda.')))

  await page.goto(`${BASE}/ventas/clientes?q=${encodeURIComponent('e2e masivo')}`)
  check('muestra el total de coincidencias', await visible(page.getByTestId('clients-count').filter({ hasText: '50 de 120 clientes' })))

  // Escribir rápido no pierde teclas y la URL se actualiza al terminar.
  await page.goto(`${BASE}/ventas/clientes`)
  const input = page.getByLabel('Buscar cliente')
  await input.waitFor({ timeout: 8000 })
  await input.pressSequentially('e2e masivo 05', { delay: 25 })
  await page.waitForTimeout(1200)
  check('escribir rápido conserva el texto completo', (await input.inputValue()) === 'e2e masivo 05', await input.inputValue())
  check('y la URL lo refleja', new URL(page.url()).searchParams.get('q') === 'e2e masivo 05', page.url())

  // Del detalle se vuelve al listado con la misma búsqueda.
  await page.getByRole('link', { name: /^E2E Masivo 05/ }).first().click()
  await page.getByRole('link', { name: '← Clientes' }).click()
  await page.waitForURL(/\/ventas\/clientes\?/)
  check('«← Clientes» conserva la búsqueda', new URL(page.url()).searchParams.get('q') === 'e2e masivo 05', page.url())
  check('y el campo la muestra', (await page.getByLabel('Buscar cliente').inputValue()) === 'e2e masivo 05')

  // Realtime: otro «usuario» crea un cliente y aparece sin recargar.
  await page.goto(`${BASE}/ventas/clientes?q=${encodeURIComponent('e2e realtime')}`)
  await visible(page.getByText('Ningún cliente coincide con la búsqueda.'))
  execFileSync('docker', ['exec', 'supabase_db_daiku-db', 'psql', '-U', 'postgres', '-q', '-c', "insert into public.clients (kind, name) values ('individual', 'E2E Realtime Cliente')"])
  check('un cliente creado por otra sesión aparece sin recargar', await visible(page.getByRole('link', { name: 'E2E Realtime Cliente' })))
})

// 12. Inicio (maqueta) y alta de prospecto: el botón es lo único real y lleva a la página; el paso 1 busca clientes reales.
await scenario(async (page) => {
  await login(page, creds.admin)
  check('el inicio es una vista previa del tablero', (await visible(page.getByText('Vista previa', { exact: true }))) && (await visible(page.getByText('Prospecciones del mes'))))
  await page.screenshot({ path: `${SHOTS}/e2e-08-dashboard.png` })
  await page.getByRole('button', { name: '+ Nuevo prospecto' }).click()
  await page.waitForURL('**/ventas/prospectos/nuevo')
  check('«+ Nuevo prospecto» abre la página de alta', await visible(page.getByRole('heading', { name: 'Nuevo prospecto' })))

  // En una pantalla ancha el contenido mide 1200 px como máximo y queda centrado en el área principal.
  await page.setViewportSize({ width: 1920, height: 900 })
  const box = await page.getByTestId('page-container').boundingBox()
  // clientWidth excluye la barra de desplazamiento, que no es parte del área donde se centra el contenido.
  const main = await page.locator('main').evaluate((el) => ({ x: el.getBoundingClientRect().x, width: el.clientWidth }))
  check('el contenido mide como máximo 1200 px', box !== null && Math.round(box.width) === 1200, String(box?.width))
  check('y queda centrado en el área principal', box !== null && main !== null && Math.abs(box.x - main.x - (main.x + main.width - (box.x + box.width))) <= 1, JSON.stringify({ box, main }))
  await page.screenshot({ path: `${SHOTS}/e2e-10-wide-layout.png` })
  await page.setViewportSize({ width: 1280, height: 800 })

  // El levantamiento responde cuándo, quién va, dónde y con quién.
  check('el levantamiento pide Fecha y Hora', (await visible(page.getByLabel('Fecha'))) && (await visible(page.getByLabel('Hora', { exact: true }))))
  check('el responsable es quien captura por defecto', await visible(page.getByRole('button', { name: /Eva Admin/ })))
  check('sin cliente elegido se captura el domicilio', await visible(page.getByLabel('Calle', { exact: true })))
  check('el domicilio nuevo permite pegar la ubicación de Maps', await visible(page.getByLabel('Ubicación en Google Maps')))
  check('y el contacto principal del cliente atiende por defecto', await visible(page.getByText('El contacto principal del cliente')))

  await page.getByText('Buscar cliente', { exact: true }).click()
  const search = page.getByRole('searchbox', { name: 'Buscar cliente' })
  await search.fill('5577771234')
  check('el selector busca por el teléfono de un contacto', await visible(page.getByRole('option', { name: /E2E Ñandú Árbol/ })))
  await search.fill('nandu arbol')
  await page.getByRole('option', { name: /E2E Ñandú Árbol/ }).click()
  check('al elegir un cliente el selector lo muestra', await visible(page.getByText('E2E Ñandú Árbol', { exact: true })))
  check('con un cliente se ofrece su domicilio para el levantamiento', await visible(page.getByText('Obra · Calle Falsa 123 · Colonia E2E')))
  check('y su contacto principal atiende en el sitio', await visible(page.getByText('Contacto E2E · 55 7777 1234')))
  check('al elegir un domicilio ya no se pide capturarlo', (await page.getByLabel('Calle', { exact: true }).count()) === 0)
  check('el domicilio elegido ofrece su enlace de Maps', (await page.getByRole('link', { name: /Ver en Google Maps/ }).getAttribute('href')) === 'https://maps.app.goo.gl/E2eObra')
  await page.getByRole('button', { name: /Obra · Calle Falsa/ }).click()
  await page.getByRole('option', { name: 'Otro domicilio…' }).click()
  check('«Otro domicilio» pide calle y ubicación de Maps', (await visible(page.getByLabel('Calle', { exact: true }))) && (await visible(page.getByLabel('Ubicación en Google Maps'))) && (await visible(page.getByLabel('Núm. exterior'))))
  await page.getByRole('button', { name: /Contacto E2E/ }).click()
  await page.getByRole('option', { name: 'Otra persona…' }).click()
  check('«Otra persona» pide también su relación con el cliente', await visible(page.getByLabel('Relación con el cliente')))
  await page.screenshot({ path: `${SHOTS}/e2e-09-new-prospect.png`, fullPage: true })

  // Se vuelve al domicilio y al contacto del cliente para el alta real.
  await page.getByRole('button', { name: /Otro domicilio/ }).click()
  await page.getByRole('option', { name: /Obra · Calle Falsa/ }).click()
  await page.getByRole('button', { name: /Otra persona/ }).click()
  await page.getByRole('option', { name: /Contacto E2E/ }).click()

  // Alta real con un cliente existente: crea proyecto y levantamiento y lleva a la página del proyecto.
  await page.getByRole('button', { name: 'Crear prospecto' }).click()
  check('sin datos obligatorios no se guarda y se avisa', await visible(page.getByText('Revisa los campos marcados.')))
  await page.getByLabel('Nombre del proyecto').fill('E2E Cocina Integral')
  await page.getByRole('button', { name: /Sucursal|Elige una sucursal/ }).first().click()
  await page.getByRole('option').first().click()
  await page.getByLabel('Detalles').fill('Remodelación de cocina\ncon isla central')
  await page.getByLabel('Fecha').fill('2030-01-15')
  await page.getByLabel('Hora', { exact: true }).fill('10:00')
  await page.getByRole('button', { name: 'Crear prospecto' }).click()
  await page.waitForURL(/\/ventas\/proyectos\/[0-9a-f-]{36}$/)
  check('al crear lleva a la página del proyecto', await visible(page.getByRole('heading', { name: 'E2E Cocina Integral' })))
  check('el proyecto nace como prospecto con la visita agendada', (await visible(page.getByText('Prospecto', { exact: true }))) && (await visible(page.getByText('Visita agendada', { exact: true }))))
  const tabs = page.getByRole('tablist', { name: 'Secciones del proyecto' })
  check('las pestañas muestran los procesos', (await tabs.getByRole('tab').allTextContents()).map((t) => t.replace(/\d+/g, '').trim()).join('|') === 'Resumen|Levantamientos|Eventos|Cotización|Archivos|Historial')
  check('el resumen trae el domicilio y el responsable', (await visible(page.getByText('Calle Falsa 123'))) && (await visible(page.getByText('Eva Admin'))))
  await tabs.getByRole('tab', { name: /Levantamientos/ }).click()
  check('Levantamientos muestra la visita con quién va, dónde y con quién', (await visible(page.getByTestId('visit').filter({ hasText: 'Eva Admin' }))) && (await visible(page.getByTestId('visit').filter({ hasText: 'Calle Falsa 123' }))) && (await visible(page.getByTestId('visit').filter({ hasText: 'Contacto E2E' }))))
  await tabs.getByRole('tab', { name: /Eventos/ }).click()
  check('Eventos es una vista previa con próximos y pasados', (await visible(page.getByText(/Vista previa conceptual: aquí se agendarán/))) && (await visible(page.getByRole('heading', { name: 'Próximos' }))) && (await visible(page.getByRole('heading', { name: 'Pasados' }))))
  await page.mouse.wheel(0, 400); await page.waitForTimeout(300)
  check('al hacer scroll en Eventos solo se mueve el contenido, no toda la página', (await page.evaluate(() => document.scrollingElement.scrollTop)) === 0 && (await page.evaluate(() => document.scrollingElement.scrollHeight <= innerHeight)))
  await page.getByRole('button', { name: 'Llamada', exact: true }).click()
  check('el filtro por tipo deja solo las llamadas', (await page.getByTestId('event-preview').count()) === 1)
  await tabs.getByRole('tab', { name: /Historial/ }).click()
  check('Historial registra la creación del prospecto', await visible(page.getByTestId('history-entry').filter({ hasText: 'Prospecto creado' })))
  await tabs.getByRole('tab', { name: /Cotización/ }).click()
  check('Cotización es una vista previa conceptual', await visible(page.getByText(/Vista previa conceptual: las cotizaciones/)))
  await tabs.getByRole('tab', { name: /Archivos/ }).click()
  check('Archivos es una vista previa conceptual', await visible(page.getByText(/Vista previa conceptual: aquí se subirán/)))
  await page.screenshot({ path: `${SHOTS}/e2e-11-project.png` })

  // La misma persona no puede tener dos levantamientos a la misma hora: la BD lo rechaza y no se crea nada.
  await page.goto(`${BASE}/ventas/prospectos/nuevo`)
  await page.getByText('Buscar cliente', { exact: true }).click()
  await page.getByRole('searchbox', { name: 'Buscar cliente' }).fill('nandu arbol')
  await page.getByRole('option', { name: /E2E Ñandú Árbol/ }).click()
  await page.getByLabel('Nombre del proyecto').fill('E2E Choca')
  await page.getByRole('button', { name: /Sucursal|Elige una sucursal/ }).first().click()
  await page.getByRole('option').first().click()
  await page.getByLabel('Fecha').fill('2030-01-15')
  await page.getByLabel('Hora', { exact: true }).fill('10:30')
  await page.getByRole('button', { name: 'Crear prospecto' }).click()
  check('un traslape de agenda se rechaza con un mensaje claro', await visible(page.getByText(/ya tiene un levantamiento a esa hora/)))
  check('y se queda en el formulario', page.url().endsWith('/ventas/prospectos/nuevo'))

  // Cliente nuevo, sin levantamiento: crea cliente, contacto y proyecto en un solo paso.
  await page.reload()
  await page.getByText('Cliente nuevo', { exact: true }).click()
  check('«Cliente nuevo» pide los datos del cliente en lugar del selector', await visible(page.getByLabel('Nombre o razón social')))
  check('y un contacto principal con su relación', (await visible(page.getByText('Contacto principal', { exact: true }))) && (await visible(page.getByLabel('Relación con el cliente').first())))
  await page.getByLabel('Nombre o razón social').fill('E2E Cliente Prospecto')
  await page.getByLabel('Nombre del contacto').first().fill('Lola Prospecto')
  await page.getByLabel('Teléfono').first().fill('(442) 123-4567')
  await page.getByLabel('Correo').first().fill('LOLA@Example.com')
  await page.getByLabel('Nombre del proyecto').fill('E2E Baño Principal')
  await page.getByRole('button', { name: /Sucursal|Elige una sucursal/ }).first().click()
  await page.getByRole('option').first().click()
  await page.getByRole('button', { name: 'Crear prospecto' }).click()
  await page.waitForURL(/\/ventas\/proyectos\/[0-9a-f-]{36}$/)
  check('sin levantamiento el prospecto nace como «Nuevo»', (await visible(page.getByRole('heading', { name: 'E2E Baño Principal' }))) && (await visible(page.getByText('Nuevo', { exact: true }))))
  check('y el cliente nuevo quedó enlazado', await visible(page.getByRole('link', { name: 'E2E Cliente Prospecto' })))
  await page.getByRole('tablist', { name: 'Secciones del proyecto' }).getByRole('tab', { name: /Levantamientos/ }).click()
  check('sin levantamientos se avisa', await visible(page.getByText('Este proyecto no tiene levantamientos agendados.')))
})
await scenario(async (page) => {
  await login(page, creds.viewer)
  check('quien solo lee ve el inicio sin «+ Nuevo prospecto»', (await visible(page.getByText('Prospecciones del mes'))) && (await page.getByRole('button', { name: '+ Nuevo prospecto' }).count()) === 0)
  await page.goto(`${BASE}/ventas/prospectos/nuevo`)
  check('y la página de alta le da «Sin acceso»', await visible(page.getByRole('heading', { name: 'Sin acceso' })))
})

await browser.close()

const unexpected = consoleErrors.filter((text) => !/favicon|Failed to load resource: the server responded with a status of 4\d\d/.test(text))
check('sin errores de consola inesperados', unexpected.length === 0, unexpected.join(' | '))
console.log(failures === 0 ? '\nE2E OK' : `\nE2E CON ${failures} FALLO(S)`)
process.exit(failures === 0 ? 0 : 1)
