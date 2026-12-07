import { Modal } from '@heroui/react'
import type { Branch } from '../../domain/branch'
import { EditBranchForm } from '../containers/EditBranchForm'

interface EditBranchModalProps {
  branch: Branch
  isOpen: boolean
  onOpenChange: (isOpen: boolean) => void
}

/** Solo el diálogo: el estado de apertura es del padre y los datos los maneja el container del formulario. */
export function EditBranchModal({ branch, isOpen, onOpenChange }: EditBranchModalProps) {
  return (
    <Modal.Backdrop isOpen={isOpen} onOpenChange={onOpenChange}>
      <Modal.Container>
        <Modal.Dialog className="sm:max-w-md">
          <Modal.CloseTrigger />
          <Modal.Header>
            <Modal.Heading>Editar sucursal</Modal.Heading>
          </Modal.Header>
          <Modal.Body className="p-1">
            <EditBranchForm branch={branch} onCancel={() => onOpenChange(false)} onSaved={() => onOpenChange(false)} />
          </Modal.Body>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  )
}
