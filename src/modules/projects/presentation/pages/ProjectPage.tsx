import { useParams } from 'react-router'
import { ProjectLayout } from '../containers/ProjectLayout'

export function ProjectPage() {
  const { projectId } = useParams()
  return <ProjectLayout projectId={projectId ?? ''} />
}
