import { Accordion, Link } from '@heroui/react'
import { useState } from 'react'
import { IconChevronDown } from '../../../shared/icons'
import { isRouteActive, type NavChild, type NavItem } from '../../navigation'

const rowBase =
  'flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium no-underline hover:no-underline'
const rowIdle = 'text-foreground hover:bg-default'
const rowActive = 'bg-accent-soft text-accent'

interface NavProps {
  items: NavItem[]
  pathname: string
}

export function SidebarExpandedNav({ items, pathname }: NavProps) {
  return (
    <ul className="flex flex-col gap-1 p-2">
      {items.map((item) => (
        <li key={item.id}>
          {item.children ? (
            <ExpandedGroup item={item} pathname={pathname} />
          ) : (
            <ExpandedLink item={item} pathname={pathname} />
          )}
        </li>
      ))}
    </ul>
  )
}

function ExpandedLink({ item, pathname }: { item: NavItem; pathname: string }) {
  const active = item.to !== undefined && isRouteActive(pathname, item.to)
  return (
    <Link
      aria-current={active ? 'page' : undefined}
      className={`${rowBase} ${active ? rowActive : rowIdle}`}
      href={item.to}
    >
      <item.icon className="size-5 shrink-0" />
      <span className="truncate">{item.label}</span>
    </Link>
  )
}

function ExpandedGroup({ item, pathname }: { item: NavItem; pathname: string }) {
  const children = item.children ?? []
  const hasActiveChild = children.some((child) => isRouteActive(pathname, child.to))
  const [open, setOpen] = useState(hasActiveChild)
  const [lastActive, setLastActive] = useState(hasActiveChild)

  // Al navegar a una ruta del grupo (por ejemplo, desde el modo contraído) se abre solo.
  if (hasActiveChild !== lastActive) {
    setLastActive(hasActiveChild)
    if (hasActiveChild) setOpen(true)
  }

  return (
    <Accordion
      hideSeparator
      expandedKeys={open ? [item.id] : []}
      onExpandedChange={(keys) => setOpen(keys.has(item.id))}
    >
      <Accordion.Item id={item.id}>
        <Accordion.Heading>
          <Accordion.Trigger
            className={`${rowBase} ${hasActiveChild ? 'text-accent' : 'text-foreground'} hover:bg-default`}
          >
            <item.icon className="size-5 shrink-0" />
            <span className="truncate">{item.label}</span>
            <Accordion.Indicator>
              <IconChevronDown />
            </Accordion.Indicator>
          </Accordion.Trigger>
        </Accordion.Heading>
        <Accordion.Panel>
          <Accordion.Body className="p-0">
            <ul className="ms-5 mt-1 flex flex-col gap-1 border-s border-separator ps-2">
              {children.map((child) => (
                <li key={child.id}>
                  <ChildLink child={child} pathname={pathname} />
                </li>
              ))}
            </ul>
          </Accordion.Body>
        </Accordion.Panel>
      </Accordion.Item>
    </Accordion>
  )
}

function ChildLink({ child, pathname }: { child: NavChild; pathname: string }) {
  const active = isRouteActive(pathname, child.to)
  return (
    <Link
      aria-current={active ? 'page' : undefined}
      className={`${rowBase} ${active ? rowActive : rowIdle}`}
      href={child.to}
    >
      <child.icon className="size-4 shrink-0" />
      <span className="truncate">{child.label}</span>
    </Link>
  )
}
