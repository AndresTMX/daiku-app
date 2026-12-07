import { Input, Label, TextArea, TextField } from '@heroui/react'
import { useState } from 'react'
import { useBranchesQuery } from '../../../branches'
import { OptionSelect } from '../components/OptionSelect'
import { Step } from '../components/Step'

export function ProjectStep() {
  const { data: branches = [] } = useBranchesQuery()
  const [branch, setBranch] = useState<string | null>(null)

  return (
    <Step number={3} title="Proyecto">
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField name="projectName">
          <Label>Nombre del proyecto</Label>
          <Input />
        </TextField>
        <OptionSelect
          label="Sucursal"
          name="branch"
          options={branches.map((item) => ({ id: item.id, label: item.name }))}
          placeholder="Elige una sucursal"
          value={branch}
          onChange={setBranch}
        />
        <TextField className="sm:col-span-2" name="projectDetails">
          <Label>Detalles</Label>
          <TextArea className="min-h-24" />
        </TextField>
      </div>
    </Step>
  )
}
