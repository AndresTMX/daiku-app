import { useMemo } from 'react'
import { useCan } from '../../../../core/auth/useCan'
import { QueryState } from '../../../../shared/components/QueryState'
import { useUserDirectoryQuery } from '../../../users'
import { useCommentCategoriesQuery, useCommentsQuery } from '../../application/clientsAPI'
import { CommentsList } from '../components/CommentsList'
import { CommentForm } from './CommentForm'

export function CommentsPanel({ clientId }: { clientId: string }) {
  const comments = useCommentsQuery(clientId)
  const categories = useCommentCategoriesQuery()
  const directory = useUserDirectoryQuery()
  const canManage = useCan('clients', 'manage')

  // Un fallo del directorio no bloquea los comentarios: solo se pierden los nombres.
  const names = useMemo(() => new Map((directory.data ?? []).map((user) => [user.id, user.name])), [directory.data])
  const authorName = (userId: string | null) => (userId === null ? 'Cuenta eliminada' : (names.get(userId) ?? 'Usuario desconocido'))

  // Se espera al directorio para no mostrar «Usuario desconocido» un instante; si falla, no se bloquea nada.
  const isLoading = comments.isLoading || categories.isLoading || directory.isLoading
  const error = comments.error ?? categories.error
  if (isLoading || error) {
    return (
      <QueryState
        error={error}
        isLoading={isLoading}
        what="los comentarios"
        onRetry={() => {
          void comments.refetch()
          void categories.refetch()
        }}
      />
    )
  }

  return (
    <div className="flex flex-col gap-6">
      {canManage && <CommentForm categories={categories.data ?? []} clientId={clientId} />}
      <CommentsList authorName={authorName} categories={categories.data ?? []} comments={comments.data ?? []} />
    </div>
  )
}
