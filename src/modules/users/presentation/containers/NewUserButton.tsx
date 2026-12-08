import { Button } from '@heroui/react'
import { useState } from 'react'
import { useCan } from '../../../../core/auth/useCan'
import { NewUserDrawer } from '../drawers/NewUserDrawer'

/** «Nuevo usuario»: solo con `users:manage` (decide qué mostrar; la barrera real es el servidor). */
export function NewUserButton() {
  const canManage = useCan('users', 'manage')
  const [isOpen, setIsOpen] = useState(false)
  if (!canManage) return null
  return (
    <>
      <Button onPress={() => setIsOpen(true)}>Nuevo usuario</Button>
      <NewUserDrawer isOpen={isOpen} onOpenChange={setIsOpen} />
    </>
  )
}
