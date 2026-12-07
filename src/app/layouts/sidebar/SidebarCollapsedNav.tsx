import { Button, Dropdown, Header, Label, Link, Tooltip } from '@heroui/react'
import { useEffect, useRef, useState } from 'react'
import { isRouteActive, type NavItem } from '../../navigation'

const iconBox = 'flex size-10 items-center justify-center rounded-lg'
const idle = 'text-foreground hover:bg-default'
const active = 'bg-accent-soft text-accent'

interface NavProps {
  items: NavItem[]
  pathname: string
}

export function SidebarCollapsedNav({ items, pathname }: NavProps) {
  return (
    <ul className="flex flex-col items-center gap-1 py-2">
      {items.map((item) => (
        <li key={item.id}>
          {item.children ? (
            <CollapsedGroup item={item} pathname={pathname} />
          ) : (
            <CollapsedLink item={item} pathname={pathname} />
          )}
        </li>
      ))}
    </ul>
  )
}

function CollapsedLink({ item, pathname }: { item: NavItem; pathname: string }) {
  const isActive = item.to !== undefined && isRouteActive(pathname, item.to)
  return (
    <Tooltip delay={0}>
      <Link
        aria-current={isActive ? 'page' : undefined}
        aria-label={item.label}
        className={`${iconBox} no-underline hover:no-underline ${isActive ? active : idle}`}
        href={item.to}
      >
        <item.icon className="size-5" />
      </Link>
      <Tooltip.Content placement="right">
        <p>{item.label}</p>
      </Tooltip.Content>
    </Tooltip>
  )
}

/**
 * Grupo en modo contraído: un dropdown que se abre al pasar el cursor (y también con clic o teclado).
 * Se mantiene abierto mientras el cursor esté sobre el icono o sobre el menú; cierra tras una pausa corta.
 */
function CollapsedGroup({ item, pathname }: { item: NavItem; pathname: string }) {
  const children = item.children ?? []
  const activeChild = children.find((child) => isRouteActive(pathname, child.to))
  const [open, setOpen] = useState(false)
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const overTrigger = useRef(false)

  const cancelClose = () => clearTimeout(closeTimer.current)
  const openNow = () => {
    cancelClose()
    setOpen(true)
  }
  const closeSoon = () => {
    cancelClose()
    closeTimer.current = setTimeout(() => setOpen(false), 150)
  }
  useEffect(() => () => clearTimeout(closeTimer.current), [])

  return (
    <Dropdown
      isOpen={open}
      onOpenChange={(next) => {
        // Un clic sobre el icono mientras el cursor está encima no debe cerrar el menú que abrió el hover.
        if (!next && overTrigger.current) return
        cancelClose()
        setOpen(next)
      }}
    >
      <Button
        isIconOnly
        aria-label={item.label}
        className={`size-10 ${activeChild ? active : idle}`}
        variant="ghost"
        onHoverEnd={() => {
          overTrigger.current = false
          closeSoon()
        }}
        onHoverStart={() => {
          overTrigger.current = true
          openNow()
        }}
      >
        <item.icon className="size-5" />
      </Button>
      <Dropdown.Popover isNonModal offset={8} placement="right top">
        <div onPointerEnter={openNow} onPointerLeave={closeSoon}>
          <Dropdown.Menu
            aria-label={item.label}
            selectedKeys={activeChild ? [activeChild.id] : []}
            selectionMode="single"
          >
            <Dropdown.Section>
              <Header>{item.label}</Header>
              {children.map((child) => (
                <Dropdown.Item key={child.id} href={child.to} id={child.id} textValue={child.label}>
                  <child.icon className="size-4 shrink-0 text-muted" />
                  <Label>{child.label}</Label>
                  <Dropdown.ItemIndicator />
                </Dropdown.Item>
              ))}
            </Dropdown.Section>
          </Dropdown.Menu>
        </div>
      </Dropdown.Popover>
    </Dropdown>
  )
}
