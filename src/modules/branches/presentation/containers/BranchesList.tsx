import { Button, Spinner, useOverlayState } from '@heroui/react'
import { useState } from 'react'
import { useCan } from '../../../../core/auth/useCan'
import { FormMessage } from '../../../../shared/components/FormMessage'
import { useBranchesQuery } from '../../application/branchesAPI'
import type { Branch } from '../../domain/branch'
import { BranchesTable } from '../components/BranchesTable'
import { EditBranchModal } from '../modals/EditBranchModal'

/** Carga las sucursales, decide si se pueden editar (`branches:manage`) y orquesta el modal de edición. */
export function BranchesList() {
  const { data, error, isLoading, refetch } = useBranchesQuery()
  const canManage = useCan('branches', 'manage')
  const [selected, setSelected] = useState<Branch | null>(null)
  const editModal = useOverlayState()

  const edit = (branch: Branch) => {
    setSelected(branch)
    editModal.open()
  }

  if (isLoading) {
    return (
      <div className="flex justify-center p-8">
        <Spinner aria-label="Cargando sucursales" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col items-start gap-3">
        <FormMessage message={`No se pudieron cargar las sucursales: ${error.message ?? 'error desconocido'}`} status="danger" />
        <Button size="sm" variant="secondary" onPress={() => void refetch()}>
          Reintentar
        </Button>
      </div>
    )
  }

  return (
    <>
      <BranchesTable branches={data ?? []} onEdit={canManage ? edit : undefined} />
      {selected && (
        <EditBranchModal
          key={selected.id}
          branch={selected}
          isOpen={editModal.isOpen}
          onOpenChange={editModal.setOpen}
        />
      )}
    </>
  )
}
